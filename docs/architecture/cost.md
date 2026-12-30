# Costo de la entrega

## Ejecución académica local

El costo de servicios cloud para esta entrega es **$0**: no se crean recursos cloud y ninguna aplicación se conecta a una cuenta cloud.

| Recurso | Cómo se ejecuta | Costo cloud de la entrega |
|---|---|---:|
| Frontend, Gateway e Identity/Project/Notification | Procesos Node en el equipo | $0 |
| PostgreSQL | Contenedor Docker local | $0 |
| Redis | Contenedor Docker local, sin tráfico de UniFlow | $0 |
| RabbitMQ | Contenedor Docker local | $0 |
| Lambda RIE | Contenedor Docker local que emula el runtime | $0 |

Este valor describe cargos de servicios cloud. No cuantifica electricidad, internet, almacenamiento ni el equipo local.

## Límites del análisis

No se incluyen precios ni proyecciones de proveedores cloud porque el despliegue cloud fue retirado del alcance. No hay planes, cuotas gratuitas, cuentas, tarjetas, recursos, dominios o facturas de UniFlow que reportar.

Una eventual arquitectura productiva sería una decisión separada. Tendría que identificar proveedor y región, estimar recursos permanentes, persistencia, broker, transferencia, disponibilidad y cuotas antes de cualquier despliegue. Esa propuesta no forma parte de la entrega actual.
