using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize, Route("api/calendar")]
public sealed class CalendarController(SiraDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CalendarEventResponse>>> Get(CancellationToken cancellationToken)
    {
        var userId = User.UserId(); var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var query = db.CalendarEvents.AsNoTracking().Include(x => x.Course).AsQueryable();
        if (role == UserRoles.Student) query = query.Where(x => x.Course.Enrollments.Any(e => e.UserId == userId));
        if (role == UserRoles.Teacher) query = query.Where(x => x.Course.TeacherId == userId);
        var events = await query.OrderBy(x => x.Date).ThenBy(x => x.Time).ToListAsync(cancellationToken);
        return Ok(events.Select(x => new CalendarEventResponse(x.Id, x.Title, x.Date, x.Time.ToString("HH:mm"), x.Type, x.Course.Name, x.Description)));
    }
}
