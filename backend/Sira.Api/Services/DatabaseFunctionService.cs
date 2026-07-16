using System.Data;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Data;

namespace Sira.Api.Services;

public sealed record ManagementSummary(int Students, int Courses, int PendingReviews, int AiInteractions);

public sealed class DatabaseFunctionService(SiraDbContext db)
{
    public async Task<long> SubmitAssignmentAsync(int assignmentId, int studentId, string? fileUrl, CancellationToken cancellationToken)
    {
        var connection = db.Database.GetDbConnection();
        var shouldClose = connection.State != ConnectionState.Open;
        if (shouldClose) await connection.OpenAsync(cancellationToken);
        try
        {
            await using var command = connection.CreateCommand();
            command.CommandText = "select public.sira_submit_assignment(@assignment_id, @student_id, @file_url)";
            AddParameter(command, "assignment_id", assignmentId);
            AddParameter(command, "student_id", studentId);
            AddParameter(command, "file_url", fileUrl);
            var result = await command.ExecuteScalarAsync(cancellationToken);
            return Convert.ToInt64(result);
        }
        finally
        {
            if (shouldClose) await connection.CloseAsync();
        }
    }

    public async Task<ManagementSummary> GetManagementSummaryAsync(CancellationToken cancellationToken)
    {
        var connection = db.Database.GetDbConnection();
        var shouldClose = connection.State != ConnectionState.Open;
        if (shouldClose) await connection.OpenAsync(cancellationToken);
        try
        {
            await using var command = connection.CreateCommand();
            command.CommandText = "select students, courses, pending_reviews, ai_interactions from public.sira_management_summary()";
            await using var reader = await command.ExecuteReaderAsync(cancellationToken);
            if (!await reader.ReadAsync(cancellationToken)) return new ManagementSummary(0, 0, 0, 0);
            return new ManagementSummary(reader.GetInt32(0), reader.GetInt32(1), reader.GetInt32(2), reader.GetInt32(3));
        }
        finally
        {
            if (shouldClose) await connection.CloseAsync();
        }
    }

    private static void AddParameter(System.Data.Common.DbCommand command, string name, object? value)
    {
        var parameter = command.CreateParameter();
        parameter.ParameterName = name;
        parameter.Value = value ?? DBNull.Value;
        command.Parameters.Add(parameter);
    }
}
