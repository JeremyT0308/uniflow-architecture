# Defensa breve de arquitectura

Respuestas basadas en la implementación local y los ADR actuales. Las propuestas futuras se marcan como no implementadas.

| Pregunta | Respuesta para la defensa | Referencia |
|---|---|---|
| ¿Por qué microservicios? | Se separan identidad, proyectos/tareas y notificaciones en tres aplicaciones NestJS con responsabilidades distintas. La decisión facilita demostrar límites y mensajería; también añade costo de integración, por eso cada servicio se mantiene pequeño y local. | ADR-0001 |
| ¿Por qué API Gateway? | El frontend tiene una sola entrada REST en NestJS. El Gateway enruta `/api`, centraliza CORS y `x-request-id`, y evita que el navegador dependa de los puertos internos. | ADR-0004 |
| ¿Por qué RabbitMQ? | La regla de riesgo publica un evento versionado en un exchange durable; RabbitMQ desacopla al productor del consumer y permite retry y DLQ en el entorno Docker local. | ADR-0002 |
| ¿Por qué procesamiento asíncrono? | Project Service espera la confirmación de publicación del broker, pero no espera a que Notification Service genere y persista la alerta. El procesamiento posterior no se acopla a la respuesta del consumer. | ADR-0002, ADR-0009 |
| ¿Por qué Lambda? | El requisito serverless se demuestra con el handler real ejecutado por Lambda RIE local. Notification Service invoca el runtime request/response sin desplegar una función ni usar una cuenta cloud. | ADR-0003, ADR-0012 |
| ¿Por qué PostgreSQL? | Proyectos, tareas y notificaciones son datos relacionales. Una instancia PostgreSQL local permite persistencia y consultas SQL sin operar un servidor por servicio. | ADR-0005 |
| ¿Por qué separar schemas y roles? | Project posee `projects.projects` y `projects.tasks`; Notification posee `notifications.notifications`. Roles separados hacen visible la propiedad y limitan acceso accidental dentro de la instancia compartida. | ADR-0008 |
| ¿Por qué OCC? | `expectedVersion` permite que un `UPDATE ... WHERE version = expectedVersion` detecte cambios concurrentes sin lock explícito. Una versión antigua responde 409 y obliga al cliente a recargar. | ADR-0011 |
| ¿Por qué la caché no está activada? | El benchmark actual mide sin caché y Redis no recibe tráfico. No hay evidencia de repetición, latencia o volumen que justifique invalidación y datos potencialmente stale. | ADR-0010 |
| ¿Cómo escalaría el sistema? | Como concepto, podrían replicarse Gateway y servicios stateless detrás de un balanceador y aumentar consumers de RabbitMQ. Habría que medir límites de PostgreSQL y broker. Ninguna réplica ni balanceador existe hoy. | `docs/architecture/scalability.md` |
| ¿Dónde están los puntos únicos de fallo? | En el entorno actual: Gateway, cada proceso de servicio, la instancia PostgreSQL y RabbitMQ son únicos. RIE también es una sola instancia para generar borradores; Redis no es dependencia del flujo. | `docs/architecture/availability.md` |
| ¿Qué pasa si RabbitMQ falla? | Las lecturas siguen disponibles, pero una operación que publica riesgo puede fallar después de guardar el cambio de proyecto/tarea; sin outbox, el evento podría faltar. El consumer tampoco tiene reconexión supervisada después de una caída en runtime. | ADR-0002, `docs/architecture/availability.md` |
| ¿Qué pasa si Lambda RIE falla? | Notification Service reintenta hasta tres veces, con TTL de cinco segundos, y luego mueve el evento a DLQ. Un operador tendría que recuperar RIE y decidir el redrive; no hay redrive automático. | ADR-0012, `docs/architecture/availability.md` |
| ¿Cómo manejarían alta disponibilidad en producción? | Como trabajo futuro: redundancia de base y broker, réplicas, backups y restore probados, readiness de dependencias y alertas de DLQ. Nada de eso forma parte de la entrega local ni tiene SLA. | `docs/architecture/availability.md` |
| ¿Cómo medirían performance? | `npm run perf:baseline` hace tres calentamientos y mide diez GET y diez POST secuenciales contra el Gateway; reporta p50/p95/p99 y throughput. La muestra no estima capacidad de producción. | `docs/architecture/performance.md` |
| ¿Cuál es el costo? | El costo de servicios cloud de esta entrega es $0 porque no se crean recursos ni se conectan cuentas. Electricidad, Internet y el equipo local no se cuantifican. | ADR-0014, `docs/architecture/cost.md` |
| ¿Qué cambiarían para producción? | Antes de plantearlo habría que añadir migraciones explícitas, autenticación real, backups/restore, alta disponibilidad y monitoreo operativo; después evaluar escala, costo y un destino mediante una decisión separada. La entrega no implementa esos cambios. | ADR-0001, ADR-0005, ADR-0014 |

## Límites que conviene declarar

- El login devuelve una sesión `demo-only`; no autentica ni autoriza.
- Redis está levantado, pero no forma parte del camino de lectura/escritura.
- No hay balanceador, réplicas, CD, despliegue cloud ni workspace remoto de SwaggerHub/IcePanel.
- No existe transactional outbox; la escritura de negocio y la publicación del evento no son una sola transacción.
- Vite y los puertos Docker usan binds abiertos a interfaces del host; el uso de la demo es por `localhost`, pero el firewall determina si otros equipos de la LAN pueden alcanzarlos.
