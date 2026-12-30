# Baseline de performance

## Metodología

`npm run perf:baseline` mide `GET /api/projects` y `POST /api/projects` contra el Gateway. El script usa Node.js nativo `fetch`, hace tres GET de calentamiento y mide 10 requests secuenciales por endpoint (concurrencia 1). Reporta p50, p95, p99, throughput y tiempo total. Se puede cambiar la muestra con `BENCHMARK_REQUESTS` (5–200) o el host con `BENCHMARK_API_URL`.

El POST crea proyectos identificados `uniflow-perf-baseline-<runId>-<n>`; el script imprime una sentencia de limpieza limitada a ese run. No la ejecuta automáticamente. Ejecutar contra una base local desechable y limpiar solo el prefijo que reporte la corrida.

## Resultados medidos

Corrida local reproducible del 2026-12-30 a las 03:36 UTC, Node `v24.18.0`, host Windows con Docker Desktop/Linux containers. PostgreSQL/RabbitMQ estaban saludables. GET empezó con 2 proyectos y 2 tareas. POST ejecutó 10 creaciones; no hubo concurrencia ni otras cargas controladas.

| Fecha | GET p50 / p95 / p99 (ms) | GET req/s | POST p50 / p95 / p99 (ms) | POST req/s | Entorno |
|---|---|---:|---|---:|---|
| 2026-12-30 03:36 UTC | 13.28 / 24.82 / 24.82 | 73.26 | 16.60 / 33.35 / 33.35 | 55.53 | Node 24.18.0, Windows + Docker Desktop; 10 samples/endpoint |
| 2026-12-30 05:16 UTC | 13.83 / 18.32 / 18.32 | 77.17 | 28.33 / 50.44 / 50.44 | 35.37 | Node 24.18.0, Windows + Docker Desktop; 10 samples/endpoint; dataset local no controlado |

## Interpretación y límites

- Es una muestra pequeña y secuencial; p95/p99 con 10 muestras son ambos el máximo observado y no representan colas de producción.
- El tiempo incluye navegador HTTP de Node, Gateway, servicio, TypeORM y PostgreSQL local. No mide WAN, TLS, CDN, balanceador ni carga multiusuario.
- `GET /projects` devuelve todas las filas y sus tareas; no hay paginación. El resultado deja de ser representativo si el dataset crece mucho.
- No se implementó cache. Esta medición es baseline sin Redis; la comparación con cache queda aplazada hasta que una carga repetida real justifique invalidación y costo.
- No afirmar SLA ni capacidad máxima a partir de esta prueba. Para capacidad, repetir con datos controlados y concurrencia creciente en entorno separado.
- La corrida final deja eliminados sus 10 proyectos `uniflow-perf-baseline-<runId>-*`; no se conservaron registros temporales de la medición.
