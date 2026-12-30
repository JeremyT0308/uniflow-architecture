# C4 — Componentes de Project Service

```mermaid
C4Component
  title Project Service — componentes implementados
  Container_Boundary(projectService, "Project Service — NestJS") {
    Component(projectController, "ProjectController", "NestJS Controller", "Valida y publica rutas de proyectos y tareas")
    Component(projectsService, "ProjectsService", "NestJS Provider", "Coordina persistencia y detección de riesgo")
    Component(riskDetector, "RiskDetectionService (RiskDetector)", "NestJS Provider", "Aplica ventana de fecha y porcentaje de tareas pendientes")
    Component(projectRepository, "ProjectRepository", "NestJS Provider + TypeORM", "Propiedad de proyectos")
    Component(taskRepository, "TaskRepository", "NestJS Provider + TypeORM", "Propiedad de tareas y UPDATE condicional por versión")
    Component(eventPublisher, "RabbitMqPublisher", "NestJS Provider", "Publica JSON persistente con confirmación")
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

Los componentes corresponden a las clases fuente `ProjectController`, `ProjectsService`, `RiskDetectionService`, `ProjectRepository`, `TaskRepository` y `RabbitMqPublisher`. `RiskDetectionService` implementa la función de detector de riesgo; no existe una clase separada llamada `RiskDetector`.
