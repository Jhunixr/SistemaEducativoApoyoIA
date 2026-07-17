namespace Sira.Api.Domain;

public static class RiskLevels
{
    public const string Low = "low";
    public const string Moderate = "moderate";
    public const string High = "high";
}

public static class RecommendationStatuses
{
    public const string Pending = "pending";
    public const string Accepted = "accepted";
    public const string Postponed = "postponed";
    public const string Rejected = "rejected";
    public const string Completed = "completed";
}

public sealed class GradeEntity
{
    public long Id { get; set; }
    public int StudentId { get; set; }
    public UserEntity Student { get; set; } = null!;
    public int CourseId { get; set; }
    public CourseEntity Course { get; set; } = null!;
    public string Evaluation { get; set; } = string.Empty;
    public decimal Score { get; set; }
    public decimal MaxScore { get; set; } = 20;
    public decimal Weight { get; set; }
    public DateTimeOffset RecordedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class AttendanceEntity
{
    public long Id { get; set; }
    public int StudentId { get; set; }
    public UserEntity Student { get; set; } = null!;
    public int CourseId { get; set; }
    public CourseEntity Course { get; set; } = null!;
    public DateOnly ClassDate { get; set; }
    public bool Present { get; set; }
    public DateTimeOffset RecordedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class RiskThresholdEntity
{
    public int Id { get; set; }
    public decimal ModerateAverage { get; set; } = 13;
    public decimal HighAverage { get; set; } = 11;
    public decimal ModerateAttendance { get; set; } = 80;
    public decimal HighAttendance { get; set; } = 70;
    public decimal ModerateTrendDrop { get; set; } = -1;
    public decimal HighTrendDrop { get; set; } = -2;
    public int ModerateRiskCourses { get; set; } = 1;
    public int HighRiskCourses { get; set; } = 2;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public int? UpdatedById { get; set; }
}

public sealed class RiskAssessmentEntity
{
    public long Id { get; set; }
    public int StudentId { get; set; }
    public UserEntity Student { get; set; } = null!;
    public decimal WeightedAverage { get; set; }
    public decimal AttendancePercentage { get; set; }
    public decimal GradeTrend { get; set; }
    public int CoursesAtRisk { get; set; }
    public string Level { get; set; } = RiskLevels.Low;
    public string Explanation { get; set; } = string.Empty;
    public DateTimeOffset CalculatedAt { get; set; } = DateTimeOffset.UtcNow;
    public int CalculatedById { get; set; }
}

public sealed class RecommendationEntity
{
    public long Id { get; set; }
    public int StudentId { get; set; }
    public UserEntity Student { get; set; } = null!;
    public int CreatedById { get; set; }
    public int? CourseId { get; set; }
    public CourseEntity? Course { get; set; }
    public string Type { get; set; } = "reinforcement";
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = RecommendationStatuses.Pending;
    public DateTimeOffset? PostponedUntil { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class TutoringSlotEntity
{
    public long Id { get; set; }
    public int TeacherId { get; set; }
    public UserEntity Teacher { get; set; } = null!;
    public int? CourseId { get; set; }
    public CourseEntity? Course { get; set; }
    public int? StudentId { get; set; }
    public UserEntity? Student { get; set; }
    public DateTimeOffset StartsAt { get; set; }
    public DateTimeOffset EndsAt { get; set; }
    public string Location { get; set; } = string.Empty;
    public string Status { get; set; } = "available";
    public string? Notes { get; set; }
}

public sealed class AlertEntity
{
    public long Id { get; set; }
    public int UserId { get; set; }
    public UserEntity User { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "academic";
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ReadAt { get; set; }
}

public sealed class StudyPlanEntity
{
    public long Id { get; set; }
    public int StudentId { get; set; }
    public UserEntity Student { get; set; } = null!;
    public DateOnly WeekStart { get; set; }
    public string Content { get; set; } = string.Empty;
    public string Status { get; set; } = "active";
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class AuditLogEntity
{
    public long Id { get; set; }
    public int? UserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string MetadataJson { get; set; } = "{}";
    public string? IpAddress { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
