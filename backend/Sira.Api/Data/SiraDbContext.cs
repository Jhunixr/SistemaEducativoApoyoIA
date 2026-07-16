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
            entity.Property(x => x.Url).HasColumnName("url").HasMaxLength(600); entity.Property(x => x.Description).HasColumnName("description").HasMaxLength(1200);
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

        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            entity.FindProperty("Id")?.SetColumnName("id");
        }
    }
}
