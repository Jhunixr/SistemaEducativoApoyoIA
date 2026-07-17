using Microsoft.EntityFrameworkCore;
using Sira.Api.Data;

namespace Sira.Api.Services;

public sealed class DatabaseWarmupService(IServiceScopeFactory scopes, ILogger<DatabaseWarmupService> logger) : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<SiraDbContext>();
            await db.Database.ExecuteSqlRawAsync("select 1", cancellationToken);
            logger.LogInformation("Conexión de base de datos preparada.");
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "No se pudo preparar la conexión de base de datos al iniciar.");
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
