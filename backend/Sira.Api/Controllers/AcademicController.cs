using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/academic")]
public sealed class AcademicController(SiraDbContext db, AcademicContextService context, AssistantPromptBuilder prompts, GeminiAssistantService assistant, GeminiUsageGuard usage, AuditService audit) : ControllerBase
{
    [Authorize(Roles = UserRoles.Student), HttpGet("profile")]
    public Task<IActionResult> MyProfile(CancellationToken cancellationToken) => ProfileResult(User.UserId(), cancellationToken);

    [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}"), HttpGet("students/{studentId:int}/profile")]
    public async Task<IActionResult> StudentProfile(int studentId, CancellationToken cancellationToken)
    {
        if (User.IsInRole(UserRoles.Teacher) && !await db.Enrollments.AnyAsync(x => x.UserId == studentId && x.Course.TeacherId == User.UserId(), cancellationToken)) return Forbid();
        return await ProfileResult(studentId, cancellationToken);
    }

    [Authorize(Roles = UserRoles.Student), HttpGet("recommendations")]
    public async Task<IActionResult> Recommendations(CancellationToken cancellationToken) => Ok(await db.Recommendations.AsNoTracking().Include(x => x.Course).Where(x => x.StudentId == User.UserId()).OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.Type, x.Title, x.Description, x.Status, x.PostponedUntil, x.CreatedAt, course = x.Course != null ? x.Course.Name : null }).ToListAsync(cancellationToken));

    [Authorize(Roles = UserRoles.Student), HttpPatch("recommendations/{id:long}")]
    public async Task<IActionResult> UpdateRecommendation(long id, RecommendationStatusRequest request, CancellationToken cancellationToken)
    {
        var allowed = new[] { RecommendationStatuses.Accepted, RecommendationStatuses.Postponed, RecommendationStatuses.Rejected, RecommendationStatuses.Completed };
        if (!allowed.Contains(request.Status)) return BadRequest(new { message = "Estado de recomendación inválido." });
        if (request.Status == RecommendationStatuses.Postponed && request.PostponedUntil <= DateTimeOffset.UtcNow) return BadRequest(new { message = "Indica una fecha futura para posponer." });
        var item = await db.Recommendations.SingleOrDefaultAsync(x => x.Id == id && x.StudentId == User.UserId(), cancellationToken); if (item is null) return NotFound();
        item.Status = request.Status; item.PostponedUntil = request.Status == RecommendationStatuses.Postponed ? request.PostponedUntil : null; item.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Add(User.UserId(), "recommendation_status_updated", "recommendation", id, new { request.Status }); await db.SaveChangesAsync(cancellationToken); return Ok(item);
    }

    [Authorize(Roles = UserRoles.Student), HttpGet("tutoring")]
    public async Task<IActionResult> Tutoring(CancellationToken cancellationToken)
    {
        var userId = User.UserId();
        return Ok(await db.TutoringSlots.AsNoTracking().Include(x => x.Teacher).Include(x => x.Course).Where(x => x.StudentId == userId || (x.Status == "available" && (!x.CourseId.HasValue || x.Course!.Enrollments.Any(e => e.UserId == userId)))).OrderBy(x => x.StartsAt).Select(x => new { x.Id, x.TeacherId, teacher = x.Teacher.FullName, x.CourseId, course = x.Course != null ? x.Course.Name : null, x.StartsAt, x.EndsAt, x.Location, x.Status, x.Notes }).ToListAsync(cancellationToken));
    }

    [Authorize(Roles = UserRoles.Student), HttpPost("tutoring/{id:long}/reserve")]
    public async Task<IActionResult> Reserve(long id, CancellationToken cancellationToken)
    {
        var userId = User.UserId(); var item = await db.TutoringSlots.Include(x => x.Course).SingleOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (item is null || item.Status != "available") return Conflict(new { message = "El horario ya no está disponible." });
        if (item.CourseId.HasValue && !await db.Enrollments.AnyAsync(x => x.UserId == userId && x.CourseId == item.CourseId, cancellationToken)) return Forbid();
        item.StudentId = userId; item.Status = "booked"; audit.Add(userId, "tutoring_reserved", "tutoring_slot", id); await db.SaveChangesAsync(cancellationToken); return Ok(item);
    }

    [Authorize(Roles = UserRoles.Student), HttpGet("alerts")]
    public async Task<IActionResult> Alerts(CancellationToken cancellationToken) => Ok(await db.Alerts.AsNoTracking().Where(x => x.UserId == User.UserId()).OrderByDescending(x => x.CreatedAt).ToListAsync(cancellationToken));

    [Authorize(Roles = UserRoles.Student), HttpPatch("alerts/{id:long}/read")]
    public async Task<IActionResult> ReadAlert(long id, CancellationToken cancellationToken)
    {
        var item = await db.Alerts.SingleOrDefaultAsync(x => x.Id == id && x.UserId == User.UserId(), cancellationToken); if (item is null) return NotFound(); item.ReadAt = DateTimeOffset.UtcNow; await db.SaveChangesAsync(cancellationToken); return NoContent();
    }

    [Authorize(Roles = UserRoles.Student), HttpGet("study-plans")]
    public async Task<IActionResult> Plans(CancellationToken cancellationToken) => Ok(await db.StudyPlans.AsNoTracking().Where(x => x.StudentId == User.UserId()).OrderByDescending(x => x.WeekStart).ToListAsync(cancellationToken));

    [Authorize(Roles = UserRoles.Student), HttpPost("study-plans/generate")]
    public async Task<IActionResult> GeneratePlan(StudyPlanRequest request, CancellationToken cancellationToken)
    {
        var userId = User.UserId(); var focus = request.Focus?.Trim() ?? "priorizar las obligaciones académicas de la semana";
        var input = $"Genera un plan semanal desde {request.WeekStart:yyyy-MM-dd} para {focus}. Distribuye bloques realistas, descansos, tareas y repasos. No inventes datos.";
        try
        {
            await usage.EnsureAllowedAsync(userId, input, db, cancellationToken);
            var authorized = await context.BuildAsync(userId, null, cancellationToken);
            var result = await assistant.AskAsync(userId, prompts.BuildInstructions(authorized), input, cancellationToken);
            var plan = new StudyPlanEntity { StudentId = userId, WeekStart = request.WeekStart, Content = result.Answer };
            db.StudyPlans.Add(plan); db.AiInteractions.Add(new AiInteractionEntity { UserId = userId, UserMessage = input, AssistantAnswer = result.Answer, Model = result.Model, ProviderResponseId = result.ResponseId });
            audit.Add(userId, "study_plan_generated", "study_plan"); await db.SaveChangesAsync(cancellationToken); return StatusCode(StatusCodes.Status201Created, plan);
        }
        catch (ArgumentException exception) { return BadRequest(new { message = exception.Message }); }
        catch (InvalidOperationException exception) { return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = exception.Message }); }
    }

    [Authorize(Roles = UserRoles.Student), HttpPatch("study-plans/{id:long}")]
    public async Task<IActionResult> UpdatePlan(long id, StudyPlanStatusRequest request, CancellationToken cancellationToken)
    {
        if (request.Status is not ("active" or "in_progress" or "completed" or "cancelled")) return BadRequest(new { message = "Estado de plan inválido." });
        var plan = await db.StudyPlans.SingleOrDefaultAsync(x => x.Id == id && x.StudentId == User.UserId(), cancellationToken); if (plan is null) return NotFound(); plan.Status = request.Status; plan.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Add(User.UserId(), "study_plan_status_updated", "study_plan", id, new { request.Status }); await db.SaveChangesAsync(cancellationToken); return Ok(plan);
    }

    private async Task<IActionResult> ProfileResult(int studentId, CancellationToken cancellationToken)
    {
        var student = await db.Users.AsNoTracking().Where(x => x.Id == studentId && x.Role == UserRoles.Student).Select(x => new { x.Id, x.InstitutionalCode, x.FullName, x.Email, x.Career, x.Cycle }).SingleOrDefaultAsync(cancellationToken); if (student is null) return NotFound();
        var grades = await db.Grades.AsNoTracking().Include(x => x.Course).Where(x => x.StudentId == studentId).OrderBy(x => x.RecordedAt).Select(x => new { x.Id, x.CourseId, course = x.Course.Name, x.Evaluation, x.Score, x.MaxScore, x.Weight, x.RecordedAt }).ToListAsync(cancellationToken);
        var attendance = await db.Attendances.AsNoTracking().Include(x => x.Course).Where(x => x.StudentId == studentId).GroupBy(x => new { x.CourseId, x.Course.Name }).Select(g => new { g.Key.CourseId, course = g.Key.Name, total = g.Count(), present = g.Count(x => x.Present), percentage = g.Count(x => x.Present) * 100m / g.Count() }).ToListAsync(cancellationToken);
        var risks = await db.RiskAssessments.AsNoTracking().Where(x => x.StudentId == studentId).OrderByDescending(x => x.CalculatedAt).Select(x => new { x.Id, x.WeightedAverage, x.AttendancePercentage, x.GradeTrend, x.CoursesAtRisk, x.Level, x.Explanation, x.CalculatedAt }).ToListAsync(cancellationToken);
        return Ok(new { student, grades, attendance, currentRisk = risks.FirstOrDefault(), riskHistory = risks });
    }
}
