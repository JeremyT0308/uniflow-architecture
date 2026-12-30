# ADR-0003: uso acotado de AWS Lambda

- **Estado:** Proposed
- **Fecha:** 2026-12-30

## Contexto

El requisito académico exige que una aplicación use funciones serverless. UniFlow necesita procesar eventos de riesgo/notificación y busca minimizar costo.

## Propuesta

Reservar una función Lambda para el procesamiento asíncrono de una notificación o una evaluación de riesgo. No desplegarla ni conectarla durante Fase 1.

## Consecuencias

La ejecución bajo demanda puede reducir operación de cómputo persistente para trabajo esporádico. La arquitectura deberá considerar latencia de arranque, reintentos, límites y costo de integración. Conectar un RabbitMQ local directamente a Lambda no está decidido.

## Pendiente

Elegir el trigger compatible y de menor costo, diseñar el contrato de evento, secretos, permisos IAM y estrategia de prueba local.
