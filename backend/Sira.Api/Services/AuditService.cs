using System.Text.Json;
using Sira.Api.Data;
using Sira.Api.Domain;

namespace Sira.Api.Services;

public sealed class AuditService(SiraDbContext db, IHttpContextAccessor accessor)
{
    public void Add(int? userId, string action, string entityType, object? entityId = null, object? metadata = null)
    {
        db.AuditLogs.Add(new AuditLogEntity
        {
            UserId = userId, Action = action, EntityType = entityType, EntityId = entityId?.ToString(),
            MetadataJson = JsonSerializer.Serialize(metadata ?? new { }),
            IpAddress = accessor.HttpContext?.Connection.RemoteIpAddress?.ToString()
        });
    }
}
