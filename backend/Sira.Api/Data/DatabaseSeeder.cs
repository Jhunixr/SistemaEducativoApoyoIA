using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sira.Api.Contracts;
using Sira.Api.Domain;

namespace Sira.Api.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(SiraDbContext db)
    {
        if (await db.Users.AnyAsync()) return;

        var hasher = new PasswordHasher<UserEntity>();
        var student = NewUser("U22345678", "Alex Jhunior Vargas Ruiz", "estudiante@sira.edu.pe", UserRoles.Student, "Ingeniería de Sistemas", "VIII");
        var teachers = new[]
        {
            NewUser("D10000001", "Mg. Carlos Mendoza", "carlos.mendoza@sira.edu.pe", UserRoles.Teacher),
            NewUser("D10000002", "Ing. Rosa Huamán", "rosa.huaman@sira.edu.pe", UserRoles.Teacher),
            NewUser("D10000003", "Dr. Alberto Ríos", "alberto.rios@sira.edu.pe", UserRoles.Teacher),
            NewUser("D10000004", "Lic. Diana Torres", "diana.torres@sira.edu.pe", UserRoles.Teacher),
            NewUser("D10000005", "MBA. Patricia Vargas", "patricia.vargas@sira.edu.pe", UserRoles.Teacher),
            NewUser("D10000006", "Mg. Fernando López", "fernando.lopez@sira.edu.pe", UserRoles.Teacher)
        };
        var admin = NewUser("A10000001", "Administrador SIRA", "admin@sira.edu.pe", UserRoles.Admin);
        foreach (var user in new[] { student, admin }.Concat(teachers)) user.PasswordHash = hasher.HashPassword(user, "123456");
        db.Users.AddRange(new[] { student, admin }.Concat(teachers));
        await db.SaveChangesAsync();

        var courses = new[]
        {
            NewCourse("BI-801", "Inteligencia de Negocios", "Curso que aborda técnicas de Business Intelligence, análisis de datos y visualización para la toma de decisiones empresariales.", "Lunes y Miércoles 10:00-12:00", "Virtual - Zoom A", 4, "Lun 15 Jul - 10:00 am", 65, teachers[0].Id),
            NewCourse("GSTI-802", "Gestión del Servicio TI", "Gestión de servicios de tecnología de la información basado en ITIL y mejores prácticas.", "Martes y Jueves 14:00-16:00", "Virtual - Teams B", 3, "Mar 16 Jul - 2:00 pm", 50, teachers[1].Id),
            NewCourse("SI-803", "Seguridad Informática", "Fundamentos de seguridad informática, criptografía, análisis de vulnerabilidades y ethical hacking.", "Miércoles y Viernes 08:00-10:00", "Lab 301", 4, "Mié 17 Jul - 8:00 am", 40, teachers[2].Id),
            NewCourse("HP-804", "Herramientas de Prototipado", "Diseño y prototipado de interfaces usando herramientas modernas como Figma.", "Jueves 16:00-18:00 y Sábado 09:00-11:00", "Virtual - Meet C", 3, "Jue 18 Jul - 4:00 pm", 75, teachers[3].Id),
            NewCourse("ITD-805", "Innovación y Transformación Digital", "Estrategias de innovación y transformación digital en las organizaciones.", "Viernes 11:00-13:00 y 14:00-16:00", "Virtual - Zoom B", 4, "Vie 19 Jul - 11:00 am", 30, teachers[4].Id),
            NewCourse("AE-806", "Arquitectura Empresarial", "Diseño y gestión de arquitecturas empresariales usando TOGAF y frameworks ágiles.", "Sábado 08:00-12:00", "Aula 204", 3, "Sáb 20 Jul - 8:00 am", 20, teachers[5].Id)
        };
        db.Courses.AddRange(courses);
        await db.SaveChangesAsync();
        db.Enrollments.AddRange(courses.Select(course => new EnrollmentEntity { UserId = student.Id, CourseId = course.Id }));

        db.Assignments.AddRange(
            NewTask(courses[0].Id, "Análisis de datos con Power BI", "Realiza un análisis completo de un dataset empresarial y crea un dashboard interactivo con KPIs.", "2026-07-20T23:59:00-05:00", "Trabajo práctico", 25, "analisis_powerbi.pbix"),
            NewTask(courses[0].Id, "Data Warehouse - Modelo Estrella", "Diseña un modelo estrella para un Data Warehouse de ventas minoristas.", "2026-07-28T23:59:00-05:00", "Trabajo práctico", 20, "modelo_estrella.sql"),
            NewTask(courses[1].Id, "Implementación de ITIL", "Elabora un plan de implementación de ITIL para una PYME tecnológica.", "2026-07-22T23:59:00-05:00", "Plan", 30, "plan_itil.docx"),
            NewTask(courses[2].Id, "Análisis de Vulnerabilidades", "Realiza un análisis con herramientas open source y propone mitigaciones.", "2026-07-25T23:59:00-05:00", "Informe técnico", 30, "analisis_vulnerabilidades.pdf"),
            NewTask(courses[2].Id, "Políticas de Seguridad Empresarial", "Desarrolla políticas de seguridad para una empresa mediana.", "2026-08-01T23:59:00-05:00", "Documento", 20, "politicas_seguridad.docx"),
            NewTask(courses[3].Id, "Prototipo de App Mobile", "Diseña un prototipo interactivo de una aplicación móvil educativa en Figma.", "2026-07-18T23:59:00-05:00", "Diseño UI/UX", 35, "prototipo_app.fig"),
            NewTask(courses[4].Id, "Plan de Transformación Digital", "Elabora un plan estratégico de transformación digital.", "2026-07-30T23:59:00-05:00", "Plan estratégico", 40, "plan_transformacion.pdf"),
            NewTask(courses[5].Id, "Arquitectura TOGAF", "Aplica TOGAF para documentar la arquitectura empresarial de un caso.", "2026-07-27T23:59:00-05:00", "Documentación", 35, "arquitectura_togaf.docx"));

        db.Materials.AddRange(
            NewMaterial(courses[0].Id, "Introducción a Business Intelligence", "PDF", "2026-06-01", "Fundamentos de BI y su aplicación en empresas"),
            NewMaterial(courses[0].Id, "Power BI - Guía Básica", "Guía", "2026-06-05", "Primeros pasos con Power BI Desktop"),
            NewMaterial(courses[0].Id, "Dashboard de Ventas - Ejemplo", "Video", "2026-06-10", "Tutorial paso a paso para crear un dashboard"),
            NewMaterial(courses[1].Id, "ITIL 4 - Fundamentos", "PDF", "2026-06-02", "Principios clave de ITIL 4"),
            NewMaterial(courses[1].Id, "Gestión de Incidentes", "Lectura", "2026-06-08", "Procesos de gestión de incidentes TI"),
            NewMaterial(courses[2].Id, "Criptografía Aplicada", "PDF", "2026-06-03", "Algoritmos criptográficos y sus aplicaciones"),
            NewMaterial(courses[2].Id, "OWASP Top 10", "Enlace", "2026-06-12", "Las vulnerabilidades web más críticas"),
            NewMaterial(courses[3].Id, "Figma - Guía Rápida", "Guía", "2026-06-04", "Atajos y funciones esenciales de Figma"),
            NewMaterial(courses[4].Id, "Innovación Disruptiva", "PDF", "2026-06-06", "Casos de innovación disruptiva exitosa"),
            NewMaterial(courses[5].Id, "TOGAF 9.2 - Resumen", "PDF", "2026-06-07", "Resumen del framework TOGAF"));

        db.CalendarEvents.AddRange(
            NewEvent(courses[0].Id, "Clase: Inteligencia de Negocios", "2026-07-15", "10:00", "class", "Dashboard avanzado"),
            NewEvent(courses[1].Id, "Clase: Gestión del Servicio TI", "2026-07-16", "14:00", "class", "Mejora continua"),
            NewEvent(courses[0].Id, "Entrega: Análisis de datos con Power BI", "2026-07-20", "23:59", "task", "Fecha límite de la entrega"),
            NewEvent(courses[2].Id, "Clase: Seguridad Informática", "2026-07-17", "08:00", "class", "Criptografía"),
            NewEvent(courses[3].Id, "Exposición: Prototipo App Mobile", "2026-07-19", "16:00", "presentation", "Exposición de prototipos"),
            NewEvent(courses[4].Id, "Examen Parcial: Innovación Digital", "2026-07-25", "11:00", "exam", "Temas 1 al 4"),
            NewEvent(courses[5].Id, "Reunión: Proyecto Integrador", "2026-07-18", "18:00", "meeting", "Reunión de equipo"));

        db.Messages.AddRange(
            NewMessage(student.Id, "Mg. Carlos Mendoza", "Feedback sobre avance de proyecto", "He revisado tu avance del proyecto de BI. Vas por buen camino; mejora la sección de conclusiones.", "2026-07-14", false, "Docente"),
            NewMessage(student.Id, "Sistema SIRA", "Recordatorio: Entrega de Power BI", "La tarea Análisis de datos con Power BI vence el 20/07/2026.", "2026-07-13", false, "Recordatorio"),
            NewMessage(student.Id, "Dirección Académica", "Semana de exámenes finales", "La semana de exámenes finales será del 10 al 17 de agosto.", "2026-07-12", true, "Comunicado"),
            NewMessage(student.Id, "MBA. Patricia Vargas", "Webinar Innovación Digital", "Te invitamos al webinar Tendencias en Innovación Digital 2026.", "2026-07-11", true, "Invitación"));

        await db.SaveChangesAsync();
    }

    private static UserEntity NewUser(string code, string name, string email, string role, string? career = null, string? cycle = null) => new() { InstitutionalCode = code, FullName = name, Email = email, Role = role, Career = career, Cycle = cycle };
    private static CourseEntity NewCourse(string code, string name, string description, string schedule, string classroom, int credits, string nextClass, int progress, int teacherId) => new() { Code = code, Name = name, Description = description, Schedule = schedule, Classroom = classroom, Credits = credits, NextClass = nextClass, Progress = progress, TeacherId = teacherId };
    private static AssignmentEntity NewTask(int courseId, string title, string description, string dueAt, string type, int weight, string fileName) => new() { CourseId = courseId, Title = title, Description = description, DueAt = DateTimeOffset.Parse(dueAt), Type = type, Weight = weight, SuggestedFileName = fileName, RubricJson = JsonSerializer.Serialize(new[] { new RubricItem("Contenido y análisis", 40, 0, "Calidad y profundidad del desarrollo"), new RubricItem("Aplicación práctica", 35, 0, "Uso correcto de técnicas y herramientas"), new RubricItem("Presentación", 25, 0, "Claridad, formato y conclusiones") }) };
    private static MaterialEntity NewMaterial(int courseId, string title, string type, string date, string description) => new() { CourseId = courseId, Title = title, Type = type, PublishedAt = DateOnly.Parse(date), Description = description, Url = "#" };
    private static CalendarEventEntity NewEvent(int courseId, string title, string date, string time, string type, string description) => new() { CourseId = courseId, Title = title, Date = DateOnly.Parse(date), Time = TimeOnly.Parse(time), Type = type, Description = description };
    private static MessageEntity NewMessage(int recipientId, string sender, string subject, string content, string date, bool isRead, string type) => new() { RecipientId = recipientId, Sender = sender, Subject = subject, Content = content, SentAt = DateTimeOffset.Parse($"{date}T12:00:00-05:00"), IsRead = isRead, Type = type };
}
