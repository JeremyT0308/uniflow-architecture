# Guion de demo local — 5 a 10 minutos

La demostración usa el entorno local existente. No publica servicios ni requiere cuentas externas.

## Preparación

Tener Node.js 22+, npm y Docker Desktop disponibles. Si hace falta, ejecutar `npm ci` antes de la demo. No iniciar los procesos Node hasta que Docker esté arriba en el paso 1.

## Demo

### 1. Levantar Docker — 30 s

```powershell
docker compose up -d
docker compose ps
```

Mostrar PostgreSQL, Redis, RabbitMQ y `notification-lambda` en ejecución. Redis está levantado, pero no recibe tráfico de la aplicación.

### 2. Abrir la UI — 60 s

Iniciar estos comandos en terminales separadas desde la raíz y esperar sus mensajes de arranque:

```powershell
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
```

Luego abrir la UI:

```powershell
Start-Process 'http://localhost:5173/'
```

La UI usa solo el prefijo `/api` del Gateway. Preparar valores reproducibles para el proyecto:

```powershell
$demoName = 'UniFlow-demo-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
$dueDate = (Get-Date).Date.AddDays(2).ToString('yyyy-MM-dd')
Write-Host "Nombre: $demoName | Fecha de entrega: $dueDate"
```

### 3. Crear proyecto — 45 s

En **Mis proyectos → Crear proyecto**, copiar el nombre y fecha que imprimió la terminal, completar una descripción corta y guardar.

### 4. Crear tarea — 45 s

Abrir el proyecto y agregar una tarea pendiente, por ejemplo `Preparar la defensa`. Una tarea pendiente de una tarea total satisface la regla de riesgo: fecha dentro de tres días y al menos 50% pendiente.

### 5. Mostrar persistencia — 45 s

Volver a leer el proyecto desde el Gateway y consultar las filas en PostgreSQL:

```powershell
$project = Invoke-RestMethod 'http://localhost:8080/api/projects' | Where-Object name -eq $demoName | Select-Object -First 1
$project | ConvertTo-Json -Depth 6
docker compose exec -T postgres psql -U uniflow -d uniflow -c "SELECT p.name, p.due_date, t.title, t.completed, t.version FROM projects.projects p JOIN projects.tasks t ON t.project_id = p.id WHERE p.name = '$demoName';"
```

### 6. Provocar `ProjectRiskDetected` — 20 s

La creación de la tarea ya ejecutó la detección. Mostrar que el proyecto vence pronto y tiene tareas pendientes; Project Service publicó el evento después de persistir.

### 7. Mostrar RabbitMQ — 45 s

```powershell
Start-Process 'http://localhost:15672'
```

Entrar con los datos configurados en el `.env` local (los valores por defecto están en `.env.example`) y mostrar el exchange `uniflow.events` y las colas `project-risk-notifications`, `project-risk-notifications.retry` y `project-risk-notifications.dlq`. Como el consumer procesa enseguida, la cola principal puede estar vacía.

### 8. Mostrar Notification Service — 30 s

En la terminal donde corre `npm run dev:notifications`, ubicar el log `Processed risk event` y su `eventId`/`correlationId`.

### 9. Mostrar Lambda RIE — 30 s

```powershell
docker compose logs --since=5m notification-lambda
```

Mostrar el log JSON `notification_draft_generated` para el mismo evento. La invocación es local contra RIE.

### 10. Mostrar la notificación en UI — 30 s

Volver al detalle del proyecto. La banda de riesgo debe aparecer después de la respuesta asíncrona; si la UI estaba abierta antes de procesarse el evento, recargar el detalle.

### 11. Demostrar OCC `409` — 60 s

Usar la tarea recién creada. El primer PATCH completa la tarea con la versión actual; repetirlo con esa versión vieja debe devolver 409.

```powershell
$task = $project.tasks | Select-Object -First 1
$taskUrl = "http://localhost:8080/api/projects/$($project.id)/tasks/$($task.id)"
$body = @{ expectedVersion = [int]$task.version; completed = $true } | ConvertTo-Json -Compress
Invoke-RestMethod -Method Patch -Uri $taskUrl -ContentType 'application/json' -Body $body | Select-Object id, completed, version
try {
  Invoke-RestMethod -Method Patch -Uri $taskUrl -ContentType 'application/json' -Body $body
  throw 'La solicitud obsoleta debía devolver HTTP 409.'
} catch {
  if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 409) {
    Write-Host 'Versión obsoleta: HTTP 409, esperado.'
  } else {
    throw
  }
}
```

### 12. Mostrar health y observabilidad — 45 s

```powershell
Invoke-RestMethod 'http://localhost:8080/api/health' | ConvertTo-Json -Depth 4
$response = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:8080/api/projects' -Headers @{'x-request-id'='demo-defensa-001'}
$response.Headers['x-request-id']
```

Mostrar en las terminales Node los logs estructurados correlacionados por `x-request-id` y en RabbitMQ/Lambda los logs por evento.

### 13. Mostrar C4 y OpenAPI — 60 s

```powershell
npm run validate:openapi
```

En el editor mostrar `docs/architecture/c4-context.md`, `c4-container.md`, `c4-component-project.md` y los cuatro YAML de `docs/api/`. El modelo de IcePanel y la importación a SwaggerHub son preparaciones documentales manuales, no publicaciones externas.
