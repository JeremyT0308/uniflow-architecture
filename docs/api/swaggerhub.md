# Importación manual en SwaggerHub

Los contratos OpenAPI 3.1 están validados localmente. No se conectó una cuenta ni se publicó una definición. SwaggerHub se usa solo si el equipo decide importar los YAML manualmente.

## Pasos

1. Abrir SwaggerHub desde el navegador con la cuenta del equipo; Codex no accede ni solicita credenciales.
2. Elegir **Create New API** y la opción de importar una definición OpenAPI/YAML.
3. Seleccionar un archivo de la lista y mantener su versión `0.3.0` y el servidor `localhost`.
4. Repetir la importación como cuatro definiciones separadas. Detenerse en el borrador; la publicación o el compartir requieren autorización explícita.

| Definición | Archivo | Servidor local |
|---|---|---|
| API Gateway | `docs/api/api-gateway.yaml` | `http://localhost:8080` |
| Identity | `docs/api/identity-api.yaml` | `http://localhost:3001` |
| Project | `docs/api/project-api.yaml` | `http://localhost:3002` |
| Notification | `docs/api/notification-api.yaml` | `http://localhost:3003` |

Antes de importar, ejecutar `npm run validate:openapi`. El Gateway es el contrato del frontend; los otros tres describen APIs internas locales.
