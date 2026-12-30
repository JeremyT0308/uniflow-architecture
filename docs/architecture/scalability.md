# Escalabilidad y balanceo

## Estado actual

No hay balanceador ni réplicas. Cada API es un proceso único en el host local. PostgreSQL, RabbitMQ y Redis también son nodos únicos; el despliegue actual no es HA.

## Topología objetivo, no desplegada

```mermaid
flowchart LR
  browser[Frontend] --> lb[Load balancer / ingress]
  lb --> gateway1[Gateway instance 1]
  lb --> gateway2[Gateway instance 2]
  gateway1 --> identity[Identity instances]
  gateway1 --> project1[Project Service instance 1]
  gateway1 --> project2[Project Service instance 2]
  gateway1 --> notification[Notification Service instances]
  project1 --> pg[(PostgreSQL primary + backups)]
  project2 --> pg
  project1 --> rabbit{{RabbitMQ cluster or managed broker}}
  project2 --> rabbit
  rabbit --> notification
  notification --> lambda[Lambda]
```

Este dibujo expresa una dirección de crecimiento; ningún balanceador, clúster o servicio indicado está desplegado.

## Qué se puede replicar

- Gateway, Identity, Project y Notification no mantienen sesiones HTTP en memoria. El login es demo y devuelve un UUID que no se valida. Los procesos pueden ser stateless si se mantiene configuración externa y el mismo contrato.
- Varias instancias del Gateway pueden repartirse detrás de un ingress/load balancer. El proveedor debe configurar health checks, TLS y límite de requests.
- Varias instancias de Project pueden leer la misma base y publicar al mismo broker. El control optimista de tarea evita sobrescritura en el punto de escritura.
- Varias instancias de Notification pueden competir por la cola durable. El `eventId` único conserva idempotencia en PostgreSQL; configurar prefetch/concurrencia requiere revisar carga y orden esperado.
- Lambda administra su escalamiento, sujeto a concurrencia, cuotas y presupuesto de la cuenta.

## Qué requiere cambios antes de escalar

- Los servicios escuchan en `127.0.0.1`; una topología de contenedores necesita binding de red interna y rutas privadas.
- `GatewayProxyService` recibe una URL por servicio. El siguiente paso sería resolver esa URL a un servicio/ingress que balancee instancias.
- Una PostgreSQL única sigue siendo punto de fallo y cuello de botella. Antes de read replicas se necesitan migraciones, backups probados, capacidad y política de escrituras.
- Un RabbitMQ único concentra el estado de mensajes. Réplica/cluster, almacenamiento durable y recuperación deben configurarse junto al proveedor; no duplicar consumidores independientes con colas distintas.
- Redis no forma parte del flujo. No escalar ni pagar Redis hasta justificar cache.

## Siguiente paso productivo

Medir la carga del baseline, elegir proveedor y revisar sus límites/costo. Luego ejecutar dos instancias de Project Service detrás del mismo destino, validar health checks y concurrencia de tareas, y añadir backups/restore de PostgreSQL. No se recomienda Kubernetes para el tamaño actual.
