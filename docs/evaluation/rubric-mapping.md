# Mapeo de la rúbrica a evidencia del repositorio

La solución que se entrega corre en un equipo local. Los estados distinguen comportamiento implementado de análisis documental; no se presenta infraestructura futura como desplegada.

| Requisito | Evidencia concreta | Estado |
|---|---|---|
| Al menos tres aplicaciones | services/identity-service, services/project-service y services/notification-service | Implementado |
| Frontend | apps/frontend; React/Vite llama solo al Gateway | Implementado |
| Docker | compose.yaml levanta PostgreSQL, Redis, RabbitMQ y Lambda RIE; volúmenes y healthchecks | Implementado |
| API Gateway | services/api-gateway; NestJS BFF con prefijo /api y proxy a tres servicios | Implementado |
| REST | Controladores Gateway/servicios y contratos docs/api/*.yaml | Implementado |
| Swagger/OpenAPI | Cuatro contratos OpenAPI 3.1; scripts/validate-openapi.mjs valida esquemas e inventario de rutas | Listo para importar; no publicado en SwaggerHub |
| Serverless | services/notification-lambda/handler.js corre en el contenedor RIE; Notification Service invoca el endpoint local y registra logs | Implementado localmente |
| Message Queue | ProjectRiskDetected v1, exchange y cola en RabbitMQ; publisher y consumer del evento | Implementado localmente |
| Retry y DLQ | Notification Service configura reintentos, retry queue y DLQ; docs/architecture/availability.md | Implementado y documentado |
| Idempotencia | Notification persiste por eventId y evita notificaciones duplicadas | Implementado |
| Persistencia | PostgreSQL local, schemas/roles projects y notifications, entidades TypeORM y datos persistentes | Implementado |
| Indexación | Índice tasks.project_id, projects.created_at y notifications.created_at; docs/architecture/indexing.md | Implementado y justificado |
| Cache | Redis local en Compose; no recibe tráfico. docs/architecture/cache.md explica Cache-Aside e invalidación candidata | Aplazada por falta de evidencia de carga |
| Concurrencia | Task version, expectedVersion, UPDATE condicional y HTTP 409; test/projects.service.spec.ts | Implementado y probado |
| C4 Context/Container/Component | docs/architecture/c4-context.md, c4-container.md y c4-component-project.md | Documentado |
| IcePanel | docs/architecture/icepanel-import-guide.md refleja los elementos C4 locales | Guía lista; no hay modelo remoto |
| Infraestructura y despliegue | docs/architecture/deployment.md representa procesos Node y dependencias Docker Compose | Implementado y documentado |
| Balanceo | docs/architecture/scalability.md separa el despliegue local de una topología horizontal conceptual | Analizado; no implementado |
| Redundancia | docs/architecture/availability.md describe puntos únicos de fallo y recuperación | Analizado; no hay HA |
| Disponibilidad | docs/architecture/availability.md cubre caída de servicios, RabbitMQ, RIE, PostgreSQL y DLQ | Analizado |
| Latencia | docs/architecture/performance.md registra muestras reales de GET y POST | Medido localmente |
| Performance | scripts/benchmark-api.mjs produce p50/p95/p99 y throughput reproducibles | Implementado |
| Costo | docs/architecture/cost.md declara $0 en servicios cloud porque el sistema no crea recursos externos | Documentado |
| CI | .github/workflows/ci.yml corre npm ci, lint, test, build y validación de Compose | Implementado |
| CD | docs/deployment/cicd.md aclara que no hay despliegue cloud | Fuera del alcance |
| Monitoreo | /health, logs JSON, x-request-id, correlationId RabbitMQ y logs del handler RIE | Implementado localmente |
| Seguridad | CORS allowlist, DTO validation, .env ignorado y secretos de desarrollo documentados | Implementado para demo local |
| Mantenibilidad | módulos por servicio, paquetes compartidos, ADR y pruebas | Documentado y probado |
| Complejidad | Separación por responsabilidades y Gateway; Redis no se agrega al flujo sin evidencia y la operación se limita a procesos Node más Compose | Analizada y controlada para el alcance académico |

## Comandos de evidencia

Desde la raíz del repositorio:

~~~
npm ci
npm run lint
npm test
npm run build
docker compose config
docker compose up -d
docker compose ps
Invoke-RestMethod http://localhost:8080/api/health
~~~

Para observar el flujo, crear en la UI un proyecto con vencimiento dentro de tres días y una tarea pendiente; comprobar la notificación en la UI y los logs de notification-lambda. Para evidenciar OCC, actualizar una tarea con su versión actual y repetir la solicitud con una versión antigua; la segunda respuesta es 409.

## Límites de la evidencia

No hay URL pública, cuenta cloud, despliegue AWS, integración remota SwaggerHub ni modelo remoto IcePanel. La solución se demuestra localmente con OpenAPI importable y C4 en Mermaid.
