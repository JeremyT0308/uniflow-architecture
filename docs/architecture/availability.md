# Disponibilidad y recuperación

## Disponibilidad actual

La arquitectura local es de una instancia por componente. No se promete SLA ni alta disponibilidad. Docker Compose usa volúmenes para PostgreSQL, Redis y RabbitMQ, pero un volumen local no es un backup ni una réplica.

| Fallo | Efecto actual | Recuperación disponible |
|---|---|---|
| Gateway | El navegador no puede llegar al backend; 502/connection error. | Reiniciar el proceso Node. No hay instancia de respaldo. |
| Identity Service | El login demo falla; proyectos y notificaciones podrían continuar si el usuario ya está en UI. Health agregado queda `degraded`. | Reiniciar proceso. No hay usuarios persistidos. |
| Project Service | Operaciones de proyecto/tarea fallan y el Gateway responde 502. | Reiniciar proceso; datos ya confirmados siguen en PostgreSQL. |
| Notification Service | Gateway no puede listar notificaciones. RabbitMQ conserva mensajes en la cola durable mientras haya broker/volumen y espacio. | Reiniciar consumer para retomar mensajes. No hay autoscaling local. |
| RabbitMQ | No se confirman publicaciones nuevas. El publisher espera confirm y la operación puede responder 500 luego de guardar SQL; sin outbox, ese evento puede perderse. El consumer no procesa pendientes hasta que el broker vuelva. | Reiniciar broker con su volumen y revisar DLQ/republicación. El publisher tiene retry limitado solo al conectar en startup; no hay reconexión supervisada en runtime. |
| Lambda local/AWS | Notification Service recibe fallo del runtime/SDK; el consumer programa hasta tres reintentos separados por 5 s. | Si siguen fallando, mensaje va a la DLQ; requiere inspección y redrive manual. |
| PostgreSQL | Proyectos no pueden escribirse/leerse. Notification no puede persistir y el mensaje se reintenta; al agotar intentos llega a DLQ. | Reiniciar instancia y revisar volumen. No hay replica ni backup automatizado. |
| Redis | No cambia el comportamiento: Redis no está conectado. | No hace falta para el flujo actual. |

Los `/health` actuales reportan disponibilidad de proceso. El endpoint del Gateway comprueba si los tres servicios contestan, no que todas sus dependencias de datos/broker estén listas; `status: ok` no garantiza todo el flujo.

## Reintentos, DLQ y duplicados

- Mensajes JSON inválidos se envían a `project-risk-notifications.dlq`.
- Fallo transitorio de Lambda o persistencia: retry queue durable, TTL 5 s, máximo 3 reintentos; agotados, DLQ.
- La cola principal es durable y los mensajes del producer son persistentes. El manejo de duplicados hace upsert por `eventId` único.
- El usuario/proceso debe revisar y redrivear DLQ; no hay UI de administración de DLQ ni alerta automática.
- Un fallo al publicar después de escribir el proyecto queda fuera de la protección retry de consumo. Para producción el siguiente endurecimiento es transactional outbox + relay/reconciliación.

## Disponibilidad objetivo

No se asigna porcentaje/SLA sin proveedor y presupuesto. Para un demo público, la siguiente etapa sería: réplicas stateless detrás de ingress, health/readiness de dependencias, PostgreSQL administrado con backups/restore probado, broker redundante o administrado, alertas de DLQ y una política de gasto. Esa topología no existe en este repositorio aún.
