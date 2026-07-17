using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/courses")]
public sealed class CoursesController(SiraDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CourseResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var userId = User.UserId(); var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var query = AccessibleCourses(userId, role);
        var now = DateTimeOffset.UtcNow;
        return Ok(await query.OrderBy(x => x.Name).Select(x => new CourseResponse(
            x.Id, x.Code, x.Name, x.Teacher.FullName, x.Schedule, x.Progress, x.Color,
            x.Assignments.Count(a => a.DueAt > now), x.Description, x.Classroom, x.Credits,
            x.Materials.Count, x.NextClass)).ToListAsync(cancellationToken));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CourseResponse>> Get(int id, CancellationToken cancellationToken)
    {
        var userId = User.UserId(); var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var now = DateTimeOffset.UtcNow;
        var course = await AccessibleCourses(userId, role).Where(x => x.Id == id).Select(x => new CourseResponse(
            x.Id, x.Code, x.Name, x.Teacher.FullName, x.Schedule, x.Progress, x.Color,
            x.Assignments.Count(a => a.DueAt > now), x.Description, x.Classroom, x.Credits,
            x.Materials.Count, x.NextClass)).SingleOrDefaultAsync(cancellationToken);
        return course is null ? NotFound() : Ok(course);
    }

    private IQueryable<CourseEntity> AccessibleCourses(int userId, string? role)
    {
        var query = db.Courses.AsNoTracking().AsQueryable();
        if (role == UserRoles.Student) query = query.Where(x => x.Enrollments.Any(e => e.UserId == userId));
        if (role == UserRoles.Teacher) query = query.Where(x => x.TeacherId == userId);
        return query;
    }

}
