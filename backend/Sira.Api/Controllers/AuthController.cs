using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Data;
using Sira.Api.Domain;
using Sira.Api.Services;

namespace Sira.Api.Controllers;

[ApiController, Route("api/auth")]
public sealed class AuthController(SiraDbContext db, JwtTokenService tokens) : ControllerBase
{
    [AllowAnonymous, HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Identifier) || string.IsNullOrWhiteSpace(request.Password)) return BadRequest(new { message = "Código y contraseña son obligatorios." });
        var identifier = request.Identifier.Trim().ToLowerInvariant();
        var user = await db.Users.SingleOrDefaultAsync(x => (x.Email == identifier || x.InstitutionalCode.ToLower() == identifier) && x.IsActive, cancellationToken);
        if (user is null) return Unauthorized(new { message = "Credenciales incorrectas." });
        var requestedRole = request.Role?.Trim().ToLowerInvariant() switch { "estudiante" => UserRoles.Student, "docente" => UserRoles.Teacher, "administrador" => UserRoles.Admin, _ => null };
        if (requestedRole is not null && requestedRole != user.Role) return Unauthorized(new { message = "El rol seleccionado no corresponde al usuario." });
        var result = new PasswordHasher<UserEntity>().VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed) return Unauthorized(new { message = "Credenciales incorrectas." });
        var (token, expiration) = tokens.Create(user);
        return Ok(new AuthResponse(token, expiration, new UserResponse(user.Id, user.InstitutionalCode, user.FullName, user.Email, user.Role, user.Career, user.Cycle)));
    }
}
