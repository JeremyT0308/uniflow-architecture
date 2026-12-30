# UniFlow — arquitectura implementada

UniFlow es una solución académica que se demuestra localmente. El frontend usa un API Gateway/BFF NestJS como única entrada; los servicios de negocio se comunican REST o, para detección de riesgo, mediante RabbitMQ.

## Diagramas

- [C4 Context](c4-context.md)
- [C4 Container](c4-container.md)
- [C4 Component — Project Service](c4-component-project.md)
- [Despliegue local](deployment.md)
- [Secuencia ProjectRiskDetected](project-risk-sequence.md)
- [Guía de modelado en IcePanel](icepanel-import-guide.md)

## Estilos y patrones

- API Gateway/BFF NestJS: path externo /api y routing a Identity, Project y Notification.
- Arquitectura por capas: Controller → Service → Repository → Entity/TypeORM en Project y Notification.
- Propiedad lógica de datos: PostgreSQL local con schemas/roles separados.
- Event-driven Producer/Consumer: Project publica ProjectRiskDetected v1; Notification consume con retry/DLQ.
- Serverless local: Notification Service invoca el handler ejecutado por AWS Lambda Runtime Interface Emulator en Docker. No hay Lambda desplegada en AWS.
- Optimistic Concurrency Control: la tarea requiere expectedVersion; conflicto devuelve HTTP 409.
- Cache-Aside: Redis está en Compose, sin conexión desde la aplicación. Su uso sigue aplazado hasta tener evidencia suficiente.

## Topología real

React/Vite, Gateway, Identity, Project y Notification corren como procesos Node en el host. PostgreSQL, Redis, RabbitMQ y Lambda RIE corren en Docker Compose. No hay balanceador, alta disponibilidad ni infraestructura pública.

## Fuera de alcance

No se conectan cuentas cloud ni se despliegan recursos cloud. La arquitectura productiva solo aparece como análisis conceptual, marcada como futura y no implementada.

## Documentación complementaria

- [Revisión arquitectónica histórica](architecture-review.md)
- [Índices](indexing.md), [concurrencia](concurrency.md), [caché](cache.md), [performance](performance.md)
- [Escalabilidad](scalability.md), [disponibilidad](availability.md), [costo local](cost.md)
- [Integración RabbitMQ/Lambda RIE](lambda-integration.md), [observabilidad](observability.md), [seguridad mínima](security.md)
