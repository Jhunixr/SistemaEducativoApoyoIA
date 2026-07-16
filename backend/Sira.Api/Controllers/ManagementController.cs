using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}"), Route("api/management")]
public sealed class ManagementController(DatabaseFunctionService databaseFunctions) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> Summary(CancellationToken cancellationToken) => Ok(await databaseFunctions.GetManagementSummaryAsync(cancellationToken));
}
