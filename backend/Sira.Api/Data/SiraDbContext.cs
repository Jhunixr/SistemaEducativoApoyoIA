using Microsoft.EntityFrameworkCore;
using Sira.Api.Domain;

namespace Sira.Api.Data;

public sealed class SiraDbContext(DbContextOptions<SiraDbContext> options) : DbContext(options)
{
    public DbSet<UserEntity> Users => Set<UserEntity>();
    public DbSet<CourseEntity> Courses => Set<CourseEntity>();
    public DbSet<EnrollmentEntity> Enrollments => Set<EnrollmentEntity>();
    public DbSet<AssignmentEntity> Assignments => Set<AssignmentEntity>();
    public DbSet<SubmissionEntity> Submissions => Set<SubmissionEntity>();
    public DbSet<CalendarEventEntity> CalendarEvents => Set<CalendarEventEntity>();
    public DbSet<MaterialEntity> Materials => Set<MaterialEntity>();
    public DbSet<MessageEntity> Messages => Set<MessageEntity>();
    public DbSet<AiInteractionEntity> AiInteractions => Set<AiInteractionEntity>();
    public DbSet<GradeEntity> Grades => Set<GradeEntity>();
    public DbSet<AttendanceEntity> Attendances => Set<AttendanceEntity>();
    public DbSet<RiskThresholdEntity> RiskThresholds => Set<RiskThresholdEntity>();
    public DbSet<RiskAssessmentEntity> RiskAssessments => Set<RiskAssessmentEntity>();
    public DbSet<RecommendationEntity> Recommendations => Set<RecommendationEntity>();
    public DbSet<TutoringSlotEntity> TutoringSlots => Set<TutoringSlotEntity>();
    public DbSet<AlertEntity> Alerts => Set<AlertEntity>();
    public DbSet<StudyPlanEntity> StudyPlans => Set<StudyPlanEntity>();
    public DbSet<AuditLogEntity> AuditLogs => Set<AuditLogEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("public");

