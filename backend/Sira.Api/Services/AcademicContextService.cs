using System.Text;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Data;
using Sira.Api.Domain;

namespace Sira.Api.Services;

public sealed class AcademicContextService(SiraDbContext db)
{
    public async Task<string> BuildAsync(int userId, int? requestedCourseId, CancellationToken cancellationToken)
    {
        var user = await db.Users.AsNoTracking().FirstAsync(x => x.Id == userId, cancellationToken);
        var coursesQuery = db.Courses.AsNoTracking().Include(x => x.Teacher).Include(x => x.Assignments).Include(x => x.Materials).AsQueryable();
        if (requestedCourseId.HasValue) coursesQuery = coursesQuery.Where(x => x.Id == requestedCourseId.Value);
        if (user.Role == UserRoles.Student) coursesQuery = coursesQuery.Where(x => x.Enrollments.Any(e => e.UserId == userId));
        else if (user.Role == UserRoles.Teacher) coursesQuery = coursesQuery.Where(x => x.TeacherId == userId);

        var courses = await coursesQuery.Take(8).ToListAsync(cancellationToken);
        if (requestedCourseId.HasValue && courses.Count == 0) throw new UnauthorizedAccessException("No tienes acceso al curso solicitado.");

        var builder = new StringBuilder();
        builder.AppendLine($"Usuario: {user.FullName}. Rol: {user.Role}. Carrera: {user.Career ?? "No registrada"}.");
        builder.AppendLine("Cursos autorizados:");
        foreach (var course in courses)
        {
            builder.AppendLine($"- {course.Code} | {course.Name} | Docente: {course.Teacher.FullName} | Horario: {course.Schedule} | Progreso: {course.Progress}%.");
            foreach (var task in course.Assignments.OrderBy(x => x.DueAt).Take(6))
                builder.AppendLine($"  Actividad: {task.Title}. Fecha límite: {task.DueAt:yyyy-MM-dd HH:mm zzz}. Consigna: {task.Description}");
            foreach (var material in course.Materials.OrderByDescending(x => x.PublishedAt).Take(3))
                builder.AppendLine($"  Material autorizado: {material.Title}. Resumen: {material.Description}. Contenido: {TrimForContext(material.Content, 700)}");
        }
        return builder.ToString();
    }

    private static string TrimForContext(string value, int maximum) => value.Length <= maximum ? value : value[..maximum] + "…";
}
