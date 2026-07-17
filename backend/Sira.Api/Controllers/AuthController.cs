using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;
using System.Security.Cryptography;
using System.Text;

namespace Sira.Api.Controllers;

[ApiController, Route("api/auth")]
public sealed class AuthController(SiraDbContext db, JwtTokenService tokens, TwoFactorService twoFactor, TwoFactorChallengeStore challenges, AuditService audit, IConfiguration configuration, ILogger<AuthController> logger) : ControllerBase
{
    [AllowAnonymous, HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Identifier) || string.IsNullOrWhiteSpace(request.Password)) return BadRequest(new { message = "Código y contraseña son obligatorios." });
        var identifier = request.Identifier.Trim().ToLowerInvariant();
        var user = await db.Users.SingleOrDefaultAsync(x => (x.Email == identifier || x.InstitutionalCode.ToLower() == identifier) && x.IsActive, cancellationToken);
        if (user is null) return Unauthorized(new { message = "Credenciales incorrectas." });
        var requestedRole = request.Role?.Trim().ToLowerInvariant() switch { "estudiante" => UserRoles.Student, "docente" => UserRoles.Teacher, "administrador" => UserRoles.Admin, _ => null };
        if (requestedRole is not null && requestedRole != user.Role) return Unauthorized(new { message = "El rol seleccionado no corresponde al usuario." });
        var result = new PasswordHasher<UserEntity>().VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed)
        {
            logger.LogWarning("Inicio de sesiÃ³n rechazado: contraseÃ±a invÃ¡lida para el usuario {UserId}.", user.Id);
            return Unauthorized(new { message = "Credenciales incorrectas." });
        }
        if (!configuration.GetValue("Security:RequireTwoFactor", true))
        {
            audit.Add(user.Id, "login_completed_without_two_factor", "user", user.Id);
            await db.SaveChangesAsync(cancellationToken);
            var (token, expiration) = tokens.Create(user);
            logger.LogInformation("Inicio de sesiÃ³n directo completado para el usuario {UserId}.", user.Id);
            return Ok(new AuthResponse(token, expiration, new UserResponse(user.Id, user.InstitutionalCode, user.FullName, user.Email, user.Role, user.Career, user.Cycle)));
        }
        var requiresSetup = !user.TwoFactorEnabled;
        var secret = requiresSetup ? twoFactor.GenerateSecret() : twoFactor.Unprotect(user.TwoFactorSecretProtected ?? throw new InvalidOperationException("El usuario no tiene un secreto 2FA válido."));
        var (challengeId, challenge) = challenges.Create(user.Id, secret, requiresSetup);
        audit.Add(user.Id, "login_password_verified", "user", user.Id);
        await db.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Primer factor completado para el usuario {UserId}; se requiere 2FA.", user.Id);
        return Ok(new TwoFactorChallengeResponse(challengeId, requiresSetup, challenge.ExpiresAt));
    }

    [AllowAnonymous, HttpPost("2fa/setup")]
    public async Task<IActionResult> Setup(TwoFactorSetupRequest request, CancellationToken cancellationToken)
    {
        if (!challenges.TryGet(request.ChallengeId, out var challenge) || !challenge.RequiresSetup) return Unauthorized(new { message = "Desafío 2FA inválido o vencido." });
        var user = await db.Users.AsNoTracking().SingleAsync(x => x.Id == challenge.UserId, cancellationToken);
        return Ok(new TwoFactorSetupResponse(challenge.Secret, twoFactor.BuildOtpAuthUri(challenge.Secret, user.Email)));
    }

    [AllowAnonymous, HttpPost("2fa/verify")]
    public async Task<IActionResult> Verify(TwoFactorVerifyRequest request, CancellationToken cancellationToken)
    {
        if (!challenges.TryGet(request.ChallengeId, out var challenge)) return Unauthorized(new { message = "Desafío 2FA inválido o vencido." });
        if (!twoFactor.VerifyCode(challenge.Secret, request.Code.Trim())) return Unauthorized(new { message = "Código de autenticación incorrecto." });
        var user = await db.Users.SingleAsync(x => x.Id == challenge.UserId && x.IsActive, cancellationToken);
        if (challenge.RequiresSetup)
        {
            user.TwoFactorSecretProtected = twoFactor.Protect(challenge.Secret);
            user.TwoFactorEnabled = true;
        }
        challenges.Consume(request.ChallengeId);
        audit.Add(user.Id, challenge.RequiresSetup ? "two_factor_enabled" : "login_completed", "user", user.Id);
        await db.SaveChangesAsync(cancellationToken);
        var (token, expiration) = tokens.Create(user);
        return Ok(new AuthResponse(token, expiration, new UserResponse(user.Id, user.InstitutionalCode, user.FullName, user.Email, user.Role, user.Career, user.Cycle)));
    }

    [AllowAnonymous, HttpPost("bootstrap-admin")]
    public async Task<IActionResult> BootstrapAdmin(BootstrapAdminRequest request, [FromHeader(Name = "X-SIRA-Bootstrap-Key")] string? providedKey, CancellationToken cancellationToken)
    {
        var expected = HttpContext.RequestServices.GetRequiredService<IConfiguration>()["Bootstrap:Key"];
        if (string.IsNullOrWhiteSpace(expected) || string.IsNullOrWhiteSpace(providedKey) || !FixedEquals(expected, providedKey)) return NotFound();
        if (await db.Users.AnyAsync(x => x.Role == UserRoles.Admin, cancellationToken)) return Conflict(new { message = "El administrador inicial ya fue creado." });
        if (!ValidPassword(request.Password)) return BadRequest(new { message = "La contraseña debe tener al menos 12 caracteres e incluir mayúscula, minúscula, número y símbolo." });
        var user = new UserEntity
        {
            InstitutionalCode = request.InstitutionalCode.Trim().ToUpperInvariant(), FullName = request.FullName.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(), Role = UserRoles.Admin
        };
        user.PasswordHash = new PasswordHasher<UserEntity>().HashPassword(user, request.Password);
        db.Users.Add(user); audit.Add(null, "bootstrap_admin_created", "user", request.InstitutionalCode);
        await db.SaveChangesAsync(cancellationToken);
        return StatusCode(StatusCodes.Status201Created, new { user.Id, user.InstitutionalCode, requiresTwoFactorSetup = true });
    }

    internal static bool ValidPassword(string password) => password.Length >= 12 && password.Any(char.IsUpper) && password.Any(char.IsLower) && password.Any(char.IsDigit) && password.Any(ch => !char.IsLetterOrDigit(ch));
    private static bool FixedEquals(string expected, string provided)
    {
        var left = SHA256.HashData(Encoding.UTF8.GetBytes(expected)); var right = SHA256.HashData(Encoding.UTF8.GetBytes(provided));
        return CryptographicOperations.FixedTimeEquals(left, right);
    }
}
