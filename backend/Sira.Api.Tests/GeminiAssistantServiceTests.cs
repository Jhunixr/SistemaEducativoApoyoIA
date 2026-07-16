using System.Text.Json;
using Sira.Api.Services;
using Xunit;

namespace Sira.Api.Tests;

public sealed class GeminiAssistantServiceTests
{
    [Fact]
    public void ExtractOutputText_ReadsLastTextStep()
    {
        using var document = JsonDocument.Parse("""
            {
              "id": "interaction-test",
              "steps": [
                { "type": "thought", "content": [{ "type": "text", "text": "interno" }] },
                { "type": "message", "content": [
                  { "type": "text", "text": "Respuesta " },
                  { "type": "text", "text": "académica" }
                ] }
              ]
            }
            """);

        var result = GeminiAssistantService.ExtractOutputText(document.RootElement);

        Assert.Equal("Respuesta académica", result);
    }

    [Fact]
    public void ExtractOutputText_ReturnsEmptyWhenNoTextExists()
    {
        using var document = JsonDocument.Parse("""{"id":"interaction-test","steps":[]}""");
        Assert.Equal(string.Empty, GeminiAssistantService.ExtractOutputText(document.RootElement));
    }
}
