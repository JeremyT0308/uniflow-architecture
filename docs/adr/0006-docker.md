# ADR-0006: Docker para infraestructura local

- **Estado:** Accepted
- **Fecha:** 2026-12-30

## Contexto

El equipo necesita un entorno local repetible y las capas de datos deben ejecutarse en Docker.

## Decisión

Gestionar PostgreSQL, Redis y RabbitMQ con Docker Compose y volúmenes nombrados. Los servicios Node se ejecutan en el host durante desarrollo para acelerar el ciclo de edición.

## Consecuencias

Un comando levanta las dependencias y health checks detectan su estado. Se requiere Docker Desktop y espacio local; las credenciales de `.env.example` son marcadores de desarrollo, no secretos de despliegue.
