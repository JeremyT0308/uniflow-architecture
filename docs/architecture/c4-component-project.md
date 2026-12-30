# C4 — Componentes de Project Service

```mermaid
C4Component
  title Project Service — componentes implementados
  Container_Boundary(projectService, "Project Service — NestJS") {
    Component(projectController, "ProjectController", "NestJS Controller", "Valida y publica rutas de proyectos y tareas")
    Component(projectsService, "ProjectService", "NestJS Provider", "Coordina persistencia y detección de riesgo")
    Component(riskDetector, "RiskDetector (RiskDetectionService)", "NestJS Provider", "Aplica ventana de fecha y porcentaje de tareas pendientes")
    Component(projectRepository, "ProjectRepository", "NestJS Provider + TypeORM", "Propiedad de proyectos")
    Component(taskRepository, "TaskRepository", "NestJS Provider + TypeORM", "Propiedad de tareas y UPDATE condicional por versión")
    Component(eventPublisher, "EventPublisher (RabbitMqPublisher)", "NestJS Provider", "Publica JSON persistente con confirmación")
    ContainerDb(projectDb, "PostgreSQL projects schema", "PostgreSQL", "projects.projects y projects.tasks")
    Container(rabbit, "RabbitMQ", "RabbitMQ", "uniflow.events")
  }

  Rel(projectController, projectsService, "Llama")
  Rel(projectsService, projectRepository, "Persiste proyectos")
  Rel(projectsService, taskRepository, "Persiste tareas y valida versión")
  Rel(projectsService, riskDetector, "Evalúa después de mutación")
  Rel(projectsService, eventPublisher, "Solicita publicación si hay riesgo")
  Rel(projectRepository, projectDb, "Lee/escribe projects.projects")
  Rel(taskRepository, projectDb, "Lee/escribe projects.tasks")
  Rel(eventPublisher, rabbit, "Publica ProjectRiskDetected v1")
```

`ProjectController`, `ProjectsService`, `RiskDetectionService`, `ProjectRepository` y `RabbitMqPublisher` corresponden a los componentes fuente. Se muestra `TaskRepository` porque el proyecto lo implementa y lo usa para consultas y control de concurrencia.
