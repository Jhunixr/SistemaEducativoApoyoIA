using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace Sira.Api.Services;

public sealed class SupabaseStorageService(HttpClient http, IConfiguration configuration)
{
    public string Bucket => configuration["Supabase:DeliveriesBucket"] ?? "sira-deliveries";

    public async Task<string> UploadAsync(string objectPath, Stream content, string contentType, CancellationToken cancellationToken)
    {
        Configure();
        using var request = new HttpRequestMessage(HttpMethod.Post, $"storage/v1/object/{Bucket}/{objectPath}");
        request.Headers.Add("x-upsert", "false");
        request.Content = new StreamContent(content); request.Content.Headers.ContentType = new MediaTypeHeaderValue(contentType);
        using var response = await http.SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode) throw new InvalidOperationException("Supabase no pudo almacenar el archivo privado.");
        return objectPath;
    }

    public async Task<string> CreateSignedUrlAsync(string objectPath, int expiresSeconds, CancellationToken cancellationToken)
    {
        Configure();
        using var response = await http.PostAsJsonAsync($"storage/v1/object/sign/{Bucket}/{objectPath}", new { expiresIn = expiresSeconds }, cancellationToken);
        if (!response.IsSuccessStatusCode) throw new InvalidOperationException("No se pudo crear la URL firmada.");
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken));
        var relative = json.RootElement.GetProperty("signedURL").GetString() ?? throw new InvalidOperationException("Supabase no devolvió una URL firmada.");
        return new Uri(http.BaseAddress!, relative).ToString();
    }

    private void Configure()
    {
        var url = configuration["Supabase:Url"]?.TrimEnd('/') ?? throw new InvalidOperationException("Configure Supabase__Url.");
        var key = configuration["Supabase:ServiceRoleKey"] ?? throw new InvalidOperationException("Configure Supabase__ServiceRoleKey.");
        http.BaseAddress ??= new Uri(url + "/");
        if (!http.DefaultRequestHeaders.Contains("apikey")) http.DefaultRequestHeaders.Add("apikey", key);
        http.DefaultRequestHeaders.Authorization ??= new AuthenticationHeaderValue("Bearer", key);
    }
}
