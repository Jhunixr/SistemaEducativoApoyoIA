using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Data;
using Sira.Api.Domain;

namespace Sira.Api.Services;

public sealed class RiskService(SiraDbContext db)
{
    public async Task<RiskAssessmentEntity> CalculateAsync(int studentId, int calculatedById, CancellationToken cancellationToken)
    {
        var isStudent = await db.Users.AnyAsync(x => x.Id == studentId && x.Role == UserRoles.Student && x.IsActive, cancellationToken);
        if (!isStudent) throw new KeyNotFoundException("Estudiante no encontrado.");
        var threshold = await db.RiskThresholds.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1, cancellationToken) ?? new RiskThresholdEntity { Id = 1 };
        var grades = await db.Grades.AsNoTracking().Where(x => x.StudentId == studentId).OrderBy(x => x.RecordedAt).ToListAsync(cancellationToken);
        var attendance = await db.Attendances.AsNoTracking().Where(x => x.StudentId == studentId).ToListAsync(cancellationToken);
        var normalized = grades.Select(x => new { Value = x.MaxScore > 0 ? x.Score / x.MaxScore * 20 : 0, Weight = x.Weight > 0 ? x.Weight : 1, x.CourseId }).ToList();
        var totalWeight = normalized.Sum(x => x.Weight);
        var average = totalWeight > 0 ? normalized.Sum(x => x.Value * x.Weight) / totalWeight : 0;
        var attendancePercentage = attendance.Count > 0 ? attendance.Count(x => x.Present) * 100m / attendance.Count : 100m;
        var midpoint = normalized.Count / 2;
        var trend = normalized.Count >= 2 ? normalized.Skip(midpoint).Average(x => x.Value) - normalized.Take(midpoint).Average(x => x.Value) : 0;
        var coursesAtRisk = normalized.GroupBy(x => x.CourseId).Count(group => group.Average(x => x.Value) < threshold.HighAverage);
        var factors = new List<string>();
        var high = false; var moderate = false;
        if (grades.Count == 0) factors.Add("No hay calificaciones registradas suficientes para evaluar el promedio o la tendencia.");
        else if (average <= threshold.HighAverage) { high = true; factors.Add($"Promedio ponderado {average:F2}, igual o menor al umbral alto {threshold.HighAverage:F2}."); }
        else if (average < threshold.ModerateAverage) { moderate = true; factors.Add($"Promedio ponderado {average:F2}, menor al umbral moderado {threshold.ModerateAverage:F2}."); }
        if (attendance.Count == 0) factors.Add("No hay asistencias registradas; este factor no se penalizó.");
        else if (attendancePercentage < threshold.HighAttendance) { high = true; factors.Add($"Asistencia {attendancePercentage:F1}%, menor al umbral alto {threshold.HighAttendance:F1}%."); }
        else if (attendancePercentage < threshold.ModerateAttendance) { moderate = true; factors.Add($"Asistencia {attendancePercentage:F1}%, menor al umbral moderado {threshold.ModerateAttendance:F1}%."); }
        if (grades.Count >= 2 && trend <= threshold.HighTrendDrop) { high = true; factors.Add($"La tendencia de calificaciones cayó {Math.Abs(trend):F2} puntos."); }
        else if (grades.Count >= 2 && trend <= threshold.ModerateTrendDrop) { moderate = true; factors.Add($"La tendencia de calificaciones cayó {Math.Abs(trend):F2} puntos."); }
        if (coursesAtRisk >= threshold.HighRiskCourses) { high = true; factors.Add($"Hay {coursesAtRisk} cursos por debajo del umbral de aprobación."); }
        else if (coursesAtRisk >= threshold.ModerateRiskCourses) { moderate = true; factors.Add($"Hay {coursesAtRisk} curso(s) por debajo del umbral de aprobación."); }
        if (factors.Count == 0) factors.Add("Los indicadores registrados se mantienen dentro de los umbrales configurados.");
        var level = high ? RiskLevels.High : moderate ? RiskLevels.Moderate : RiskLevels.Low;
        var result = new RiskAssessmentEntity
        {
            StudentId = studentId, WeightedAverage = Math.Round(average, 2), AttendancePercentage = Math.Round(attendancePercentage, 2),
            GradeTrend = Math.Round(trend, 2), CoursesAtRisk = coursesAtRisk, Level = level,
            Explanation = JsonSerializer.Serialize(factors), CalculatedById = calculatedById
        };
        db.RiskAssessments.Add(result);
        if (level != RiskLevels.Low) db.Alerts.Add(new AlertEntity { UserId = studentId, Title = $"Riesgo académico {level}", Message = string.Join(" ", factors), Type = "risk" });
        await db.SaveChangesAsync(cancellationToken);
        return result;
    }
}
