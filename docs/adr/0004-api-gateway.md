# ADR-0004: Gateway como entrada única del frontend

- **Estado:** Accepted para desarrollo local
- **Fecha:** 2026-12-30

## Contexto

El frontend necesita consumir Identity, Projects y Notifications sin acoplarse a sus puertos. Se requiere un punto REST central y documentable.

## Decisión

Implementar API Gateway/BFF NestJS en localhost:8080 con prefijo externo /api. Vite hace proxy conservando ese prefijo; Gateway lo quita al enrutar a los paths internos. El navegador no apunta a los servicios internos.

## Alternativas consideradas

- Frontend hablando con tres puertos: rechazado porque filtra topología y replica configuración.
- Nginx/Traefik: no se necesitan para el tamaño de la demo local.
- Sustituir el gateway NestJS por un gateway externo: fuera del alcance; el requisito se demuestra con el gateway local implementado.

## Consecuencias

Gateway centraliza routing, CORS, headers y requestId. Es un proceso Node que debe estar levantado. OpenAPI documenta el path externo. El login es de demostración y no autoriza requests.
