# ADR-0007: despliegue local; propuesta híbrida retirada

- **Estado:** Superseded por ADR-0014
- **Fecha:** 2026-12-30

## Nota de vigencia

Este ADR conserva la propuesta inicial que consideraba ejecución híbrida y proveedores externos. Esa dirección fue retirada. La decisión vigente es la arquitectura académica local descrita en [ADR-0014](0014-local-only-delivery.md).

## Registro histórico

La ejecución local usa Docker Compose para PostgreSQL, Redis, RabbitMQ y Lambda RIE. Vite y servicios NestJS se ejecutan como procesos Node en el host.

La propuesta anterior mencionó hosting cloud y despliegue híbrido; no se implementó, no se configura y no se utilizará en la entrega actual.
