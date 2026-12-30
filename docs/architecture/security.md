# Seguridad mínima

## Implementado en local

- El navegador usa Vite `/api` y no configura URLs a servicios internos.
- Gateway añade headers Helmet y configura CORS con una lista separada por comas (`CORS_ORIGINS`), default solo `http://localhost:5173`. No acepta cookies de credenciales; permite `authorization`, `content-type` y `x-request-id`.
- Project e Identity usan Nest `ValidationPipe` con `whitelist`, `transform` y `forbidNonWhitelisted`.
- El proxy reenvía solo `accept`, `content-type`, `authorization` y `x-request-id`, no copia todos los headers arbitrarios.
- Los services escuchan en `127.0.0.1` en desarrollo. Compose publica puertos en el host; por eso solo se deben usar en la máquina local.
- `.env` está ignorado por Git. `.env.example` incluye contraseñas `*_local_only` exclusivamente para desarrollo. No configurar credenciales reales en el ejemplo.
- Los logs incluyen path y resultado, no body de login ni headers `authorization`.

## Límites explícitos

- El login acepta cualquier email válido y contraseña no vacía; el `sessionId` es demo, no JWT y no se valida en llamadas posteriores. No hay autorización por proyecto.
- No hay rate limiting, rotación de credenciales, TLS local, protección CSRF basada en cookies ni audit log de usuario.
- Variables de entorno no se validan al arranque; los defaults hacen conveniente correr local pero no deben llegar a producción.

## Antes de exponer públicamente

1. Implementar identidad real y autorización por recurso; eliminar el `sessionId` demo.
2. Cambiar passwords locales por secrets del proveedor, rotar valores y mantener fuera del repositorio y logs.
3. Configurar TLS, CORS exacto por dominio, rate limits, límites de body y redes privadas para servicios/databases/broker.
4. Desactivar TypeORM `synchronize`; desplegar migrations revisadas y backups.
5. Crear IAM caller mínimo para `lambda:InvokeFunction` al ARN de la función. Usar roles/OIDC o credenciales temporales, no claves largas en CI.
6. Revisar `npm audit`, imágenes y dependencias antes de cada release.
