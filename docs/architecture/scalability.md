# Escalabilidad y balanceo

## Estado de la entrega

No hay balanceador ni réplicas. Frontend, Gateway, Identity, Project y Notification son procesos únicos en el host local. PostgreSQL y RabbitMQ son contenedores únicos; Redis está levantado, pero no participa en el flujo.

## Topología futura conceptual, no implementada

~~~mermaid
flowchart LR
  browser[Frontend] --> ingress[Balanceador / ingress futuro]
  ingress --> gw1[Gateway instancia 1]
  ingress --> gw2[Gateway instancia 2]
  gw1 --> identity[Identity instances]
  gw1 --> project1[Project Service instancia 1]
  gw1 --> project2[Project Service instancia 2]
  gw1 --> notification[Notification Service instances]
  project1 --> pg[(PostgreSQL con backup/failover)]
  project2 --> pg
  project1 --> rabbit{{RabbitMQ redundante}}
  project2 --> rabbit
  rabbit --> notification
  notification --> handler[Handler serverless; no configurado en cloud]
~~~

El diagrama sirve para discutir la evolución. Ningún balanceador, réplica o recurso de este diagrama existe en la entrega.

## Qué podría replicarse

- Gateway e Identity no dependen de sesiones HTTP en memoria; podrían ejecutarse en varias réplicas si la configuración permanece externa.
- Project Service puede compartir base de datos y broker entre instancias; OCC evita que dos actualizaciones de la misma tarea con la misma versión sobrescriban el estado.
- Notification Service podría escalar consumidores sobre una cola durable; habría que medir prefetch, orden y concurrencia. El upsert por eventId protege persistencia duplicada.
- El frontend estático puede distribuirse por CDN en una evolución futura, fuera del alcance actual.

## Límites y cuellos de botella

- PostgreSQL único y RabbitMQ único son puntos de fallo.
- Gateway usa URLs configuradas por servicio; el despliegue de múltiples instancias requeriría un destino que balancee.
- GET /api/projects trae lista y tareas sin paginación.
- Redis no recibe tráfico; no se añade a la ruta por defecto.

## Conclusión

La evidencia de escalabilidad es el análisis de qué procesos son stateless y cómo se repartirían, no un balanceador funcionando. La entrega no requiere infraestructura cloud ni Kubernetes.
