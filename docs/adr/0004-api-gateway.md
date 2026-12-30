# ADR-0004: exposición centralizada mediante API Gateway

- **Estado:** Proposed
- **Fecha:** 2026-12-30

## Contexto

La solución debe exponer APIs REST documentadas y centralizar el acceso a las aplicaciones. El brief propone AWS API Gateway, pero requiere una opción local ejecutable y costo cercano a cero.

## Propuesta

Mantener un Gateway como punto de entrada lógico para Identity, Projects y Notifications. Los contratos se inician en OpenAPI 3.1 bajo `docs/api/`.

## Consecuencias

Centraliza routing y políticas, aunque introduce un componente que también debe estar disponible y monitorizado. Los health checks directos no sustituyen el diseño de rutas públicas.

## Pendiente

Decidir AWS API Gateway para demo pública y alternativa local de desarrollo, el modelo de autenticación, rutas, CORS, límites y publicación en SwaggerHub.
