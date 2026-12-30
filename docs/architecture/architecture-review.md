# Revisión arquitectónica — snapshot histórico de Fase 2

> Esta auditoría registra el estado anterior a Fase 3. Las propuestas cloud que aparecen en el snapshot son históricas y ya no son el plan vigente. La decisión actual es la entrega local, según [ADR-0014](../adr/0014-local-only-delivery.md).

**Alcance:** revisión de la rama `main` después de Fase 2, antes de los cambios de Fase 3.  
**Estado base:** arquitectura local ejecutable; sin despliegue público.

## Estado observado entonces

El navegador usa React/Vite y consume `VITE_API_BASE_URL=/api`. En desarrollo, Vite elimina `/api` y reenvía la petición al Gateway NestJS en `localhost:8080`. El Gateway sirve `/health`, `/auth/login`, `/projects`, `/projects/{id}`, rutas de tareas y `/notifications`; reenvía a tres servicios NestJS locales. Project Service es dueño de los esquemas `projects`; Notification Service es dueño de `notifications`. PostgreSQL, Redis, RabbitMQ y Lambda RIE se levantan con Compose.

El flujo de riesgo persiste primero proyecto/tarea, luego publica un evento JSON versionado con RabbitMQ publisher confirms. Notification Service consume con prefetch 1, aplica tres reintentos con TTL y una DLQ, invoca el handler Lambda mediante el endpoint RIE y persiste una notificación idempotente por `eventId`. CI ejecuta `npm ci`, lint, tests y build.

## Fortalezas

- El frontend tiene un cliente API central y el proxy de desarrollo lo dirige al Gateway, sin llamadas directas a los puertos internos.
- Los controladores, servicios, repositorios, entidades y DTOs están separados.
- La propiedad lógica de datos usa roles y esquemas separados en PostgreSQL.
- RabbitMQ usa exchange, routing key, cola de reintentos, DLQ, mensajes persistentes y confirmaciones.
- El contrato del evento tiene versión y tests; la persistencia de notificaciones es idempotente por `eventId`.
- El handler se ejecuta de verdad en el runtime local oficial de AWS Lambda.
- La validación de DTOs rechaza campos no permitidos. Los secretos locales están fuera de Git; `.env.example` contiene valores de desarrollo.
- La CI existente valida lint, tests y build.

## Hallazgos y riesgos

### API y contratos

- **Prefijo ambiguo:** el path público del navegador es `/api/...`, pero el Gateway NestJS sirve paths sin `/api`; Vite retira el prefijo. La OpenAPI del Gateway documenta esos paths sin prefijo. Definir `/api` como prefijo explícito del Gateway y alinear el proxy y el contrato.
- Los contratos OpenAPI cubren las rutas actuales, pero tienen respuestas de error incompletas, pocos ejemplos y no describen errores uniformes. No se encontró una ruta documentada de negocio que no exista en el controlador ni una ruta de negocio sin contrato; la ambigüedad está en el prefijo y en el alcance interno versus público.
- Los servicios internos escuchan en `127.0.0.1`. Esto limita el acceso local al host, pero no representa el binding que necesitaría una red de contenedores o un proveedor administrado.
- El contrato de Identity describe una sesión de demostración. El `sessionId` no se valida como autorización y los endpoints de proyectos/notificaciones no están protegidos. No usar esta autenticación en un entorno público.

### Persistencia y consistencia

- Las consultas actuales son: listado de proyectos ordenado por `created_at` con tareas, proyecto y tareas por identificador, y las últimas 50 notificaciones ordenadas por `created_at`.
- Hay claves primarias y un índice único de `notifications.event_id`; no hay índice explícito para `tasks.project_id` ni para los listados ordenados por fecha. La FK no crea por sí sola un índice en PostgreSQL. Justificar índices por esas consultas, evitando índices en `status` o `due_date` mientras no haya filtros por esas columnas.
- Proyecto y tarea se guardan antes de publicar el evento. Sin outbox transaccional, una caída de RabbitMQ después de la escritura puede dejar el cambio persistido sin evento. El publisher confirma la publicación, pero no hace atómica la escritura SQL y la publicación.
- No existe control optimista de concurrencia. Dos cambios simultáneos a una tarea pueden sobrescribirse con la política actual de última escritura.
- TypeORM `synchronize` se habilita por defecto en esta configuración local. Antes de producción debe deshabilitarse y sustituirse por migraciones revisadas.

