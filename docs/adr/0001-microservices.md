# ADR-0001: límites de microservicios

- **Estado:** Accepted para la demo local
- **Fecha:** 2026-12-30

## Contexto

La rúbrica pide un ecosistema con varias aplicaciones y procesamiento por cola si se adoptan microservicios. El dominio UniFlow permite separar identidad, proyectos/tareas y notificaciones.

## Decisión

Mantener tres servicios NestJS independientes: Identity, Project y Notification. API Gateway/BFF es el único punto de entrada del frontend; las APIs internas se llaman por REST. Project y Notification son propietarios de sus datos y RabbitMQ desacopla la notificación de riesgo.

## Consecuencias

Los límites aclaran responsabilidades y permiten demostrar despliegue independiente. También agregan carga de integración, observabilidad y despliegue; mantenerlos pequeños y evitar llamadas distribuidas innecesarias. No se establece todavía una base de datos por servicio.

## Pendiente

Identity sigue sin persistir usuarios. Antes de producción hay que reevaluar límites, observabilidad y costo contra la escala real; esta decisión describe el sistema académico actual.
