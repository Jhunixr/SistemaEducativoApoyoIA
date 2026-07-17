using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize(Roles = UserRoles.Admin), Route("api/management")]
public sealed class ManagementController(SiraDbContext db, RiskService risks, AuditService audit) : ControllerBase
{
    [HttpGet("users")]
    public async Task<IActionResult> Users([FromQuery] string? role, CancellationToken cancellationToken)
    {
        var query = db.Users.AsNoTracking().Where(x => x.IsActive);
        if (!string.IsNullOrWhiteSpace(role)) query = query.Where(x => x.Role == role);
        return Ok(await query.OrderBy(x => x.FullName).Select(x => new { x.Id, x.InstitutionalCode, x.FullName, x.Email, x.Role, x.Career, x.Cycle, x.TwoFactorEnabled }).ToListAsync(cancellationToken));
    }

    [HttpPost("users")]
    public async Task<IActionResult> CreateUser(CreateUserRequest request, CancellationToken cancellationToken)
    {
        var role = request.Role.Trim().ToLowerInvariant();
        if (role is not (UserRoles.Student or UserRoles.Teacher or UserRoles.Admin)) return BadRequest(new { message = "Rol inválido." });
        if (!AuthController.ValidPassword(request.Password)) return BadRequest(new { message = "La contraseña debe tener al menos 12 caracteres e incluir mayúscula, minúscula, número y símbolo." });
        var code = request.InstitutionalCode.Trim().ToUpperInvariant(); var email = request.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(x => x.InstitutionalCode == code || x.Email == email, cancellationToken)) return Conflict(new { message = "El código o correo ya está registrado." });
        var user = new UserEntity { InstitutionalCode = code, FullName = request.FullName.Trim(), Email = email, Role = role, Career = request.Career?.Trim(), Cycle = request.Cycle?.Trim() };
        user.PasswordHash = new PasswordHasher<UserEntity>().HashPassword(user, request.Password);
        db.Users.Add(user); audit.Add(User.UserId(), "user_created", "user", code, new { role }); await db.SaveChangesAsync(cancellationToken);
        return StatusCode(StatusCodes.Status201Created, new { user.Id, user.InstitutionalCode, user.FullName, user.Email, user.Role, requiresTwoFactorSetup = true });
    }

    [HttpPost("courses")]
    public async Task<IActionResult> CreateCourse(CreateCourseRequest request, CancellationToken cancellationToken)
    {
        if (!await db.Users.AnyAsync(x => x.Id == request.TeacherId && x.Role == UserRoles.Teacher && x.IsActive, cancellationToken)) return BadRequest(new { message = "Docente inválido." });
        if (request.Credits <= 0 || request.Credits > 30) return BadRequest(new { message = "Créditos inválidos." });
        var code = request.Code.Trim().ToUpperInvariant(); if (await db.Courses.AnyAsync(x => x.Code == code, cancellationToken)) return Conflict(new { message = "El código de curso ya existe." });
        var course = new CourseEntity { Code = code, Name = request.Name.Trim(), Description = request.Description.Trim(), Schedule = request.Schedule.Trim(), Period = request.Period.Trim(), Classroom = request.Classroom.Trim(), Credits = request.Credits, TeacherId = request.TeacherId };
        db.Courses.Add(course); audit.Add(User.UserId(), "course_created", "course", code); await db.SaveChangesAsync(cancellationToken);
        return StatusCode(StatusCodes.Status201Created, new { course.Id, course.Code, course.Name, course.TeacherId });
    }

    [HttpPost("enrollments")]
    public async Task<IActionResult> Enroll(EnrollmentRequest request, CancellationToken cancellationToken)
    {
        if (!await db.Users.AnyAsync(x => x.Id == request.StudentId && x.Role == UserRoles.Student && x.IsActive, cancellationToken)) return BadRequest(new { message = "Estudiante inválido." });
        if (!await db.Courses.AnyAsync(x => x.Id == request.CourseId, cancellationToken)) return BadRequest(new { message = "Curso inválido." });
        if (await db.Enrollments.AnyAsync(x => x.UserId == request.StudentId && x.CourseId == request.CourseId, cancellationToken)) return Conflict(new { message = "El estudiante ya está matriculado." });
        db.Enrollments.Add(new EnrollmentEntity { UserId = request.StudentId, CourseId = request.CourseId });
        audit.Add(User.UserId(), "student_enrolled", "enrollment", $"{request.StudentId}:{request.CourseId}"); await db.SaveChangesAsync(cancellationToken); return NoContent();
    }

    [HttpGet("risk-thresholds")]
    public async Task<IActionResult> GetThresholds(CancellationToken cancellationToken) => Ok(await db.RiskThresholds.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1, cancellationToken) ?? new RiskThresholdEntity { Id = 1 });

    [HttpPut("risk-thresholds")]
    public async Task<IActionResult> SetThresholds(RiskThresholdRequest request, CancellationToken cancellationToken)
    {
        if (request.HighAverage < 0 || request.HighAverage >= request.ModerateAverage || request.ModerateAverage > 20 || request.HighAttendance < 0 || request.HighAttendance >= request.ModerateAttendance || request.ModerateAttendance > 100 || request.HighRiskCourses < request.ModerateRiskCourses) return BadRequest(new { message = "Los umbrales no mantienen un orden válido." });
        var item = await db.RiskThresholds.SingleOrDefaultAsync(x => x.Id == 1, cancellationToken) ?? new RiskThresholdEntity { Id = 1 };
        item.ModerateAverage = request.ModerateAverage; item.HighAverage = request.HighAverage; item.ModerateAttendance = request.ModerateAttendance; item.HighAttendance = request.HighAttendance;
        item.ModerateTrendDrop = request.ModerateTrendDrop; item.HighTrendDrop = request.HighTrendDrop; item.ModerateRiskCourses = request.ModerateRiskCourses; item.HighRiskCourses = request.HighRiskCourses; item.UpdatedAt = DateTimeOffset.UtcNow; item.UpdatedById = User.UserId();
        if (db.Entry(item).State == EntityState.Detached) db.RiskThresholds.Add(item); audit.Add(User.UserId(), "risk_thresholds_updated", "risk_thresholds", 1); await db.SaveChangesAsync(cancellationToken); return Ok(item);
    }

    [HttpGet("indicators")]
    public async Task<IActionResult> Indicators(CancellationToken cancellationToken)
    {
        var latest = db.RiskAssessments.AsNoTracking().GroupBy(x => x.StudentId).Select(g => g.OrderByDescending(x => x.CalculatedAt).First());
        return Ok(new
        {
            students = await db.Users.CountAsync(x => x.Role == UserRoles.Student && x.IsActive, cancellationToken),
            teachers = await db.Users.CountAsync(x => x.Role == UserRoles.Teacher && x.IsActive, cancellationToken),
            courses = await db.Courses.CountAsync(cancellationToken),
            moderateRisk = await latest.CountAsync(x => x.Level == RiskLevels.Moderate, cancellationToken),
            highRisk = await latest.CountAsync(x => x.Level == RiskLevels.High, cancellationToken),
            pendingRecommendations = await db.Recommendations.CountAsync(x => x.Status == RecommendationStatuses.Pending, cancellationToken),
            pendingTutoring = await db.TutoringSlots.CountAsync(x => x.Status == "booked", cancellationToken)
        });
    }

    [HttpGet("risk-students")]
    public async Task<IActionResult> RiskStudents(CancellationToken cancellationToken)
    {
        var latest = db.RiskAssessments.AsNoTracking().Include(x => x.Student).GroupBy(x => x.StudentId).Select(g => g.OrderByDescending(x => x.CalculatedAt).First());
        return Ok(await latest.Where(x => x.Level == RiskLevels.Moderate || x.Level == RiskLevels.High).OrderByDescending(x => x.Level).Select(x => new { x.StudentId, x.Student.FullName, x.Student.InstitutionalCode, x.Level, x.WeightedAverage, x.AttendancePercentage, x.GradeTrend, x.CoursesAtRisk, x.Explanation, x.CalculatedAt }).ToListAsync(cancellationToken));
    }

    [HttpPost("risk/recalculate/{studentId:int}")]
    public async Task<IActionResult> Recalculate(int studentId, CancellationToken cancellationToken)
    {
        try { return Ok(await risks.CalculateAsync(studentId, User.UserId(), cancellationToken)); }
        catch (KeyNotFoundException exception) { return NotFound(new { message = exception.Message }); }
    }
}
