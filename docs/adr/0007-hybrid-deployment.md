# ADR-0007: despliegue local y propuesta híbrida

- **Estado:** Proposed para cloud; local accepted
- **Fecha:** 2026-12-30

## Contexto

La demo debe funcionar sin infraestructura cloud paga y el proyecto necesita documentar una salida futura a internet.

## Decisión

El modo ejecutable local usa Docker Compose para PostgreSQL, Redis, RabbitMQ y el runtime de Lambda. Vite y los servicios NestJS se ejecutan como procesos Node locales. Railway y AWS siguen como opciones por validar; esta fase no configura despliegue público ni CI/CD de deploy.

## Alternativas consideradas

- Todo dentro de Docker: reproducible, pero ralentiza el ciclo de edición de Node y no es necesario para la demo.
- AWS completo: agrega credenciales, red y costos que no hacen falta para el flujo local.
- Railway para todos los componentes: requiere validar compatibilidad y costo de broker/DB.

## Consecuencias

La infraestructura local es de una sola máquina. El RIE demuestra el handler, pero no replica IAM ni observabilidad cloud. Antes de publicación se deben validar costo, red, protección de datos y redundancia.
