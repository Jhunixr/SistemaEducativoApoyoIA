using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize(Roles = UserRoles.Student), Route("api/files")]
public sealed class FilesController(SiraDbContext db, IWebHostEnvironment environment) : ControllerBase
{
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase) { ".pdf", ".docx", ".pptx" };
    private const long MaxFileSize = 20 * 1024 * 1024;

    [HttpPost("task/{taskId:int}"), RequestSizeLimit(MaxFileSize)]
    public async Task<IActionResult> UploadTaskFile(int taskId, IFormFile file, CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0) return BadRequest(new { message = "Selecciona un archivo." });
        if (file.Length > MaxFileSize) return BadRequest(new { message = "El archivo supera el máximo de 20 MB." });
        var extension = Path.GetExtension(file.FileName);
        if (!AllowedExtensions.Contains(extension)) return BadRequest(new { message = "Solo se permiten archivos PDF, DOCX o PPTX." });

        var userId = User.UserId();
        var hasAccess = await db.Assignments.AnyAsync(x => x.Id == taskId && x.Course.Enrollments.Any(e => e.UserId == userId), cancellationToken);
        if (!hasAccess) return NotFound(new { message = "Actividad no encontrada." });

        var uploads = Path.Combine(environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"), "uploads");
        Directory.CreateDirectory(uploads);
        var storedName = $"{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
        await using (var stream = System.IO.File.Create(Path.Combine(uploads, storedName))) await file.CopyToAsync(stream, cancellationToken);

        var fileUrl = $"{Request.Scheme}://{Request.Host}/uploads/{storedName}";
        return Ok(new { fileUrl, originalName = Path.GetFileName(file.FileName) });
    }
}
