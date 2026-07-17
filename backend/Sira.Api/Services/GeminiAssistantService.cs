using System.Net.Http.Json;
using System.Text.Json;

namespace Sira.Api.Services;

public sealed record AssistantResult(string Answer, string? ResponseId, string Model);

public sealed class GeminiAssistantService(HttpClient http, IConfiguration configuration, ILogger<GeminiAssistantService> logger)
{
    public async Task<AssistantResult> AskAsync(int userId, string instructions, string message, CancellationToken cancellationToken, bool fast = false)
    {
        var apiKey = configuration["Gemini:ApiKey"];
        var model = configuration["Gemini:Model"] ?? "gemini-3.5-flash";
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException("Gemini no está configurado. Define Gemini__ApiKey en user-secrets.");
        }

        for (var attempt = 0; attempt < 3; attempt++)
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, $"models/{Uri.EscapeDataString(model)}:generateContent");
            request.Headers.Add("x-goog-api-key", apiKey);
            request.Content = JsonContent.Create(new
            {
                systemInstruction = new { parts = new[] { new { text = instructions } } },
                contents = new[] { new { role = "user", parts = new[] { new { text = message } } } },
                generationConfig = new
                {
                    temperature = configuration.GetValue("Gemini:Temperature", 0.4),
                    maxOutputTokens = fast ? Math.Min(configuration.GetValue("Gemini:MaxOutputTokens", 1000), 480) : configuration.GetValue("Gemini:MaxOutputTokens", 1000)
                }
            });

            using var response = await http.SendAsync(request, cancellationToken);
            var payload = await response.Content.ReadAsStringAsync(cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                if ((response.StatusCode == System.Net.HttpStatusCode.ServiceUnavailable || response.StatusCode == System.Net.HttpStatusCode.TooManyRequests) && attempt < 2)
                {
                    var delay = response.Headers.RetryAfter?.Delta ?? TimeSpan.FromMilliseconds(750 * (attempt + 1));
                    logger.LogWarning("Gemini no está disponible ({StatusCode}); reintento {Attempt} de 2.", response.StatusCode, attempt + 1);
                    await Task.Delay(delay, cancellationToken);
                    continue;
                }
                logger.LogError("Gemini devolvió {StatusCode}: {Body}", response.StatusCode, payload.Length > 500 ? payload[..500] : payload);
                throw new InvalidOperationException("Gemini está con alta demanda. Intenta nuevamente en unos segundos.");
            }

            using var document = JsonDocument.Parse(payload);
            var root = document.RootElement;
            var id = response.Headers.TryGetValues("x-request-id", out var values) ? values.FirstOrDefault() : null;
            var responseModel = root.TryGetProperty("modelVersion", out var modelElement) ? modelElement.GetString() ?? model : model;
            var answer = ExtractOutputText(root);
            if (string.IsNullOrWhiteSpace(answer)) throw new InvalidOperationException("Gemini respondió sin texto utilizable.");
            return new AssistantResult(answer, id, responseModel);
        }

        throw new InvalidOperationException("Gemini no está disponible en este momento.");
    }

    internal static string ExtractOutputText(JsonElement root)
    {
        if (root.TryGetProperty("output_text", out var outputText) && outputText.ValueKind == JsonValueKind.String)
            return outputText.GetString() ?? string.Empty;

        if (root.TryGetProperty("candidates", out var candidates) && candidates.ValueKind == JsonValueKind.Array)
        {
            foreach (var candidate in candidates.EnumerateArray())
            {
                if (!candidate.TryGetProperty("content", out var candidateContent) || !candidateContent.TryGetProperty("parts", out var parts)) continue;
                var candidateTexts = ExtractTextParts(parts);
                if (candidateTexts.Count > 0) return string.Join("", candidateTexts);
            }
        }

        if (!root.TryGetProperty("steps", out var steps) || steps.ValueKind != JsonValueKind.Array)
            return string.Empty;

        for (var stepIndex = steps.GetArrayLength() - 1; stepIndex >= 0; stepIndex--)
        {
            var step = steps[stepIndex];
            if (!step.TryGetProperty("content", out var content)) continue;
            var texts = ExtractTextParts(content);
            if (texts.Count > 0) return string.Join("", texts);
        }

        return string.Empty;
    }

    private static List<string> ExtractTextParts(JsonElement content)
    {
        var texts = new List<string>();
        if (content.ValueKind == JsonValueKind.String)
        {
            texts.Add(content.GetString() ?? string.Empty);
            return texts;
        }

        if (content.ValueKind != JsonValueKind.Array) return texts;
        foreach (var part in content.EnumerateArray())
        {
            if (part.ValueKind == JsonValueKind.String) texts.Add(part.GetString() ?? string.Empty);
            else if (part.TryGetProperty("text", out var text) && text.ValueKind == JsonValueKind.String) texts.Add(text.GetString() ?? string.Empty);
        }
        return texts.Where(x => !string.IsNullOrWhiteSpace(x)).ToList();
    }
}
