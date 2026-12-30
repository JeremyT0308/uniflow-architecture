# ADR-0014: entrega académica 100% local

- **Estado:** Accepted
- **Fecha:** 2026-12-30

## Contexto

La meta es demostrar arquitectura y flujo de negocio para un curso. La entrega no necesita hosting público, no debe incurrir en cargos cloud y no debe conectarse a cuentas de proveedores.

## Decisión

La solución se ejecuta en el equipo local:

- Frontend, API Gateway, Identity, Project y Notification corren como procesos Node.
- Docker Compose levanta PostgreSQL, Redis, RabbitMQ y Lambda RIE.
- El browser llama solo a API Gateway NestJS en /api.
- RabbitMQ conserva ProjectRiskDetected v1, retry, DLQ e idempotencia.
- Notification Service invoca el handler dentro de RIE local.
- Redis permanece preparado y sin tráfico.
- GitHub Actions funciona como CI; CD cloud no se implementa.

## Consecuencias

El costo cloud de la entrega es $0 porque no se crean recursos cloud. Esto no calcula consumo local de electricidad, internet o equipo. La topología no promete URLs públicas, SLA, balanceo, réplicas ni failover.

Una arquitectura productiva se puede describir como futuro conceptual, claramente no implementado. Cualquier despliegue externo necesitaría nueva decisión, presupuesto y autorización; no forma parte del proyecto actual.
