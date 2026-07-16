using Microsoft.EntityFrameworkCore;

namespace Sira.Api.Data;

public static class DatabaseFunctionInstaller
{
    public static Task InstallAsync(SiraDbContext db, CancellationToken cancellationToken = default) =>
        db.Database.ExecuteSqlRawAsync(Sql, cancellationToken);

    private const string Sql = """
        create or replace function public.sira_submit_assignment(
          p_assignment_id integer,
          p_student_id integer,
          p_file_url text
        )
        returns bigint
        language plpgsql
        security invoker
        set search_path = public
        as $$
        declare
          v_submission_id bigint;
        begin
          if not exists (
            select 1
            from public.sira_assignments a
            join public.sira_enrollments e on e.course_id = a.course_id
            where a.id = p_assignment_id and e.user_id = p_student_id
          ) then
            raise exception 'La tarea no existe o el estudiante no está matriculado en el curso.';
          end if;

          insert into public.sira_submissions (assignment_id, student_id, status, file_url, submitted_at)
          values (p_assignment_id, p_student_id, 'submitted', nullif(trim(p_file_url), ''), now())
          on conflict (assignment_id, student_id)
          do update set
            status = 'submitted',
            file_url = excluded.file_url,
            submitted_at = excluded.submitted_at
          returning id into v_submission_id;

          return v_submission_id;
        end;
        $$;

        create or replace function public.sira_management_summary()
        returns table (
          students integer,
          courses integer,
          pending_reviews integer,
          ai_interactions integer
        )
        language sql
        stable
        security invoker
        set search_path = public
        as $$
          select
            (select count(*)::integer from public.sira_users where role = 'student' and is_active),
            (select count(*)::integer from public.sira_courses),
            (select count(*)::integer from public.sira_submissions where score is null),
            (select count(*)::integer from public.sira_ai_interactions);
        $$;
        """;
}
