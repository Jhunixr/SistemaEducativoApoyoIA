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
        var courses = await query.OrderBy(x => x.Name).ToListAsync(cancellationToken);
        return Ok(courses.Select(ToResponse));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CourseResponse>> Get(int id, CancellationToken cancellationToken)
    {
        var userId = User.UserId(); var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var course = await AccessibleCourses(userId, role).SingleOrDefaultAsync(x => x.Id == id, cancellationToken);
        return course is null ? NotFound() : Ok(ToResponse(course));
    }

    private IQueryable<CourseEntity> AccessibleCourses(int userId, string? role)
    {
        var query = db.Courses.AsNoTracking().Include(x => x.Teacher).Include(x => x.Assignments).Include(x => x.Materials).AsQueryable();
        if (role == UserRoles.Student) query = query.Where(x => x.Enrollments.Any(e => e.UserId == userId));
        if (role == UserRoles.Teacher) query = query.Where(x => x.TeacherId == userId);
        return query;
    }

    private static CourseResponse ToResponse(CourseEntity x) => new(x.Id, x.Code, x.Name, x.Teacher.FullName, x.Schedule, x.Progress, x.Color, x.Assignments.Count(a => a.DueAt > DateTimeOffset.UtcNow), x.Description, x.Classroom, x.Credits, x.Materials.Count, x.NextClass);
}
