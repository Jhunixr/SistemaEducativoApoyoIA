# SIRA — Sistema Inteligente de Refuerzo Académico

Frontend Angular 21 basado en el prototipo UTP+Class. Incluye dashboard, cursos, tareas, calendario, biblioteca, mensajería y el asistente académico SIRA-IA.

## Ejecutar el frontend

Requisitos: Node.js 22 y npm.

```bash
git switch FROND
npm ci
npm start
```

Abre `http://localhost:4200`.

Credenciales de demostración:

- Código: `U22345678`
- Contraseña: `123456`
- Rol: `Estudiante`

La aplicación intenta conectarse a `http://localhost:5090/api`. Si la API todavía no está encendida, usa los datos locales del prototipo para que todas las pantallas sigan disponibles.

## Trabajar con las dos ramas a la vez

Después de descargar las ramas remotas, puedes mantener frontend y backend en carpetas distintas:

```bash
git switch FROND
git worktree add ../sira-backend BACK
```

La configuración de Supabase y Gemini está documentada en `backend/README.md` dentro de la rama `BACK`. Las claves privadas nunca deben colocarse en Angular ni subirse a GitHub.
