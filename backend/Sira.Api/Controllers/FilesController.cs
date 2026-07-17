using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Authorize(Roles = UserRoles.Student), Route("api/files")]
public sealed class FilesController(SiraDbContext db, SupabaseStorageService storage) : ControllerBase
{
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase) { ".pdf", ".docx", ".pptx" };
    private const long MaxFileSize = 20 * 1024 * 1024;

    [HttpPost("task/{taskId:int}"), RequestSizeLimit(MaxFileSize)]
    public async Task<IActionResult> UploadTaskFile(int taskId, IFormFile file, CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0) return BadRequest(new { message = "Selecciona un archivo." });
        if (file.Length > MaxFileSize) return BadRequest(new { message = "El archivo supera el máximo de 20 MB." });
        var extension = Path.GetExtension(Path.GetFileName(file.FileName));
        if (!AllowedExtensions.Contains(extension)) return BadRequest(new { message = "Solo se permiten archivos PDF, DOCX o PPTX." });
        if (!await HasValidSignature(file, extension, cancellationToken)) return BadRequest(new { message = "El contenido del archivo no coincide con su extensión." });

        var userId = User.UserId();
        var hasAccess = await db.Assignments.AnyAsync(x => x.Id == taskId && x.Course.Enrollments.Any(e => e.UserId == userId), cancellationToken);
        if (!hasAccess) return NotFound(new { message = "Actividad no encontrada." });

        var objectPath = $"{userId}/{taskId}/{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
        await using var stream = file.OpenReadStream();
        await storage.UploadAsync(objectPath, stream, file.ContentType, cancellationToken);
        return Ok(new { fileUrl = objectPath, originalName = Path.GetFileName(file.FileName) });
    }

    [HttpGet("task/{taskId:int}/signed-url")]
    public async Task<IActionResult> SignedUrl(int taskId, CancellationToken cancellationToken)
    {
        var userId = User.UserId();
        var submission = await db.Submissions.AsNoTracking().SingleOrDefaultAsync(x => x.AssignmentId == taskId && x.StudentId == userId, cancellationToken);
        if (submission?.FileUrl is null) return NotFound();
        return Ok(new { url = await storage.CreateSignedUrlAsync(submission.FileUrl, 300, cancellationToken), expiresIn = 300 });
    }

    private static async Task<bool> HasValidSignature(IFormFile file, string extension, CancellationToken cancellationToken)
    {
        var header = new byte[8]; await using var stream = file.OpenReadStream();
        var read = await stream.ReadAsync(header.AsMemory(0, header.Length), cancellationToken);
        if (extension.Equals(".pdf", StringComparison.OrdinalIgnoreCase)) return read >= 5 && header.AsSpan(0, 5).SequenceEqual("%PDF-"u8);
        return read >= 4 && header.AsSpan(0, 4).SequenceEqual(new byte[] { 0x50, 0x4b, 0x03, 0x04 });
    }
}
