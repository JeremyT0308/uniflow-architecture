# ADR-0004: Gateway como entrada única del frontend

- **Estado:** Accepted para desarrollo local
- **Fecha:** 2026-12-30

## Contexto

El frontend necesita consumir Identity, Projects y Notifications sin acoplarse a sus hosts. También se necesita un punto REST central documentable.

## Decisión

Implementar un gateway NestJS en `localhost:8080`. Expone `/health`, `/auth/login`, rutas `/projects` y `/notifications`; reenvía cada ruta al servicio dueño. Vite envía `/api/*` al Gateway y elimina el prefijo antes de reenviar. El navegador no apunta a servicios internos.

## Alternativas consideradas

- Frontend hablando con tres puertos: rechazado porque filtra topología y replica configuración.
- Nginx o Traefik: útiles para routing de infraestructura, pero no agregan valor suficiente para este gateway académico.
- AWS API Gateway: sigue siendo candidato para cloud, pero no es necesario para correr la demo local sin costo.

## Consecuencias

El Gateway centraliza routing y una comprobación agregada de salud. Introduce un proceso que debe estar levantado. Los contratos documentan la interfaz externa. Migrar a AWS requiere decidir despliegue y políticas de auth/CORS/quotas.
