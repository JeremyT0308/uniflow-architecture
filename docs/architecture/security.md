# Seguridad mínima local

## Implementado

- El navegador usa Vite /api y no configura URLs a servicios internos.
- Gateway añade headers Helmet y restringe CORS a la lista CORS_ORIGINS; el default es http://localhost:5173.
- Project e Identity usan Nest ValidationPipe con whitelist, transform y forbidNonWhitelisted.
- El proxy reenvía solo accept, content-type, authorization y x-request-id.
- Los servicios Nest escuchan en 127.0.0.1 en desarrollo. Vite usa `--host 0.0.0.0` y Compose publica puertos sin limitar el bind a loopback; según el firewall, otros equipos de la red local podrían alcanzar esos puertos.
- .env está ignorado por Git. .env.example contiene credenciales de desarrollo marcadas local_only.
- Los logs incluyen path y resultado, no cuerpos de login ni headers authorization.

## Límites de la demo

- Login acepta cualquier email válido y contraseña no vacía; sessionId no se valida como autorización.
- No hay autorización por proyecto, rate limiting, TLS local ni audit log de usuario.
- Variables de entorno no se validan completamente al arranque.
- El uso previsto es desde `localhost`; no hay hosting ni ingress público configurado. No exponer esta configuración a una red pública.

## Evolución hipotética, fuera del alcance

Si en otra fase se aprobara una exposición pública, primero habría que implementar identidad/autorización real, secretos externos, TLS, límites de requests, migraciones revisadas, backup/restore y pruebas de seguridad. No se configura nada de eso para esta entrega.
