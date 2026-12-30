# Publicar contratos en SwaggerHub

SwaggerHub aparece en la documentación actual de SmartBear como **Swagger Studio (formerly SwaggerHub)** y soporta OpenAPI 3.1. Estos contratos se validan como OpenAPI 3.1.0 y usan referencias locales, sin tokens ni links de esquema externo. ([Compatibilidad OpenAPI 3.1](https://support.smartbear.com/swagger/docs/studio/openapi-3-1-support/), [importar definiciones](https://support.smartbear.com/swagger/docs/studio/manage-apis/import-api-definitions/)).

## Importar cada archivo

1. Iniciar sesión en la cuenta de SwaggerHub/Swagger Studio.
2. En el inicio seleccionar **Import API** (o **Create New → Import and Document API**).
3. Subir desde el computador uno de estos archivos:

   | API | Nombre sugerido | Archivo |
   |---|---|---|
   | Gateway/BFF — contrato externo | `uniflow-api-gateway` | `docs/api/api-gateway.yaml` |
   | Identity Service — interno | `uniflow-identity-api` | `docs/api/identity-api.yaml` |
   | Project Service — interno | `uniflow-project-api` | `docs/api/project-api.yaml` |
   | Notification Service — interno | `uniflow-notification-api` | `docs/api/notification-api.yaml` |

4. Conservar `info.version: 0.3.0` y verificar que el sistema identifique OpenAPI 3.1.0. El nombre sugerido cumple el formato 3–60 caracteres documentado por SmartBear.
5. Seleccionar la visibilidad apropiada para la entrega. El Gateway es la interfaz externa; las APIs de servicios son contratos internos. Evitar publicar hosts/datos sensibles si cambian para la demo.
6. Importar; revisar los errores de validación, rutas, ejemplos, esquemas y tags. No publicar una versión con error.
7. Abrir el preview, comprobar rutas `/api/...` del Gateway y confirmar que cada referencia queda resuelta.
8. Marcar `0.3.0` como la versión publicada según el flujo de la cuenta. Para futuros cambios, incrementar `info.version`, importar como una nueva versión y conservar el historial.

## Servidores

El Gateway documenta `http://localhost:8080` y rutas `/api/...`. SwaggerHub es documentación remota y no vuelve accesible `localhost` desde otros dispositivos. Después de un despliegue aprobado, cambiar `servers` del Gateway a la URL pública antes de importar una versión de demo. Las definiciones de servicios usan puertos internos y se deben mantener como documentación interna.

## Credenciales

La importación manual no necesita una API key. Si más adelante se automatiza con CLI/API, guardar la credencial en el secret store de CI y pasarla por variable secreta; nunca en YAML, Git, ejemplos o logs. No se configuró integración automática a SwaggerHub.
