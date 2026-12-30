# CI/CD

## CI activa

`.github/workflows/ci.yml` corre en push a `main` y pull request hacia `main`:

1. checkout y Node 22;
2. `npm ci` con `package-lock.json`;
3. `npm run lint`;
4. `npm test` (unit tests y validación OpenAPI);
5. `npm run build`.

Fase 3 agrega la validación de Compose. CI no requiere secrets cloud y no despliega.

## CD preparada, no activa

```text
push/merge a main → quality gate → build artifact/image → demo deployment → smoke check → promote
```

No se agrega un job de deploy mientras no se elijan proveedor, región, dominios, hosting de PostgreSQL/RabbitMQ, límites de gasto y gestión de secrets. La topología actual ejecuta servicios Nest en host, no hay imágenes de esos servicios ni destino público configurado.

## Requisitos antes de activar CD

- Elegir proveedor y revisar sus cuotas/costos para recursos que permanecen encendidos.
- Separar un entorno demo, dominio/TLS, variables y red interna; mantener datos demo y no usar credenciales reales.
- Definir secretos en el almacén cifrado del proveedor/GitHub Environments. Para AWS, preferir OIDC y role temporal, limitado a stack/función; evitar AWS access keys duraderas.
- Añadir migrations previas al despliegue y una política para cambios de esquema compatibles.
- Construir imágenes con tags inmutables por commit y publicar solo después del quality gate.
- Hacer smoke checks en `/api/health` y endpoints de lectura.
- Definir rollback a imagen/commit previo y rollback/forward-fix para cambios de esquema.
- Requerir aprobación manual si el plan/proveedor puede cobrar; no desplegar en cada push a `main` hasta tener gasto máximo y alertas.

## Estado

El deploy está intencionalmente inactivo. Los workflows no almacenan SwaggerHub ni cloud tokens. El próximo paso es acordar proveedor y presupuesto, después crear una demo con plan de rollback revisable antes de activar publicación.
