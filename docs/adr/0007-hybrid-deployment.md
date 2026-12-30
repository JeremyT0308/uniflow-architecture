# ADR-0007: estrategia de despliegue híbrido

- **Estado:** Proposed
- **Fecha:** 2026-12-30

## Contexto

Se busca una demo reproducible local y la posibilidad de desplegar componentes sin mantener servicios cloud costosos. El brief propone Railway para servicios persistentes/APIs/frontend y AWS para Lambda/API Gateway.

## Propuesta

Usar Docker Compose en desarrollo. Evaluar un despliegue público mínimo de servicios persistentes en Railway y componentes serverless en AWS solo si existe un plan gratuito adecuado.

## Consecuencias

El entorno local no depende de proveedores. Un despliegue híbrido agrega latencia, credenciales, networking y gestión de costos; no se debe comprometer hasta validar precios, cuotas y compatibilidad de RabbitMQ.

## Pendiente

Comparar límites gratuitos vigentes, estimar tráfico de demo, definir ubicación de datos y decidir si la evaluación requiere una URL pública. No hay despliegue configurado en esta fase.
