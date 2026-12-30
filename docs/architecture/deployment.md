# Despliegue local implementado

La arquitectura de entrega ejecuta Frontend, API Gateway y los tres servicios NestJS como procesos Node en el equipo. Docker Compose levanta las dependencias de infraestructura.

~~~mermaid
flowchart TB
  subgraph workstation[Equipo local]
    browser[Browser / Student]
    subgraph node[Procesos Node]
      frontend[Frontend Vite :5173]
      gateway[API Gateway NestJS :8080]
      identity[Identity Service :3001]
      projects[Project Service :3002]
      notifications[Notification Service :3003]
    end
    subgraph compose[Docker Compose]
      postgres[(PostgreSQL 16 :5432)]
      redis[(Redis 7 :6379; sin tráfico)]
      rabbit{{RabbitMQ :5672 / Management :15672}}
      lambda[Lambda RIE Node.js 22 :9000]
    end
  end

  browser --> frontend
  frontend -->|Vite proxy conserva /api| gateway
  gateway --> identity
  gateway --> projects
  gateway --> notifications
  projects -->|rol uniflow_projects| postgres
  notifications -->|rol uniflow_notifications| postgres
  projects -->|ProjectRiskDetected v1| rabbit
  rabbit -->|cola durable, retry y DLQ| notifications
  notifications -->|Invoke local| lambda
~~~

## Componentes demostrables

| Componente | Ejecución | Datos / responsabilidad |
|---|---|---|
| Frontend | Node local, 5173 | React/Vite; envía solicitudes solo a /api |
| API Gateway/BFF | Node local, 8080 | REST, CORS, requestId y proxy |
| Identity Service | Node local, 3001 | Login de demostración |
| Project Service | Node local, 3002 | Proyectos, tareas, OCC y publicación RabbitMQ |
| Notification Service | Node local, 3003 | Consumer, retry/DLQ, Lambda RIE y persistencia |
| PostgreSQL | Docker, 5432 | Contenedor único; schemas projects y notifications con roles separados |
| Redis | Docker, 6379 | Preparado localmente; la aplicación no lo utiliza |
| RabbitMQ | Docker, 5672 / 15672 | Exchange, cola durable, retry y DLQ |
| Lambda RIE | Docker, 9000 | Ejecuta localmente el handler y registra logs |

Todo permanece en el equipo; el RIE emula el runtime Lambda sin crear una función AWS ni recursos cloud.

## Alcance de red

La demo se abre por `localhost`. Los servicios NestJS enlazan `127.0.0.1`, pero el comando actual de Vite usa `--host 0.0.0.0` y los puertos de Compose no restringen explícitamente la interfaz host; por ello la UI y los puertos publicados pueden ser alcanzables desde otros equipos de la red local, según el firewall. No hay dominio, hosting ni ingress público configurado.

## Arranque

~~~powershell
Copy-Item .env.example .env
npm ci
docker compose up -d
~~~

Luego iniciar los cinco procesos Node con los comandos del README. Comprobar configuración y estado:

~~~powershell
docker compose config
docker compose ps
Invoke-RestMethod http://localhost:8080/api/health
~~~

## Escalamiento y redundancia

No hay load balancer, réplicas, failover ni alta disponibilidad en la entrega. PostgreSQL, Redis y RabbitMQ son contenedores únicos. Una posible arquitectura productiva se analiza en [escalabilidad](scalability.md), pero es conceptual y no está implementada.

## Fuera del alcance

No hay backend en Docker, dominio, URL pública, proveedor cloud, despliegue AWS ni SwaggerHub/IcePanel remoto configurado. El modelo para IcePanel y los contratos para SwaggerHub son artefactos documentales importables; no se modificó una cuenta externa.
