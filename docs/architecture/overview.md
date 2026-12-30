# UniFlow — arquitectura implementada

UniFlow es una aplicación académica donde el frontend usa un API Gateway/BFF NestJS como única entrada. Los servicios conservan la propiedad de sus datos y se comunican de forma síncrona por REST o asíncrona mediante RabbitMQ cuando se detecta riesgo.

## Diagramas

- [C4 Context](c4-context.md)
- [C4 Container](c4-container.md)
- [C4 Component — Project Service](c4-component-project.md)
- [Despliegue local](deployment.md)
- [Secuencia ProjectRiskDetected](project-risk-sequence.md)
- [Guía de modelado en IcePanel](icepanel-import-guide.md)

## Estilos y patrones

- **API Gateway / BFF:** Gateway centraliza el path público `/api` y enruta a Identity, Project y Notification. Vite hace proxy en desarrollo y conserva el prefijo.
- **Arquitectura en capas:** Controller → Service → Repository → Entity/TypeORM en Project y Notification.
- **Propiedad de datos por servicio:** una instancia PostgreSQL local, esquemas/roles separados; sin joins entre dominios.
- **Event-Driven Producer/Consumer:** Project publica `ProjectRiskDetected` v1 en `uniflow.events` y Notification consume `project-risk-notifications`, con retry y DLQ.
- **Serverless:** Notification invoca un handler AWS Lambda. En local se usa el Runtime Interface Emulator; para AWS se prepara invocación autenticada por SDK desde Notification Service.
- **Optimistic Concurrency Control:** una tarea se actualiza con `expectedVersion`; SQL cambia la fila solo si la versión coincide y, de otro modo, la API responde 409.
- **Cache-Aside:** Redis está levantado pero no conectado. `GET /api/projects` se medirá antes de decidir si necesita cache.

## Topología local

React/Vite, Gateway, Identity, Project y Notification corren como procesos Node en el host. PostgreSQL, Redis, RabbitMQ y Lambda RIE corren en Docker Compose. No hay balanceador, alta disponibilidad, despliegue cloud ni infraestructura de producción.

## Documentación complementaria

- [Revisión arquitectónica](architecture-review.md)
- [Índices](indexing.md)
- [Concurrencia](concurrency.md)
- [Caché](cache.md)
- [Performance](performance.md)
- [Escalabilidad](scalability.md)
- [Disponibilidad](availability.md)
- [Costo](cost.md)
- [Integración Lambda/RabbitMQ](lambda-integration.md)
- [Observabilidad](observability.md)
- [Seguridad mínima](security.md)