        modelBuilder.Entity<UserEntity>(entity =>
        {
            entity.ToTable("sira_users");
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => x.Email).IsUnique();
            entity.HasIndex(x => x.InstitutionalCode).IsUnique();
            entity.Property(x => x.InstitutionalCode).HasColumnName("institutional_code").HasMaxLength(30).IsRequired();
            entity.Property(x => x.FullName).HasColumnName("full_name").HasMaxLength(160).IsRequired();
            entity.Property(x => x.Email).HasColumnName("email").HasMaxLength(180).IsRequired();
            entity.Property(x => x.PasswordHash).HasColumnName("password_hash").IsRequired();
            entity.Property(x => x.Role).HasColumnName("role").HasMaxLength(20).IsRequired();
            entity.Property(x => x.Career).HasColumnName("career").HasMaxLength(180);
            entity.Property(x => x.Cycle).HasColumnName("cycle").HasMaxLength(20);
            entity.Property(x => x.IsActive).HasColumnName("is_active");
            entity.Property(x => x.TwoFactorEnabled).HasColumnName("two_factor_enabled");
            entity.Property(x => x.TwoFactorSecretProtected).HasColumnName("two_factor_secret_protected");
            entity.Property(x => x.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<CourseEntity>(entity =>
        {
            entity.ToTable("sira_courses"); entity.HasKey(x => x.Id); entity.HasIndex(x => x.Code).IsUnique();
            entity.Property(x => x.Code).HasColumnName("code").HasMaxLength(30).IsRequired();
            entity.Property(x => x.Name).HasColumnName("name").HasMaxLength(180).IsRequired();
            entity.Property(x => x.Description).HasColumnName("description").HasMaxLength(1200);
            entity.Property(x => x.Schedule).HasColumnName("schedule").HasMaxLength(100);
            entity.Property(x => x.Color).HasColumnName("color").HasMaxLength(12);
            entity.Property(x => x.Progress).HasColumnName("progress");
            entity.Property(x => x.Period).HasColumnName("period").HasMaxLength(20);
            entity.Property(x => x.Classroom).HasColumnName("classroom").HasMaxLength(120);
            entity.Property(x => x.Credits).HasColumnName("credits");
            entity.Property(x => x.NextClass).HasColumnName("next_class").HasMaxLength(120);
            entity.Property(x => x.TeacherId).HasColumnName("teacher_id");
            entity.HasOne(x => x.Teacher).WithMany(x => x.TaughtCourses).HasForeignKey(x => x.TeacherId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<EnrollmentEntity>(entity =>
        {
            entity.ToTable("sira_enrollments"); entity.HasKey(x => new { x.UserId, x.CourseId });
            entity.Property(x => x.UserId).HasColumnName("user_id"); entity.Property(x => x.CourseId).HasColumnName("course_id"); entity.Property(x => x.EnrolledAt).HasColumnName("enrolled_at");
            entity.HasOne(x => x.User).WithMany(x => x.Enrollments).HasForeignKey(x => x.UserId);
            entity.HasOne(x => x.Course).WithMany(x => x.Enrollments).HasForeignKey(x => x.CourseId);
        });

        modelBuilder.Entity<AssignmentEntity>(entity =>
        {
            entity.ToTable("sira_assignments"); entity.HasKey(x => x.Id);
            entity.Property(x => x.CourseId).HasColumnName("course_id"); entity.Property(x => x.Title).HasColumnName("title").HasMaxLength(220).IsRequired();
            entity.Property(x => x.Description).HasColumnName("description").HasMaxLength(2000); entity.Property(x => x.DueAt).HasColumnName("due_at");
            entity.Property(x => x.MaxScore).HasColumnName("max_score").HasPrecision(5, 2);
            entity.Property(x => x.Type).HasColumnName("type").HasMaxLength(80);
            entity.Property(x => x.Weight).HasColumnName("weight");
            entity.Property(x => x.RubricJson).HasColumnName("rubric_json").HasColumnType("jsonb");
            entity.Property(x => x.SuggestedFileName).HasColumnName("suggested_file_name").HasMaxLength(240);
            entity.HasOne(x => x.Course).WithMany(x => x.Assignments).HasForeignKey(x => x.CourseId);
        });

        modelBuilder.Entity<SubmissionEntity>(entity =>
        {
            entity.ToTable("sira_submissions"); entity.HasKey(x => x.Id); entity.HasIndex(x => new { x.AssignmentId, x.StudentId }).IsUnique();
            entity.Property(x => x.AssignmentId).HasColumnName("assignment_id"); entity.Property(x => x.StudentId).HasColumnName("student_id");
            entity.Property(x => x.Status).HasColumnName("status").HasMaxLength(20); entity.Property(x => x.FileUrl).HasColumnName("file_url").HasMaxLength(600);
            entity.Property(x => x.Score).HasColumnName("score").HasPrecision(5, 2); entity.Property(x => x.Feedback).HasColumnName("feedback").HasMaxLength(2000);
            entity.Property(x => x.SubmittedAt).HasColumnName("submitted_at");
            entity.HasOne(x => x.Assignment).WithMany(x => x.Submissions).HasForeignKey(x => x.AssignmentId);
            entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CalendarEventEntity>(entity =>
        {
            entity.ToTable("sira_calendar_events"); entity.HasKey(x => x.Id);
            entity.Property(x => x.CourseId).HasColumnName("course_id"); entity.Property(x => x.Title).HasColumnName("title").HasMaxLength(220);
            entity.Property(x => x.Date).HasColumnName("event_date"); entity.Property(x => x.Time).HasColumnName("event_time"); entity.Property(x => x.Type).HasColumnName("type").HasMaxLength(20);
            entity.Property(x => x.Description).HasColumnName("description").HasMaxLength(1200);
            entity.HasOne(x => x.Course).WithMany(x => x.CalendarEvents).HasForeignKey(x => x.CourseId);
        });

        modelBuilder.Entity<MaterialEntity>(entity =>
        {
            entity.ToTable("sira_materials"); entity.HasKey(x => x.Id);
            entity.Property(x => x.CourseId).HasColumnName("course_id"); entity.Property(x => x.Title).HasColumnName("title").HasMaxLength(220);
            entity.Property(x => x.Type).HasColumnName("type").HasMaxLength(30); entity.Property(x => x.PublishedAt).HasColumnName("published_at");
            entity.Property(x => x.Url).HasColumnName("url").HasMaxLength(600); entity.Property(x => x.Description).HasColumnName("description").HasMaxLength(1200); entity.Property(x => x.Content).HasColumnName("content").HasMaxLength(12000);
            entity.HasOne(x => x.Course).WithMany(x => x.Materials).HasForeignKey(x => x.CourseId);
        });

        modelBuilder.Entity<MessageEntity>(entity =>
        {
            entity.ToTable("sira_messages"); entity.HasKey(x => x.Id);
            entity.Property(x => x.RecipientId).HasColumnName("recipient_id"); entity.Property(x => x.Sender).HasColumnName("sender").HasMaxLength(160);
            entity.Property(x => x.Subject).HasColumnName("subject").HasMaxLength(240); entity.Property(x => x.Content).HasColumnName("content").HasMaxLength(4000);
            entity.Property(x => x.SentAt).HasColumnName("sent_at"); entity.Property(x => x.IsRead).HasColumnName("is_read"); entity.Property(x => x.Type).HasColumnName("type").HasMaxLength(40);
            entity.HasOne(x => x.Recipient).WithMany().HasForeignKey(x => x.RecipientId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AiInteractionEntity>(entity =>
        {
            entity.ToTable("sira_ai_interactions"); entity.HasKey(x => x.Id);
            entity.Property(x => x.UserId).HasColumnName("user_id"); entity.Property(x => x.CourseId).HasColumnName("course_id");
            entity.Property(x => x.UserMessage).HasColumnName("user_message").HasMaxLength(4000); entity.Property(x => x.AssistantAnswer).HasColumnName("assistant_answer").HasMaxLength(12000);
            entity.Property(x => x.Model).HasColumnName("model").HasMaxLength(80); entity.Property(x => x.ProviderResponseId).HasColumnName("provider_response_id").HasMaxLength(150);
            entity.Property(x => x.CreatedAt).HasColumnName("created_at");
            entity.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(x => x.Course).WithMany().HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<GradeEntity>(entity =>
        {
            entity.ToTable("sira_grades"); entity.HasKey(x => x.Id);
            entity.Property(x => x.StudentId).HasColumnName("student_id"); entity.Property(x => x.CourseId).HasColumnName("course_id");
            entity.Property(x => x.Evaluation).HasColumnName("evaluation").HasMaxLength(180); entity.Property(x => x.Score).HasColumnName("score").HasPrecision(6, 2);
            entity.Property(x => x.MaxScore).HasColumnName("max_score").HasPrecision(6, 2); entity.Property(x => x.Weight).HasColumnName("weight").HasPrecision(5, 2);
            entity.Property(x => x.RecordedAt).HasColumnName("recorded_at");
            entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(x => x.Course).WithMany().HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<AttendanceEntity>(entity =>
        {
            entity.ToTable("sira_attendance"); entity.HasKey(x => x.Id); entity.HasIndex(x => new { x.StudentId, x.CourseId, x.ClassDate }).IsUnique();
            entity.Property(x => x.StudentId).HasColumnName("student_id"); entity.Property(x => x.CourseId).HasColumnName("course_id");
            entity.Property(x => x.ClassDate).HasColumnName("class_date"); entity.Property(x => x.Present).HasColumnName("present"); entity.Property(x => x.RecordedAt).HasColumnName("recorded_at");
            entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(x => x.Course).WithMany().HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<RiskThresholdEntity>(entity =>
        {
            entity.ToTable("sira_risk_thresholds"); entity.HasKey(x => x.Id);
            entity.Property(x => x.ModerateAverage).HasColumnName("moderate_average"); entity.Property(x => x.HighAverage).HasColumnName("high_average");
            entity.Property(x => x.ModerateAttendance).HasColumnName("moderate_attendance"); entity.Property(x => x.HighAttendance).HasColumnName("high_attendance");
            entity.Property(x => x.ModerateTrendDrop).HasColumnName("moderate_trend_drop"); entity.Property(x => x.HighTrendDrop).HasColumnName("high_trend_drop");
            entity.Property(x => x.ModerateRiskCourses).HasColumnName("moderate_risk_courses"); entity.Property(x => x.HighRiskCourses).HasColumnName("high_risk_courses");
            entity.Property(x => x.UpdatedAt).HasColumnName("updated_at"); entity.Property(x => x.UpdatedById).HasColumnName("updated_by_id");
        });
        modelBuilder.Entity<RiskAssessmentEntity>(entity =>
        {
            entity.ToTable("sira_risk_assessments"); entity.HasKey(x => x.Id);
            entity.Property(x => x.StudentId).HasColumnName("student_id"); entity.Property(x => x.WeightedAverage).HasColumnName("weighted_average");
            entity.Property(x => x.AttendancePercentage).HasColumnName("attendance_percentage"); entity.Property(x => x.GradeTrend).HasColumnName("grade_trend");
            entity.Property(x => x.CoursesAtRisk).HasColumnName("courses_at_risk"); entity.Property(x => x.Level).HasColumnName("level").HasMaxLength(20);
            entity.Property(x => x.Explanation).HasColumnName("explanation").HasColumnType("jsonb"); entity.Property(x => x.CalculatedAt).HasColumnName("calculated_at");
            entity.Property(x => x.CalculatedById).HasColumnName("calculated_by_id"); entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<RecommendationEntity>(entity =>
        {
            entity.ToTable("sira_recommendations"); entity.HasKey(x => x.Id);
            entity.Property(x => x.StudentId).HasColumnName("student_id"); entity.Property(x => x.CreatedById).HasColumnName("created_by_id"); entity.Property(x => x.CourseId).HasColumnName("course_id");
            entity.Property(x => x.Type).HasColumnName("type").HasMaxLength(30); entity.Property(x => x.Title).HasColumnName("title").HasMaxLength(220);
            entity.Property(x => x.Description).HasColumnName("description").HasMaxLength(2000); entity.Property(x => x.Status).HasColumnName("status").HasMaxLength(20);
            entity.Property(x => x.PostponedUntil).HasColumnName("postponed_until"); entity.Property(x => x.CreatedAt).HasColumnName("created_at"); entity.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Cascade); entity.HasOne(x => x.Course).WithMany().HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.SetNull);
        });
        modelBuilder.Entity<TutoringSlotEntity>(entity =>
        {
            entity.ToTable("sira_tutoring_slots"); entity.HasKey(x => x.Id);
            entity.Property(x => x.TeacherId).HasColumnName("teacher_id"); entity.Property(x => x.CourseId).HasColumnName("course_id"); entity.Property(x => x.StudentId).HasColumnName("student_id");
            entity.Property(x => x.StartsAt).HasColumnName("starts_at"); entity.Property(x => x.EndsAt).HasColumnName("ends_at"); entity.Property(x => x.Location).HasColumnName("location").HasMaxLength(300);
            entity.Property(x => x.Status).HasColumnName("status").HasMaxLength(20); entity.Property(x => x.Notes).HasColumnName("notes").HasMaxLength(1200);
            entity.HasOne(x => x.Teacher).WithMany().HasForeignKey(x => x.TeacherId).OnDelete(DeleteBehavior.Restrict); entity.HasOne(x => x.Course).WithMany().HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.SetNull); entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.SetNull);
        });
        modelBuilder.Entity<AlertEntity>(entity =>
        {
            entity.ToTable("sira_alerts"); entity.HasKey(x => x.Id); entity.Property(x => x.UserId).HasColumnName("user_id");
            entity.Property(x => x.Title).HasColumnName("title").HasMaxLength(220); entity.Property(x => x.Message).HasColumnName("message").HasMaxLength(2000); entity.Property(x => x.Type).HasColumnName("type").HasMaxLength(30);
            entity.Property(x => x.CreatedAt).HasColumnName("created_at"); entity.Property(x => x.ReadAt).HasColumnName("read_at"); entity.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<StudyPlanEntity>(entity =>
        {
            entity.ToTable("sira_study_plans"); entity.HasKey(x => x.Id); entity.Property(x => x.StudentId).HasColumnName("student_id"); entity.Property(x => x.WeekStart).HasColumnName("week_start");
            entity.Property(x => x.Content).HasColumnName("content").HasMaxLength(12000); entity.Property(x => x.Status).HasColumnName("status").HasMaxLength(20); entity.Property(x => x.CreatedAt).HasColumnName("created_at"); entity.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<AuditLogEntity>(entity =>
        {
            entity.ToTable("sira_audit_logs"); entity.HasKey(x => x.Id); entity.Property(x => x.UserId).HasColumnName("user_id"); entity.Property(x => x.Action).HasColumnName("action").HasMaxLength(100);
            entity.Property(x => x.EntityType).HasColumnName("entity_type").HasMaxLength(100); entity.Property(x => x.EntityId).HasColumnName("entity_id").HasMaxLength(100); entity.Property(x => x.MetadataJson).HasColumnName("metadata_json").HasColumnType("jsonb");
            entity.Property(x => x.IpAddress).HasColumnName("ip_address").HasMaxLength(64); entity.Property(x => x.CreatedAt).HasColumnName("created_at");
        });

        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            entity.FindProperty("Id")?.SetColumnName("id");
        }
    }
}
