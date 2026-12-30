# Disponibilidad y recuperación local

## Disponibilidad actual

La solución corre en una sola máquina: un proceso por servicio y un contenedor por dependencia. No ofrece SLA, réplica ni alta disponibilidad. Los volúmenes Docker conservan datos entre reinicios del contenedor, pero no son copias de seguridad.

| Fallo | Efecto en la entrega | Recuperación local |
|---|---|---|
| API Gateway | Frontend no puede alcanzar servicios; falla la solicitud. | Reiniciar el proceso del Gateway. |
| Identity Service | Falla el login de demo; otros endpoints pueden seguir respondiendo. | Reiniciar el proceso. No hay usuarios persistidos. |
| Project Service | Fallan lecturas/escrituras de proyectos y tareas. | Reiniciar el proceso; datos confirmados quedan en PostgreSQL. |
| Notification Service | No se listan notificaciones ni se consumen mensajes. RabbitMQ conserva los pendientes mientras el broker y volumen estén disponibles. | Reiniciar el consumer para continuar. |
| RabbitMQ | No se confirman publicaciones ni se procesan mensajes. | Reiniciar el contenedor y revisar la cola y DLQ. |
| Lambda RIE | Invocación local falla; consumer programa hasta tres reintentos con espera de cinco segundos y luego envía el mensaje a DLQ. | Reiniciar el contenedor RIE y redrivear los mensajes que correspondan. |
| PostgreSQL | Proyectos y notificaciones dejan de persistirse. | Reiniciar el contenedor con su volumen; no hay backup automatizado. |
| Redis | Sin efecto sobre el comportamiento: la aplicación no se conecta a Redis. | No se requiere para el flujo actual. |

Los endpoints /health comprueban proceso/servicio. El health agregado del Gateway comprueba respuesta HTTP de los tres servicios; no garantiza conexión completa a base, broker o RIE.

## Mensajería

- Exchange, cola y mensajes del publisher son durables/persistentes.
- El consumer reintenta fallos transitorios hasta tres veces, con TTL de cinco segundos, y luego envía a DLQ.
- Los mensajes inválidos van a DLQ.
- La persistencia por eventId evita crear dos notificaciones por la repetición del evento.
- No hay UI, alerta ni redrive automático de DLQ.
- Proyecto/tarea se guardan antes de publicar. Sin transactional outbox, si RabbitMQ falla después de guardar, el estado puede persistir sin evento.
- La conexión del consumer no cuenta con reconexión supervisada después de una caída de RabbitMQ en runtime; puede requerir reinicio del proceso.

## Disponibilidad futura, conceptual

Réplicas stateless detrás de un balanceador, readiness checks de dependencias, backup/restore probado, broker replicado, alarmas de DLQ y una política de recuperación son ideas de evolución. No están desplegadas ni son requisito del entorno local.
