namespace Sira.Api.Contracts;

public sealed record LoginRequest(string Identifier, string Password, string? Role);
public sealed record UserResponse(int Id, string InstitutionalCode, string FullName, string Email, string Role, string? Career, string? Cycle);
public sealed record AuthResponse(string AccessToken, DateTimeOffset ExpiresAt, UserResponse User);
public sealed record CourseResponse(int Id, string Code, string Name, string Teacher, string Schedule, int Progress, string Color, int PendingTasks, string Description, string Classroom, int Credits, int Materials, string NextClass);
public sealed record TaskResponse(int Id, int CourseId, string CourseName, string Title, string Description, DateTimeOffset DueAt, string Status, decimal? Score, decimal MaxScore, string Type, int Weight, IReadOnlyList<RubricItem> Rubric, string SuggestedFileName);
public sealed record RubricItem(string Criterio, int Peso, decimal Puntaje, string Descripcion);
public sealed record CalendarEventResponse(int Id, string Title, DateOnly Date, string Time, string Type, string Course, string Description);
public sealed record MaterialResponse(int Id, int CursoId, string Titulo, string Tipo, string Fecha, string Url, string Descripcion);
public sealed record MessageResponse(int Id, string Remitente, string Asunto, string Contenido, string Fecha, bool Leido, string Tipo);
public sealed record SendMessageRequest(string Recipient, string Content, string? Subject);
public sealed record AiChatRequest(string Message, int? CourseId);
public sealed record AiChatResponse(string Answer, string? ResponseId, string Model, bool IsDemo = false);
public sealed record CreateTaskRequest(int CourseId, string Title, string Description, DateTimeOffset DueAt, decimal MaxScore);
public sealed record SubmitTaskRequest(string FileUrl);
