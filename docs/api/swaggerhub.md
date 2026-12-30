# Contratos preparados para SwaggerHub

Los cuatro contratos OpenAPI 3.1 del repositorio reflejan las rutas implementadas y se validan con scripts/validate-openapi.mjs. Están listos para importación manual si la evaluación lo solicita.

No hay una cuenta SwaggerHub conectada y estos contratos no se publicaron en un workspace externo. La entrega local no depende de SwaggerHub.

## Archivos

- docs/api/api-gateway.yaml: contrato público REST del Gateway; base local http://localhost:8080.
- docs/api/identity-api.yaml: contrato interno de Identity.
- docs/api/project-api.yaml: contrato interno de Projects, incluida concurrencia optimista.
- docs/api/notification-api.yaml: contrato interno de Notifications.

## Comprobación local

Desde la raíz:

~~~
npm test
~~~

La suite valida OpenAPI, operationIds, tags y respuestas esperadas. Para revisar qué importa un docente, cargar cada archivo YAML como una definición separada y conservar info.version 0.3.0. El Gateway es la interfaz que corresponde a la UI; los contratos internos sirven como referencia de arquitectura y deben identificarse como internos.

No publicar credenciales, tokens ni hosts locales como si fueran endpoints públicos. No se registra URL de SwaggerHub porque no existe publicación remota.
