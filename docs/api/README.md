# Contratos REST/OpenAPI

Los contratos OpenAPI 3.1 viven en este directorio:

- api-gateway.yaml: interfaz REST del frontend servida por el Gateway local.
- identity-api.yaml: rutas internas de Identity.
- project-api.yaml: rutas internas de Projects y versión OCC.
- notification-api.yaml: rutas internas de Notifications.

La suite ejecuta scripts/validate-openapi.mjs con npm test. Los cuatro contratos están listos para importación manual en SwaggerHub; no hay publicación ni cuenta externa conectada.
