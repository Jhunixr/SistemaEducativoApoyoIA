using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/ai")]
public sealed class AiController(SiraDbContext db, AcademicContextService context, AssistantPromptBuilder prompts, GeminiAssistantService assistant) : ControllerBase
{
    [HttpPost("chat")]
    public async Task<ActionResult<AiChatResponse>> Chat(AiChatRequest request, CancellationToken cancellationToken)
    {
        var message = request.Message?.Trim();
        if (string.IsNullOrWhiteSpace(message)) return BadRequest(new { message = "Escribe una consulta." });
        if (message.Length > 4000) return BadRequest(new { message = "La consulta supera el límite de 4000 caracteres." });
        var userId = User.UserId();
        try
        {
            var academicContext = await context.BuildAsync(userId, request.CourseId, cancellationToken);
            var instructions = prompts.BuildInstructions(academicContext);
            var result = await assistant.AskAsync(userId, instructions, message, cancellationToken);
            db.AiInteractions.Add(new AiInteractionEntity { UserId = userId, CourseId = request.CourseId, UserMessage = message, AssistantAnswer = result.Answer, Model = result.Model, ProviderResponseId = result.ResponseId });
            await db.SaveChangesAsync(cancellationToken);
            return Ok(new AiChatResponse(result.Answer, result.ResponseId, result.Model, result.IsDemo));
        }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException exception)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = exception.Message });
        }
    }
}
