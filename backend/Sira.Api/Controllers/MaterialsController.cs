using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/materials")]
public sealed class MaterialsController(SiraDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<MaterialResponse>>> Get(CancellationToken cancellationToken)
    {
        var userId = User.UserId();
        var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var query = db.Materials.AsNoTracking().AsQueryable();
        if (role == UserRoles.Student) query = query.Where(x => x.Course.Enrollments.Any(e => e.UserId == userId));
        if (role == UserRoles.Teacher) query = query.Where(x => x.Course.TeacherId == userId);
        var materials = await query.OrderByDescending(x => x.PublishedAt).Select(x => new
        {
            x.Id, x.CourseId, x.Title, x.Type, x.PublishedAt, x.Url, x.Description
        }).ToListAsync(cancellationToken);
        return Ok(materials.Select(x => new MaterialResponse(x.Id, x.CourseId, x.Title, x.Type, x.PublishedAt.ToString("yyyy-MM-dd"), x.Url, x.Description)));
    }
}
