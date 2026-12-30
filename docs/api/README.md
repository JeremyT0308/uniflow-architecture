# Contratos API y eventos

Los contratos usan OpenAPI 3.1.0. Los servicios se documentan en sus puertos internos locales y el Gateway en el puerto 8080. El navegador consume únicamente el Gateway mediante `/api` en Vite.

- [API Gateway](api-gateway.yaml)
- [Identity API](identity-api.yaml)
- [Project API](project-api.yaml)
- [Notification API](notification-api.yaml)
- [ProjectRiskDetected v1](project-risk-detected.schema.json)

El acceso de Identity es provisional para la demo: acepta un correo válido y una contraseña no vacía, devuelve un `sessionId` de demostración y no representa autenticación segura. Los contratos son locales/versionables; SwaggerHub no se publica desde esta fase.
