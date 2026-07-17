using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/ai")]
public sealed class AiController(SiraDbContext db, AcademicContextService context, AssistantPromptBuilder prompts, GeminiAssistantService assistant, GeminiUsageGuard usage, AcademicTopicPolicy topics) : ControllerBase
{
    [HttpPost("chat")]
    public async Task<ActionResult<AiChatResponse>> Chat(AiChatRequest request, CancellationToken cancellationToken)
    {
        var message = request.Message?.Trim();
        if (string.IsNullOrWhiteSpace(message)) return BadRequest(new { message = "Escribe una consulta." });
        var rejection = topics.RejectionReason(message);
        if (rejection is not null) return BadRequest(new { message = rejection });
        var userId = User.UserId();
        try
        {
            await usage.EnsureAllowedAsync(userId, message, db, cancellationToken);
            var academicContext = await context.BuildAsync(userId, request.CourseId, cancellationToken);
            var instructions = prompts.BuildInstructions(academicContext) + (request.Fast ? "\nMODO RÁPIDO: responde de forma directa pero completa. Da primero la conclusión y desarrolla los puntos necesarios con hasta seis viñetas." : string.Empty);
            var result = await assistant.AskAsync(userId, instructions, message, cancellationToken, request.Fast);
            db.AiInteractions.Add(new AiInteractionEntity { UserId = userId, CourseId = request.CourseId, UserMessage = message, AssistantAnswer = result.Answer, Model = result.Model, ProviderResponseId = result.ResponseId });
            await db.SaveChangesAsync(cancellationToken);
            return Ok(new AiChatResponse(result.Answer, result.ResponseId, result.Model));
        }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException exception)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = exception.Message });
        }
        catch (ArgumentException exception) { return BadRequest(new { message = exception.Message }); }
    }
}
