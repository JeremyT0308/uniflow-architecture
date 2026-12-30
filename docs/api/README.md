# Contratos API y eventos

Los cuatro contratos usan OpenAPI 3.1.0 y se validan en `npm test` con `npm run validate:openapi`. El Gateway es la interfaz externa `http://localhost:8080/api/...`; las definiciones de Identity, Project y Notification describen sus paths internos para uso detrás del Gateway.

- [API Gateway / BFF](api-gateway.yaml)
- [Identity API interna](identity-api.yaml)
- [Project API interna](project-api.yaml)
- [Notification API interna](notification-api.yaml)
- [ProjectRiskDetected v1](project-risk-detected.schema.json)
- [Preparar publicación en SwaggerHub/Swagger Studio](swaggerhub.md)

La especificación del Gateway refleja las rutas Nest reales con `/api`. Vite conserva el prefijo al hacer proxy y el Gateway lo elimina al reenviar internamente. SwaggerHub se deja listo para importar, sin credenciales ni sincronización automática.

Identity es provisional: acepta correo válido y contraseña no vacía, retorna `sessionId` de demostración y no autoriza requests posteriores.
