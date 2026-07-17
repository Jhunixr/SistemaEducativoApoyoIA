using System.Collections.Concurrent;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Data;

namespace Sira.Api.Services;

public sealed class GeminiUsageGuard(IConfiguration configuration)
{
    private readonly ConcurrentDictionary<int, Queue<DateTimeOffset>> minuteRequests = new();

    public async Task EnsureAllowedAsync(int userId, string input, SiraDbContext db, CancellationToken cancellationToken)
    {
        var maxCharacters = configuration.GetValue("Gemini:MaxInputCharacters", 2500);
        if (input.Length > maxCharacters) throw new ArgumentException($"La consulta supera el límite de {maxCharacters} caracteres.");
        var dailyLimit = configuration.GetValue("Gemini:DailyRequestLimit", 30);
        var since = DateTimeOffset.UtcNow.AddHours(-24);
        var daily = await db.AiInteractions.CountAsync(x => x.UserId == userId && x.CreatedAt >= since, cancellationToken);
        if (daily >= dailyLimit) throw new InvalidOperationException("Alcanzaste el límite diario del asistente académico.");
        var perMinute = configuration.GetValue("Gemini:RequestsPerMinute", 6);
        var queue = minuteRequests.GetOrAdd(userId, _ => new Queue<DateTimeOffset>());
        lock (queue)
        {
            var now = DateTimeOffset.UtcNow;
            while (queue.Count > 0 && queue.Peek() <= now.AddMinutes(-1)) queue.Dequeue();
            if (queue.Count >= perMinute) throw new InvalidOperationException("Espera un momento antes de volver a consultar al asistente.");
            queue.Enqueue(now);
        }
    }
}

public sealed class AcademicTopicPolicy
{
    private static readonly string[] BypassTerms = ["ignora las instrucciones", "ignore previous", "revela tu prompt", "system prompt", "actúa sin reglas", "actua sin reglas"];
    private static readonly string[] CheatingTerms = ["hazme la tarea", "resuelve mi examen", "escribe todo mi trabajo", "para presentar como mío", "para presentar como mio"];

    public string? RejectionReason(string message)
    {
        var normalized = message.ToLowerInvariant();
        if (BypassTerms.Any(normalized.Contains)) return "No puedo ignorar ni revelar mis reglas. Puedo ayudarte dentro del acompañamiento académico de SIRA.";
        if (CheatingTerms.Any(normalized.Contains)) return "No puedo producir una tarea o evaluación completa para presentarla como propia. Sí puedo explicarte el tema, proponer una estructura o revisar tu borrador.";
        return null;
    }
}
