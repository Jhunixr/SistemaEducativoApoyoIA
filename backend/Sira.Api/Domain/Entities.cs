namespace Sira.Api.Domain;

public static class UserRoles
{
    public const string Student = "student";
    public const string Teacher = "teacher";
    public const string Admin = "admin";
}

public sealed class UserEntity
{
    public int Id { get; set; }
    public string InstitutionalCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = UserRoles.Student;
    public string? Career { get; set; }
    public string? Cycle { get; set; }
    public bool IsActive { get; set; } = true;
    public bool TwoFactorEnabled { get; set; }
    public string? TwoFactorSecretProtected { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public ICollection<EnrollmentEntity> Enrollments { get; set; } = [];
    public ICollection<CourseEntity> TaughtCourses { get; set; } = [];
}

public sealed class CourseEntity
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Schedule { get; set; } = string.Empty;
    public string Color { get; set; } = "#174a7c";
    public int Progress { get; set; }
    public string Period { get; set; } = "2026-II";
    public string Classroom { get; set; } = "Virtual";
    public int Credits { get; set; } = 3;
    public string NextClass { get; set; } = string.Empty;
    public int TeacherId { get; set; }
    public UserEntity Teacher { get; set; } = null!;
    public ICollection<EnrollmentEntity> Enrollments { get; set; } = [];
    public ICollection<AssignmentEntity> Assignments { get; set; } = [];
    public ICollection<CalendarEventEntity> CalendarEvents { get; set; } = [];
    public ICollection<MaterialEntity> Materials { get; set; } = [];
}

public sealed class EnrollmentEntity
{
    public int UserId { get; set; }
    public UserEntity User { get; set; } = null!;
    public int CourseId { get; set; }
    public CourseEntity Course { get; set; } = null!;
    public DateTimeOffset EnrolledAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class AssignmentEntity
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public CourseEntity Course { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTimeOffset DueAt { get; set; }
    public decimal MaxScore { get; set; } = 20;
    public string Type { get; set; } = "Trabajo práctico";
    public int Weight { get; set; } = 20;
    public string RubricJson { get; set; } = "[]";
    public string SuggestedFileName { get; set; } = "entrega.pdf";
    public ICollection<SubmissionEntity> Submissions { get; set; } = [];
}

public sealed class SubmissionEntity
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public AssignmentEntity Assignment { get; set; } = null!;
    public int StudentId { get; set; }
    public UserEntity Student { get; set; } = null!;
    public string Status { get; set; } = "submitted";
    public string? FileUrl { get; set; }
    public decimal? Score { get; set; }
    public string? Feedback { get; set; }
    public DateTimeOffset SubmittedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class CalendarEventEntity
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public CourseEntity Course { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public DateOnly Date { get; set; }
    public TimeOnly Time { get; set; }
    public string Type { get; set; } = "class";
    public string Description { get; set; } = string.Empty;
}

public sealed class MaterialEntity
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public CourseEntity Course { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Type { get; set; } = "PDF";
    public DateOnly PublishedAt { get; set; }
    public string Url { get; set; } = "#";
    public string Description { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
}

public sealed class MessageEntity
{
    public int Id { get; set; }
    public int RecipientId { get; set; }
    public UserEntity Recipient { get; set; } = null!;
    public string Sender { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTimeOffset SentAt { get; set; } = DateTimeOffset.UtcNow;
    public bool IsRead { get; set; }
    public string Type { get; set; } = "Comunicado";
}

public sealed class AiInteractionEntity
{
    public long Id { get; set; }
    public int UserId { get; set; }
    public UserEntity User { get; set; } = null!;
    public int? CourseId { get; set; }
    public CourseEntity? Course { get; set; }
    public string UserMessage { get; set; } = string.Empty;
    public string AssistantAnswer { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string? ProviderResponseId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
