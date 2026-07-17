# SIRA — Frontend Angular

Interfaz Angular para el Sistema Inteligente de Refuerzo Académico. No contiene credenciales, claves de Supabase ni acceso directo a Gemini o Supabase: todas las operaciones pasan por la API .NET local.

## Requisitos y ejecución

```powershell
npm ci
npm start
```

Abre `http://localhost:4200`. La API debe estar disponible en `http://localhost:5090` antes de iniciar sesión.

## Acceso

No existen credenciales de demostración. El administrador inicial se crea desde la API y, en el primer ingreso de cada usuario, SIRA exige configurar un autenticador TOTP.

## Perfiles

- Administrador: usuarios, cursos, matrículas, umbrales e indicadores institucionales.
- Docente: notas, asistencia, análisis de riesgo, recomendaciones y tutorías.
- Estudiante: perfil académico, riesgo, alertas, recomendaciones, tutorías, entregas y planes semanales.
