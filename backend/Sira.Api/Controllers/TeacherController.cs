using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}"), Route("api/teacher")]
public sealed class TeacherController(SiraDbContext db, RiskService risks, AuditService audit) : ControllerBase
{
    [HttpGet("courses/{courseId:int}/students")]
    public async Task<IActionResult> Students(int courseId, CancellationToken cancellationToken)
    {
        if (!await CanManageCourse(courseId, cancellationToken)) return Forbid();
        var students = await db.Enrollments.AsNoTracking().Where(x => x.CourseId == courseId && x.User.IsActive).Select(x => new { x.User.Id, x.User.InstitutionalCode, x.User.FullName, x.User.Email, x.User.Career, x.User.Cycle }).OrderBy(x => x.FullName).ToListAsync(cancellationToken);
        return Ok(students);
    }

    [HttpPost("grades")]
    public async Task<IActionResult> RecordGrade(GradeRequest request, CancellationToken cancellationToken)
    {
        if (!await CanManageStudentCourse(request.StudentId, request.CourseId, cancellationToken)) return Forbid();
        if (request.MaxScore <= 0 || request.Score < 0 || request.Score > request.MaxScore || request.Weight <= 0 || request.Weight > 100) return BadRequest(new { message = "Nota, escala o peso inválidos." });
        var evaluation = request.Evaluation.Trim();
        var grade = await db.Grades.SingleOrDefaultAsync(x => x.StudentId == request.StudentId && x.CourseId == request.CourseId && x.Evaluation == evaluation, cancellationToken);
        if (grade is null) { grade = new GradeEntity { StudentId = request.StudentId, CourseId = request.CourseId, Evaluation = evaluation }; db.Grades.Add(grade); }
        grade.Score = request.Score; grade.MaxScore = request.MaxScore; grade.Weight = request.Weight; grade.RecordedAt = request.RecordedAt ?? DateTimeOffset.UtcNow;
        audit.Add(User.UserId(), "grade_recorded", "grade", grade.Id, new { request.StudentId, request.CourseId, evaluation }); await db.SaveChangesAsync(cancellationToken); return Ok(grade);
    }

    [HttpPost("attendance")]
    public async Task<IActionResult> RecordAttendance(AttendanceRequest request, CancellationToken cancellationToken)
    {
        if (!await CanManageStudentCourse(request.StudentId, request.CourseId, cancellationToken)) return Forbid();
        var item = await db.Attendances.SingleOrDefaultAsync(x => x.StudentId == request.StudentId && x.CourseId == request.CourseId && x.ClassDate == request.ClassDate, cancellationToken);
        if (item is null) { item = new AttendanceEntity { StudentId = request.StudentId, CourseId = request.CourseId, ClassDate = request.ClassDate }; db.Attendances.Add(item); }
        item.Present = request.Present; item.RecordedAt = DateTimeOffset.UtcNow;
        audit.Add(User.UserId(), "attendance_recorded", "attendance", item.Id, new { request.StudentId, request.CourseId, request.ClassDate }); await db.SaveChangesAsync(cancellationToken); return Ok(item);
    }

    [HttpPost("risk/recalculate/{studentId:int}")]
    public async Task<IActionResult> Recalculate(int studentId, CancellationToken cancellationToken)
    {
        if (!User.IsInRole(UserRoles.Admin) && !await IsMyStudent(studentId, cancellationToken)) return Forbid();
        try { return Ok(await risks.CalculateAsync(studentId, User.UserId(), cancellationToken)); }
        catch (KeyNotFoundException exception) { return NotFound(new { message = exception.Message }); }
    }

    [HttpPost("risk/analyze-all")]
    public async Task<IActionResult> AnalyzeAll(CancellationToken cancellationToken)
    {
        var teacherId = User.UserId();
        var query = db.Enrollments.AsNoTracking().Where(x => x.User.Role == UserRoles.Student);
        if (!User.IsInRole(UserRoles.Admin)) query = query.Where(x => x.Course.TeacherId == teacherId);
        var ids = await query.Select(x => x.UserId).Distinct().ToListAsync(cancellationToken);
        var results = new List<RiskAssessmentEntity>(); foreach (var id in ids) results.Add(await risks.CalculateAsync(id, teacherId, cancellationToken));
        return Ok(results);
    }

