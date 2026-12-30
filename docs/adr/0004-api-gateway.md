# ADR-0004: Gateway como entrada única del frontend

- **Estado:** Accepted para desarrollo local
- **Fecha:** 2026-12-30

## Contexto

El frontend necesita consumir Identity, Projects y Notifications sin acoplarse a sus hosts. También se necesita un punto REST central documentable.

## Decisión

Implementar API Gateway/BFF NestJS en `localhost:8080` con prefijo público `/api`: `/api/health`, `/api/auth/login`, `/api/projects`, `/api/projects/{id}`, tareas y `/api/notifications`. Vite hace proxy conservando `/api`; el Gateway elimina el prefijo al enrutar a paths internos de Identity, Project y Notification. El navegador no apunta a servicios internos.

## Alternativas consideradas

- Frontend hablando con tres puertos: rechazado porque filtra topología y replica configuración.
- Nginx o Traefik: útiles para routing de infraestructura, pero no agregan valor suficiente para este gateway académico.
- AWS API Gateway: sigue siendo candidato para cloud, pero no es necesario para correr la demo local sin costo.

## Consecuencias

El Gateway centraliza routing, CORS allowlist, headers de seguridad y requestId HTTP. Introduce un proceso que debe estar levantado. OpenAPI documenta el path externo. CORS se limita a orígenes configurados; el login demo no autoriza requests. Migrar requiere una URL/ingress real, auth, TLS, cuotas y health/readiness de dependencias.
