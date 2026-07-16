using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Services;
using Sira.Api.Domain;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/messages")]
public sealed class MessagesController(SiraDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<MessageResponse>>> Get(CancellationToken cancellationToken)
    {
        var messages = await db.Messages.AsNoTracking().Where(x => x.RecipientId == User.UserId()).OrderByDescending(x => x.SentAt).ToListAsync(cancellationToken);
        return Ok(messages.Select(x => new MessageResponse(x.Id, x.Sender, x.Subject, x.Content, x.SentAt.ToString("yyyy-MM-dd"), x.IsRead, x.Type)));
    }

    [HttpPost]
    public async Task<ActionResult<MessageResponse>> Send(SendMessageRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Recipient) || string.IsNullOrWhiteSpace(request.Content))
            return BadRequest(new { message = "Destinatario y contenido son obligatorios." });
        if (request.Content.Trim().Length > 4000)
            return BadRequest(new { message = "El mensaje supera el límite de 4000 caracteres." });

        var recipientText = request.Recipient.Trim().ToLowerInvariant();
        var recipient = await db.Users.SingleOrDefaultAsync(x => x.IsActive &&
            (x.FullName.ToLower() == recipientText || x.Email == recipientText || x.InstitutionalCode.ToLower() == recipientText), cancellationToken);
        if (recipient is null) return NotFound(new { message = "No se encontró al destinatario." });

        var sender = await db.Users.AsNoTracking().SingleAsync(x => x.Id == User.UserId(), cancellationToken);
        var message = new MessageEntity
        {
            RecipientId = recipient.Id,
            Sender = sender.FullName,
            Subject = string.IsNullOrWhiteSpace(request.Subject) ? "Mensaje desde SIRA" : request.Subject.Trim(),
            Content = request.Content.Trim(),
            Type = sender.Role == UserRoles.Teacher ? "Docente" : "Comunicado"
        };
        db.Messages.Add(message);
        await db.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(Get), new MessageResponse(message.Id, message.Sender, message.Subject, message.Content, message.SentAt.ToString("yyyy-MM-dd"), message.IsRead, message.Type));
    }
}
