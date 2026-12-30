# Contratos REST/OpenAPI

Los contratos OpenAPI 3.1 viven en este directorio:

- api-gateway.yaml: interfaz pública local del Gateway/BFF.
- identity-api.yaml: rutas internas de Identity.
- project-api.yaml: rutas internas de Projects y versión OCC.
- notification-api.yaml: rutas internas de Notifications.

La suite corre scripts/validate-openapi.mjs con npm test. Los contratos están listos para importación opcional en SwaggerHub; no hay publicación ni cuenta externa conectada.
