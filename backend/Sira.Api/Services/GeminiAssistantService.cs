using System.Net.Http.Json;
using System.Text.Json;

namespace Sira.Api.Services;

public sealed record AssistantResult(string Answer, string? ResponseId, string Model, bool IsDemo);

public sealed class GeminiAssistantService(HttpClient http, IConfiguration configuration, ILogger<GeminiAssistantService> logger)
{
    public async Task<AssistantResult> AskAsync(int userId, string instructions, string message, CancellationToken cancellationToken)
    {
        var apiKey = configuration["Gemini:ApiKey"];
        var model = configuration["Gemini:Model"] ?? "gemini-3.5-flash";
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            logger.LogWarning("GEMINI__APIKEY no está configurada; se devuelve una respuesta de demostración para el usuario {UserId}.", userId);
            return new AssistantResult(DemoAnswer(message), null, model, true);
        }

        using var request = new HttpRequestMessage(HttpMethod.Post, "interactions");
        request.Headers.Add("x-goog-api-key", apiKey);
        request.Content = JsonContent.Create(new
        {
            model,
            system_instruction = instructions,
            input = message,
            store = false,
            generation_config = new
            {
                temperature = configuration.GetValue("Gemini:Temperature", 0.4),
                max_output_tokens = configuration.GetValue("Gemini:MaxOutputTokens", 1200)
            }
        });

        using var response = await http.SendAsync(request, cancellationToken);
        var payload = await response.Content.ReadAsStringAsync(cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            logger.LogError("Gemini devolvió {StatusCode}: {Body}", response.StatusCode, payload.Length > 500 ? payload[..500] : payload);
            throw new InvalidOperationException("El asistente no está disponible en este momento.");
        }

        using var document = JsonDocument.Parse(payload);
        var root = document.RootElement;
        var id = root.TryGetProperty("id", out var idElement) ? idElement.GetString() : null;
        var responseModel = root.TryGetProperty("model", out var modelElement) ? modelElement.GetString() ?? model : model;
        var answer = ExtractOutputText(root);
        if (string.IsNullOrWhiteSpace(answer))
        {
            logger.LogWarning("Gemini respondió sin texto. Respuesta {ResponseId}.", id);
            throw new InvalidOperationException("Gemini respondió sin texto utilizable.");
        }

        return new AssistantResult(answer, id, responseModel, false);
    }

    internal static string ExtractOutputText(JsonElement root)
    {
        if (root.TryGetProperty("output_text", out var outputText) && outputText.ValueKind == JsonValueKind.String)
            return outputText.GetString() ?? string.Empty;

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

    private static string DemoAnswer(string message) => message.Contains("APA", StringComparison.OrdinalIgnoreCase)
        ? "Modo demostración: revisaré coherencia, citas en el texto y referencias según APA 7. Pega el contenido que deseas revisar."
        : "Modo demostración: puedo ayudarte a comprender la consigna, crear una estructura y organizar un plan de trabajo. Configura GEMINI__APIKEY para obtener respuestas generadas por Gemini.";
}
