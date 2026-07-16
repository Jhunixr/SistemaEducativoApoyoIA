using Sira.Api.Services;
using Xunit;

namespace Sira.Api.Tests;

public sealed class AssistantPromptBuilderTests
{
    [Fact]
    public void BuildInstructions_IncludesAuthorizedContextAndBoundaries()
    {
        const string context = "Curso: Seguridad Informática. Actividad: Matriz de riesgos.";
        var prompt = new AssistantPromptBuilder().BuildInstructions(context);
        Assert.Contains(context, prompt);
        Assert.Contains("únicamente", prompt, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("integridad académica", prompt, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("No reveles", prompt, StringComparison.OrdinalIgnoreCase);
    }
}
