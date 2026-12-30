# Costos y proyección

**Consulta de precios: 2026-12-30.** El costo completo no se puede cerrar sin proveedor, región, topología, disponibilidad requerida, almacenamiento y transferencia. Los números de abajo estiman componentes variables de AWS con supuestos explícitos; no son cotización de UniFlow.

## Desarrollo local

| Componente | Costo cloud | Consumo/limitación |
|---|---:|---|
| Node/Vite/Nest | $0 | CPU y RAM del equipo |
| PostgreSQL | $0 | Disco local y volumen Docker |
| Redis | $0 | RAM local; proceso sin tráfico de UniFlow |
| RabbitMQ | $0 | RAM/disco local; un broker |
| Lambda RIE | $0 de AWS | Contenedor Docker local; CPU/RAM del equipo |

“$0” aquí significa sin factura cloud. No cuantifica electricidad, internet o hardware.

## Supuestos para escenarios cloud

- 30 días/mes y 10 requests HTTP API por usuario activo por día: `usuarios × 300` requests mensuales.
- Un 1% de esos requests genera un evento de riesgo/Lambda. El porcentaje es un supuesto de comparación, no una medición.
- Lambda: 128 MB y 100 ms por evento, para una cota reproducible. Duración real se debe medir.
- API Gateway HTTP API en la tarifa de ejemplo publicada para US East: primer tramo a $1.00 por millón de requests, excluyendo transferencia. La tarifa cambia por región/tipo de API. ([AWS API Gateway pricing](https://aws.amazon.com/api-gateway/pricing/)).
- AWS publica 1 millón de requests y 400,000 GB-seconds/mes para Lambda; API Gateway publica 1 millón de requests HTTP API por mes hasta 12 meses para nuevas cuentas elegibles. Elegibilidad, período, créditos y sobreconsumo dependen de la cuenta. ([AWS Lambda pricing](https://aws.amazon.com/lambda/pricing/), [AWS API Gateway pricing](https://aws.amazon.com/api-gateway/pricing/)).

| Escenario | Usuarios activos | API requests/mes | Eventos Lambda (1%) | API Gateway HTTP API, tarifa ejemplo sin cuota | Lambda, 128 MB × 100 ms |
|---|---:|---:|---:|---:|---:|
| MVP académico | 10 | 3,000 | 30 | ~$0.003 | ~0.375 GB-s |
| Demo pequeña | 100 | 30,000 | 300 | ~$0.03 | ~3.75 GB-s |
| Demo mediana | 1,000 | 300,000 | 3,000 | ~$0.30 | ~37.5 GB-s |
| Uso amplio | 10,000 | 3,000,000 | 30,000 | ~$3.00; ~$2.00 si aplica 1M request free tier | ~375 GB-s |

Los requests Lambda estimados quedan bajo 1M en todos estos escenarios con el supuesto 1%. La duración calculada queda bajo 400,000 GB-s. Esto solo describe API Gateway y Lambda en esa hipótesis; no incluye CloudWatch, transferencia, impuestos, servicios permanentes, cuenta no elegible, red, base ni broker. Los 10,000 usuarios exceden el millón de requests gratuitos de API Gateway.

## Cloud y costo objetivo $0

- **Railway Free** publica $5/mes de créditos de uso, sin tarjeta, y servicios que duermen cuando están inactivos. Cuando se consume el crédito, los servicios se detienen. No se puede prometer que 5 servicios Node, PostgreSQL y RabbitMQ entren en esos $5 o que una solución siempre disponible cumpla el objetivo. **Hobby** parte de $5/mes y agrega uso según recursos. ([Railway pricing](https://docs.railway.com/pricing), [Free plan](https://docs.railway.com/pricing/free-plan)).
- **AWS** permite cuotas/credits de entrada para ciertos accounts, pero el broker administrado cuesta por tiempo de instancia, storage y transferencia; PostgreSQL y procesos Node también necesitan alojamiento. Una cuota de Lambda/API Gateway no vuelve gratis el sistema completo. ([Amazon MQ pricing](https://aws.amazon.com/amazon-mq/pricing/)).
- Sin proveedor elegido, el rango honesto del costo total cloud no es `$0–X`: puede ser $0 bajo créditos/uso limitado o mayor según recursos permanentes y transferencia. El presupuesto debe salir de AWS Pricing Calculator/proveedor una vez fijadas región, tamaños y HA.

## Qué crecería primero

En tráfico pequeño, la primera restricción no será Lambda. El baseline debe determinar el costo y latencia de la base/listado completo. Con más datos, `GET /projects` sin paginación puede crecer en filas/bytes; luego la base/broker de nodo único y sus límites de memoria/IO son los primeros componentes permanentes a revisar. No añadir cache hasta medir.

No se creó ningún recurso cloud, plan de pago, alerta de facturación ni despliegue.
