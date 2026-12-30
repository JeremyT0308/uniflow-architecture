# C4 — Contexto

```mermaid
C4Context
  title UniFlow — contexto del sistema
  Person(student, "Student", "Estudiante que organiza proyectos y tareas académicas")
  System(uniflow, "UniFlow", "Gestiona proyectos, tareas y notificaciones de riesgo")
  Rel(student, uniflow, "Usa desde un navegador", "HTTPS en despliegue; HTTP local en desarrollo")
```

El diagrama de contexto mantiene el límite de UniFlow como un solo sistema. Los servicios, datos y tecnologías aparecen en [C4 Container](c4-container.md).

El login actual crea una sesión de demostración: no hay identidad persistida ni autenticación de producción.
