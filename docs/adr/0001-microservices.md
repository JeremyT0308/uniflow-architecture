# ADR-0001: límites de microservicios

- **Estado:** Proposed
- **Fecha:** 2026-12-30

## Contexto

La rúbrica pide un ecosistema con varias aplicaciones y procesamiento por cola si se adoptan microservicios. El dominio UniFlow permite separar identidad, proyectos/tareas y notificaciones.

## Propuesta

Preparar tres servicios NestJS independientes: Identity, Project y Notification. Cada servicio es dueño de sus responsabilidades y expone una API. La separación se valida durante la implementación y la demo local.

## Consecuencias

Los límites aclaran responsabilidades y permiten demostrar despliegue independiente. También agregan carga de integración, observabilidad y despliegue; mantenerlos pequeños y evitar llamadas distribuidas innecesarias. No se establece todavía una base de datos por servicio.

## Pendiente

Validar si tres servicios caben en el tiempo/costo del curso y acordar propiedad de datos antes de Fase 6.
