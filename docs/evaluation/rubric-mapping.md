# Mapeo final de la rúbrica

Los estados tienen un significado único: **Implementado** describe comportamiento ejecutable; **Analizado/documentado** describe evidencia o decisión sin implementación de la capacidad; **Fuera del alcance** identifica trabajo que la entrega local no realiza.

| Requisito | Estado | Evidencia y límite preciso |
|---|---|---|
| Tres aplicaciones | Implementado | Identity, Project y Notification son tres procesos NestJS independientes. |
| Frontend | Implementado | React/Vite en `apps/frontend`; sus solicitudes pasan por `/api` del Gateway. |
| Capas de datos en Docker | Implementado | Compose levanta PostgreSQL, Redis y RabbitMQ; el mismo Compose levanta Lambda RIE. |
| API Gateway REST | Implementado | NestJS Gateway expone `/api` y reenvía a Identity, Project y Notification. |
| Endpoints REST funcionales | Implementado | Controladores y pruebas de servicios corresponden a los contratos en `docs/api/*.yaml`. |
| Contratos OpenAPI válidos | Implementado | Cuatro documentos OpenAPI 3.1; `npm run validate:openapi` valida sintaxis, referencias y rutas contra el inventario esperado. |
| Schemas, respuestas y ejemplos OpenAPI | Implementado | DTOs, entidades y respuestas se reflejan en schemas; no se declaran rutas que no existan en los controladores. |
| Importación a SwaggerHub | Analizado/documentado | `docs/api/swaggerhub.md` contiene pasos manuales. No se conectó cuenta ni se publicó definición. |
| Publicación remota en SwaggerHub | Fuera del alcance | No se conectó cuenta ni se publicó o compartió ningún YAML. |
| Lambda serverless mediante RIE | Implementado | Notification Service invoca el handler en Lambda RIE local; el handler valida el evento y devuelve un borrador que se persiste. |
| RabbitMQ y `ProjectRiskDetected` | Implementado | Project Service publica evento v1; Notification Service consume la cola durable. |
| Retry, DLQ e idempotencia | Implementado | Tres reintentos con TTL de cinco segundos, DLQ y persistencia única por `eventId`. |
| PostgreSQL y propiedad lógica de datos | Implementado | Instancia local; Project usa schema/role `projects`, Notification usa `notifications`. Identity no persiste usuarios. |
| Indexación | Implementado | Índices TypeORM para `tasks.project_id`, `projects.created_at`, `notifications.created_at` y unique de `event_id`. |
| Caché | Analizado/documentado | Redis corre en Compose, pero la aplicación no lo consulta. Cache-Aside e invalidación son propuesta pendiente de medición. |
| Concurrencia optimista | Implementado | `expectedVersion` y `UPDATE` condicional; una versión obsoleta devuelve HTTP 409. |
| C4 Context, Container y Component | Analizado/documentado | Diagramas Mermaid alineados al código y guía para recrear el modelo manualmente en IcePanel. |
| Modelo remoto en IcePanel | Fuera del alcance | No hay workspace externo creado o modificado. |
| Despliegue local e infraestructura | Implementado | `compose.yaml` levanta dependencias; frontend, Gateway y tres servicios corren como procesos Node locales. |
| Balanceo | Analizado/documentado | No hay balanceador. `docs/architecture/scalability.md` describe la evolución horizontal como concepto. |
| Redundancia | Analizado/documentado | No hay réplicas ni failover; `docs/architecture/availability.md` identifica puntos únicos de fallo y recuperación local. |
| Disponibilidad | Analizado/documentado | Se documentan límites de una máquina, recuperación, colas y DLQ; no se ofrece SLA ni HA. |
| Latencia y performance | Implementado | `npm run perf:baseline` mide GET/POST, p50/p95/p99 y throughput con concurrencia 1; el resultado no prueba capacidad de producción. |
| Escalabilidad | Analizado/documentado | Se describen procesos replicables y cuellos de botella futuros; no se ejecutan réplicas. |
| Costo | Analizado/documentado | Cargos cloud de la entrega: $0 al no crear recursos; electricidad/equipo local no están cuantificados. |
| CI | Implementado | GitHub Actions ejecuta instalación, lint, tests, build y validación de Compose. |
| CD | Fuera del alcance | No hay job de despliegue ni destino público. |
| Monitoreo local | Implementado | Health checks, logs JSON, `x-request-id`, `correlationId` y logs del handler RIE. No hay dashboards ni alertas. |
| Seguridad de demo local | Implementado | Validación DTO, CORS local, `.env` ignorado y credenciales de desarrollo. Login no es autenticación de producción; Vite/Compose pueden ser alcanzables en la LAN según firewall. |
| Mantenibilidad y complejidad | Analizado/documentado | Límites por servicio, ADR y pruebas; Redis no se incorpora al flujo sin datos que justifiquen la complejidad. |
| Proveedores cloud | Fuera del alcance | No se crean recursos, despliegues, cuentas ni integraciones cloud. La topología futura no forma parte de la evidencia implementada. |

## Evidencia ejecutable

```powershell
npm ci
npm run lint
npm test
npm run build
npm run perf:baseline
docker compose config
docker compose up -d
docker compose ps
Invoke-RestMethod http://localhost:8080/api/health
```

La demo de la entrega está en [demo-script.md](demo-script.md). La defensa de decisiones está en [architecture-defense.md](architecture-defense.md).