    [HttpPost("recommendations")]
    public async Task<IActionResult> Recommend(RecommendationRequest request, CancellationToken cancellationToken)
    {
        if (!User.IsInRole(UserRoles.Admin) && !await IsMyStudent(request.StudentId, cancellationToken)) return Forbid();
        if (request.CourseId.HasValue && !await CanManageStudentCourse(request.StudentId, request.CourseId.Value, cancellationToken)) return Forbid();
        if (request.Type is not ("tutoring" or "reinforcement" or "load_adjustment")) return BadRequest(new { message = "Tipo de recomendación inválido." });
        var item = new RecommendationEntity { StudentId = request.StudentId, CreatedById = User.UserId(), CourseId = request.CourseId, Type = request.Type, Title = request.Title.Trim(), Description = request.Description.Trim() };
        db.Recommendations.Add(item); db.Alerts.Add(new AlertEntity { UserId = request.StudentId, Title = item.Title, Message = item.Description, Type = "recommendation" });
        audit.Add(User.UserId(), "recommendation_created", "recommendation", null, new { request.StudentId, request.Type }); await db.SaveChangesAsync(cancellationToken); return StatusCode(StatusCodes.Status201Created, item);
    }

    [HttpPost("recommendations/generate/{studentId:int}")]
    public async Task<IActionResult> GenerateRecommendations(int studentId, CancellationToken cancellationToken)
    {
        if (!User.IsInRole(UserRoles.Admin) && !await IsMyStudent(studentId, cancellationToken)) return Forbid();
        var risk = await db.RiskAssessments.AsNoTracking().Where(x => x.StudentId == studentId).OrderByDescending(x => x.CalculatedAt).FirstOrDefaultAsync(cancellationToken) ?? await risks.CalculateAsync(studentId, User.UserId(), cancellationToken);
        var generated = new List<RecommendationEntity>();
        if (risk.AttendancePercentage < 80) generated.Add(NewRecommendation(studentId, "tutoring", "Acompañamiento de asistencia", "Reserva una tutoría para identificar barreras de asistencia y acordar acciones de recuperación."));
        if (risk.WeightedAverage > 0 && risk.WeightedAverage < 13) generated.Add(NewRecommendation(studentId, "reinforcement", "Refuerzo académico", "Coordina sesiones de refuerzo sobre las evaluaciones con menor resultado y realiza práctica guiada semanal."));
        if (risk.CoursesAtRisk >= 2) generated.Add(NewRecommendation(studentId, "load_adjustment", "Revisión de carga académica", "Solicita orientación académica para priorizar cursos y evaluar un ajuste responsable de carga."));
        if (generated.Count == 0) generated.Add(NewRecommendation(studentId, "reinforcement", "Mantener hábitos de estudio", "Mantén una revisión semanal de calificaciones, asistencia y tareas próximas."));
        db.Recommendations.AddRange(generated); db.Alerts.AddRange(generated.Select(x => new AlertEntity { UserId = studentId, Title = x.Title, Message = x.Description, Type = "recommendation" }));
        audit.Add(User.UserId(), "recommendations_generated", "student", studentId, new { count = generated.Count }); await db.SaveChangesAsync(cancellationToken); return Ok(generated);
    }

    [HttpGet("tutoring")]
    public async Task<IActionResult> Tutoring(CancellationToken cancellationToken)
    {
        var query = db.TutoringSlots.AsNoTracking().Include(x => x.Course).Include(x => x.Student).AsQueryable();
        if (!User.IsInRole(UserRoles.Admin)) query = query.Where(x => x.TeacherId == User.UserId());
        return Ok(await query.OrderBy(x => x.StartsAt).Select(x => new { x.Id, x.CourseId, course = x.Course != null ? x.Course.Name : null, x.StudentId, student = x.Student != null ? x.Student.FullName : null, x.StartsAt, x.EndsAt, x.Location, x.Status, x.Notes }).ToListAsync(cancellationToken));
    }

