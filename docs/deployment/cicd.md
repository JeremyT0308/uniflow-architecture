# CI/CD

## CI activa

.github/workflows/ci.yml se ejecuta en push a main y pull request:

1. checkout y Node 22;
2. npm ci con package-lock.json;
3. npm run lint;
4. npm test, incluidas pruebas y validación OpenAPI;
5. npm run build;
6. docker compose config --quiet.

CI no requiere secretos ni conexión con servicios externos.

## CD

No hay deploy de CD. El proyecto se ejecuta localmente y no tiene destino público. Esta entrega no agrega jobs de despliegue ni secretos de proveedores.

Una estrategia de CD solo se evaluaría como parte de una futura decisión de producto y despliegue, fuera del alcance académico actual.