### Operación, seguridad y disponibilidad

- No hay balanceador ni réplicas. Gateway, servicios, PostgreSQL, Redis, RabbitMQ y Lambda RIE son instancias únicas; el entorno local no ofrece alta disponibilidad.
- `/health` del Gateway verifica que los tres servicios contesten, pero los health checks de los servicios no comprueban PostgreSQL, RabbitMQ ni Lambda. Un estado `ok` no equivale a disponibilidad completa del flujo.
- El consumidor informa errores RabbitMQ y Lambda y reintenta mensajes de negocio. No hay reconexión supervisada después de perder la conexión de RabbitMQ ni política de recuperación del proceso Node; el reinicio manual/externo es necesario si el proceso termina.
- No hay `x-request-id`, propagación de correlación, access logs estructurados ni logs estructurados del handler. Los logs actuales identifican eventos por `eventId`, pero no enlazan una solicitud HTTP con su evento.
- CORS no está configurado. El flujo local funciona con el proxy same-origin de Vite. Un frontend público servido desde otro origen requerirá permitir solo ese origen; no conviene habilitar `*` para credenciales.
- Los valores por defecto de Compose son contraseñas de desarrollo conocidas y los puertos se publican en el host. Son aceptables solo para desarrollo local; el despliegue necesita secrets, red privada y reglas de acceso.

### Despliegue, costos y medición

- La plantilla SAM contiene una función con handler/runtime, pero no define permisos explícitos, Outputs, instrucciones de prueba ni el adaptador firmado que Notification Service necesitaría para invocar AWS Lambda. No configura una source mapping de RabbitMQ.
- `overview.md` combina contexto y contenedores; faltan archivos C4 separados, el diagrama de componentes del Project Service y la guía de importación a IcePanel.
- Cache-Aside está correctamente aplazado: no hay perfil de uso ni datos que justifiquen Redis. Aún falta medir `GET /projects` y `POST /projects` antes de hacer una afirmación de performance.
- No hay estimaciones verificables para un proveedor cloud ni definición de región, topología, persistencia administrada o broker. No se debe presentar un costo total como cero basándose solo en cuotas gratuitas de Lambda/API Gateway.
- CI existe, pero no valida contratos OpenAPI ni Compose. No hay CD configurado; mantener el despliegue inactivo hasta elegir proveedor, secrets, límite de gasto y rollback.

## Acciones recomendadas para Fase 3

1. Formalizar `/api` en el Gateway y mantener Vite como proxy, no como dueño del prefijo público.
2. Validar los cuatro contratos OpenAPI contra controladores; completar schemas, ejemplos, tags y respuestas de error. Preparar instrucciones SwaggerHub sin credenciales.
3. Separar C4 Context, Container y Component, documentar despliegue/secuencia e incluir guía IcePanel.
4. Añadir solo índices respaldados por consultas observadas y documentar EXPLAIN.
5. Añadir versionado optimista a tareas y probar el conflicto concurrente con respuesta HTTP 409.
6. Mantener Redis sin uso; medir un baseline reproducible y aplazar caché si no hay evidencia.
7. Documentar disponibilidad actual, escalamiento horizontal, límites de redundancia y escenarios de costo sin prometer cuotas permanentes.
8. Completar preparación SAM e invocación cloud mediante IAM mínimo, sin ejecutar despliegue.
9. Añadir correlación HTTP, logs estructurados y guía de CI/CD sin activar despliegues.
10. Revisar CORS, secretos, bindings, configuración TypeORM y límites demo/producción.

## Decisiones que siguen abiertas

- Proveedor, región, hosting del broker y base de datos, dominio y TLS.
- Invocación AWS autenticada y dónde correrá Notification Service con permisos limitados.
- Estrategia de migrations y backups fuera del entorno académico local.
- Umbrales de latencia/disponibilidad y presupuesto real después de validar una carga representativa.
- Si `GET /projects` amerita cache tras comparar latencia, invalidación y tasa de aciertos.
