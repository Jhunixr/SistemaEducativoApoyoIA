# SIRA-IA Backend

API REST en .NET 8 para el Sistema Inteligente de Refuerzo Académico. Incluye autenticación JWT, autorización por roles, cursos, tareas, entregas, calendario, gestión académica, auditoría e integración con la API de Google Gemini.

## Arquitectura local

- API: `http://localhost:5090`
- Swagger: `http://localhost:5090/swagger`
- Frontend Angular: `http://localhost:4200`
- Base de datos: PostgreSQL alojado en Supabase
- IA: Google Gemini Interactions API, siempre invocada desde el backend

## 1. Crear la base de datos en Supabase

1. Crea un proyecto gratuito en Supabase.
2. Abre **SQL Editor**.
3. Copia y ejecuta `supabase/schema.sql`.
4. En el panel del proyecto, pulsa **Connect** y copia la cadena **Session pooler** (puerto `5432`).
5. Conserva la contraseña solamente en tu equipo. No la subas a GitHub.

Las tablas tienen RLS habilitado sin políticas públicas. Angular no consulta Supabase directamente; todas las operaciones pasan por la API.

## 2. Configurar secretos locales

Desde `backend/Sira.Api`, ejecuta en PowerShell:

```powershell
dotnet user-secrets set "ConnectionStrings:SiraDatabase" "Host=HOST_POOLER;Port=5432;Database=postgres;Username=postgres.PROJECT_REF;Password=TU_PASSWORD;SSL Mode=Require;Trust Server Certificate=true"
dotnet user-secrets set "Jwt:Key" "UNA_CLAVE_ALEATORIA_DE_AL_MENOS_32_CARACTERES"
dotnet user-secrets set "Gemini:ApiKey" "TU_GEMINI_API_KEY"
dotnet user-secrets set "Gemini:Model" "gemini-3.5-flash"
```

La clave de Gemini es opcional para levantar el sistema: sin ella el endpoint de IA responde en modo demostración. La clave nunca debe colocarse en Angular.

## Obtener la clave de Gemini

1. Inicia sesión en [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Pulsa **Create API key** y elige o crea un proyecto de Google Cloud.
3. Copia la clave una sola vez y guárdala con `dotnet user-secrets` usando el comando anterior.
4. No la pegues en `appsettings.json`, Angular, GitHub ni mensajes públicos.

Si una clave se expone, elimínala en Google AI Studio y crea otra.

## 3. Ejecutar

```powershell
cd backend/Sira.Api
dotnet restore
dotnet run --launch-profile http
```

En el primer inicio, la API agrega datos de demostración si las tablas están vacías.

| Perfil | Código | Contraseña |
|---|---|---|
| Estudiante | `U22345678` | `123456` |
| Docente | `D10000001` | `123456` |
| Administrador | `A10000001` | `123456` |

## 4. Probar

```powershell
dotnet test ../Sira.sln
```

También puedes ejecutar las solicitudes de `Sira.Api.http` desde Visual Studio o VS Code.

## Variables de entorno equivalentes

Consulta `.env.example`. .NET traduce `__` a secciones de configuración, por ejemplo `Gemini__ApiKey` equivale a `Gemini:ApiKey`.

## Límites de SIRA-IA

- Solo recibe el contexto de cursos autorizado para el usuario autenticado.
- Rechaza asuntos fuera del ámbito educativo de SIRA.
- No expone información de otros estudiantes ni secretos internos.
- Promueve aprendizaje e integridad académica.
- Registra cada interacción en `sira_ai_interactions` para auditoría.
- Envía `store: false` a Gemini para no conservar la interacción en el proveedor.

Durante la demostración local, los adjuntos de tareas se guardan en `Sira.Api/wwwroot/uploads`. Para producción, este almacenamiento puede reemplazarse por Supabase Storage sin cambiar el contrato del frontend.

La implementación usa la Interactions API de Gemini con `system_instruction`, `input` y autenticación mediante el encabezado `x-goog-api-key`.

## Funciones PostgreSQL incluidas

Supabase admite funciones SQL y PL/pgSQL. El esquema crea dos funciones privadas que la API ejecuta mediante su conexión PostgreSQL:

- `sira_submit_assignment`: valida matrícula y registra o reemplaza una entrega de forma transaccional.
- `sira_management_summary`: calcula el resumen del panel administrativo sin trasladar agregaciones innecesarias a la API.

Su ejecución está revocada para `public`, `anon` y `authenticated`; Angular no puede invocarlas directamente.