    [HttpPost("tutoring")]
    public async Task<IActionResult> PublishTutoring(TutoringSlotRequest request, CancellationToken cancellationToken)
    {
        if (request.StartsAt <= DateTimeOffset.UtcNow || request.EndsAt <= request.StartsAt) return BadRequest(new { message = "El horario de tutoría no es válido." });
        if (request.CourseId.HasValue && !await CanManageCourse(request.CourseId.Value, cancellationToken)) return Forbid();
        var item = new TutoringSlotEntity { TeacherId = User.UserId(), CourseId = request.CourseId, StartsAt = request.StartsAt, EndsAt = request.EndsAt, Location = request.Location.Trim() };
        db.TutoringSlots.Add(item); audit.Add(User.UserId(), "tutoring_published", "tutoring_slot"); await db.SaveChangesAsync(cancellationToken); return StatusCode(StatusCodes.Status201Created, item);
    }

    [HttpPatch("tutoring/{id:long}")]
    public async Task<IActionResult> UpdateTutoring(long id, TutoringStatusRequest request, CancellationToken cancellationToken)
    {
        var item = await db.TutoringSlots.SingleOrDefaultAsync(x => x.Id == id, cancellationToken); if (item is null) return NotFound();
        if (!User.IsInRole(UserRoles.Admin) && item.TeacherId != User.UserId()) return Forbid();
        if (request.Status is not ("completed" or "cancelled")) return BadRequest(new { message = "Solo se puede completar o cancelar una tutoría." });
        item.Status = request.Status; item.Notes = request.Notes?.Trim(); audit.Add(User.UserId(), "tutoring_status_updated", "tutoring_slot", id, new { request.Status }); await db.SaveChangesAsync(cancellationToken); return Ok(item);
    }

    [HttpPost("materials")]
    public async Task<IActionResult> CreateMaterial(CreateMaterialRequest request, CancellationToken cancellationToken)
    {
        if (!await CanManageCourse(request.CourseId, cancellationToken)) return Forbid();
        if (!Uri.TryCreate(request.Url, UriKind.Absolute, out var url) || url.Scheme is not ("https" or "http")) return BadRequest(new { message = "URL de material inválida." });
        var item = new MaterialEntity { CourseId = request.CourseId, Title = request.Title.Trim(), Type = request.Type.Trim(), Url = request.Url.Trim(), Description = request.Description.Trim(), Content = request.Content?.Trim() ?? string.Empty, PublishedAt = DateOnly.FromDateTime(DateTime.UtcNow) };
        db.Materials.Add(item); audit.Add(User.UserId(), "material_created", "material"); await db.SaveChangesAsync(cancellationToken); return StatusCode(StatusCodes.Status201Created, item);
    }

    private RecommendationEntity NewRecommendation(int studentId, string type, string title, string description) => new() { StudentId = studentId, CreatedById = User.UserId(), Type = type, Title = title, Description = description };
    private async Task<bool> CanManageCourse(int courseId, CancellationToken cancellationToken) => User.IsInRole(UserRoles.Admin) || await db.Courses.AnyAsync(x => x.Id == courseId && x.TeacherId == User.UserId(), cancellationToken);
    private async Task<bool> CanManageStudentCourse(int studentId, int courseId, CancellationToken cancellationToken) => await CanManageCourse(courseId, cancellationToken) && await db.Enrollments.AnyAsync(x => x.UserId == studentId && x.CourseId == courseId, cancellationToken);
    private async Task<bool> IsMyStudent(int studentId, CancellationToken cancellationToken) => await db.Enrollments.AnyAsync(x => x.UserId == studentId && x.Course.TeacherId == User.UserId(), cancellationToken);
}
