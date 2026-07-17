using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;
using System.Text.Json;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/tasks")]
public sealed class TasksController(SiraDbContext db, DatabaseFunctionService databaseFunctions) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<TaskResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var userId = User.UserId(); var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var query = db.Assignments.AsNoTracking().Include(x => x.Course).Include(x => x.Submissions.Where(x => x.StudentId == userId)).AsQueryable();
        if (role == UserRoles.Student) query = query.Where(x => x.Course.Enrollments.Any(e => e.UserId == userId));
        if (role == UserRoles.Teacher) query = query.Where(x => x.Course.TeacherId == userId);
        var tasks = await query.OrderBy(x => x.DueAt).ToListAsync(cancellationToken);
        return Ok(tasks.Select(task =>
        {
            var submission = task.Submissions.FirstOrDefault(x => x.StudentId == userId);
            var status = submission?.Score is not null
                ? "graded"
                : submission?.Status ?? (task.DueAt < DateTimeOffset.UtcNow ? "overdue" : "pending");
            return ToResponse(task, status, submission?.Score);
        }));
    }

    [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}"), HttpPost]
    public async Task<ActionResult<TaskResponse>> Create(CreateTaskRequest request, CancellationToken cancellationToken)
    {
        var course = await db.Courses.FindAsync(new object[] { request.CourseId }, cancellationToken);
        if (course is null) return NotFound(new { message = "Curso no encontrado." });
        if (User.IsInRole(UserRoles.Teacher) && course.TeacherId != User.UserId()) return Forbid();
        var assignment = new AssignmentEntity { CourseId = request.CourseId, Title = request.Title.Trim(), Description = request.Description.Trim(), DueAt = request.DueAt, MaxScore = request.MaxScore };
        db.Assignments.Add(assignment); await db.SaveChangesAsync(cancellationToken);
        return CreatedAtAction(nameof(GetAll), ToResponse(assignment, "pending", null, course.Name));
    }

    [Authorize(Roles = UserRoles.Student), HttpPost("{id:int}/submit")]
    public async Task<IActionResult> Submit(int id, SubmitTaskRequest request, CancellationToken cancellationToken)
    {
        var userId = User.UserId();
        if (string.IsNullOrWhiteSpace(request.FileUrl) || !request.FileUrl.StartsWith($"{userId}/{id}/", StringComparison.Ordinal) || !new[] { ".pdf", ".docx", ".pptx" }.Contains(Path.GetExtension(request.FileUrl), StringComparer.OrdinalIgnoreCase))
            return BadRequest(new { message = "La entrega debe referenciar un archivo privado cargado para esta tarea." });
        try
        {
            await databaseFunctions.SubmitAssignmentAsync(id, userId, request.FileUrl, cancellationToken);
            return NoContent();
        }
        catch (Exception exception) when (exception.Message.Contains("no está matriculado", StringComparison.OrdinalIgnoreCase) || exception.Message.Contains("no existe", StringComparison.OrdinalIgnoreCase))
        {
            return NotFound(new { message = "La tarea no existe o no pertenece al estudiante." });
        }
    }

    private static TaskResponse ToResponse(AssignmentEntity task, string status, decimal? score, string? courseName = null)
    {
        var rubric = JsonSerializer.Deserialize<List<RubricItem>>(task.RubricJson, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];
        return new TaskResponse(task.Id, task.CourseId, courseName ?? task.Course.Name, task.Title, task.Description, task.DueAt, status, score, task.MaxScore, task.Type, task.Weight, rubric, task.SuggestedFileName);
    }
}
