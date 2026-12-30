# Desarrollo local

## Requisitos y arranque

Node.js 22+, npm y Docker Desktop en modo Linux.

~~~powershell
Copy-Item .env.example .env
npm ci
docker compose up -d
~~~

Iniciar los procesos en terminales separadas desde la raíz:

~~~powershell
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
~~~

Vite abre http://localhost:5173. Su proxy conserva /api y reenvía al Gateway en 127.0.0.1:8080. El Gateway quita /api al enviar cada solicitud al path interno del servicio.

## Infraestructura local

- Docker: PostgreSQL 16 en 5432, Redis en 6379, RabbitMQ en 5672 y Management UI en 15672, Lambda RIE en 9000.
- Node local: Gateway en 8080, Identity en 3001, Project en 3002, Notification en 3003 y Frontend en 5173.
- Project Service usa el rol/esquema uniflow_projects/projects; Notification Service usa uniflow_notifications/notifications.
- Redis no recibe tráfico de UniFlow.
- GET /api/health consulta /health de los tres servicios.
- .env no se versiona; los valores fallback son exclusivamente locales.

## Verificaciones

~~~powershell
npm run lint
npm test
npm run build
npm run perf:baseline
docker compose config
docker compose ps
~~~

La medición crea proyectos uniflow-perf-baseline-* y emite una sentencia de limpieza limitada al run. npm test valida OpenAPI además de las pruebas de services, Lambda y contracts.

Para inspeccionar logs de Lambda RIE:

~~~powershell
docker compose logs notification-lambda
~~~

## Alcance externo

No hay despliegue, URL pública ni configuración de cuentas externas. La entrega no requiere conexión con proveedores cloud. El modelo de despliegue productivo queda como análisis conceptual futuro.
