#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=project_user="$PROJECT_DB_USER" \
  --set=project_password="$PROJECT_DB_PASSWORD" \
  --set=notification_user="$NOTIFICATION_DB_USER" \
  --set=notification_password="$NOTIFICATION_DB_PASSWORD" <<'SQL'
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'project_user', :'project_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'project_user')
\gexec

SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'notification_user', :'notification_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'notification_user')
\gexec

SELECT format('CREATE SCHEMA IF NOT EXISTS %I AUTHORIZATION %I', 'projects', :'project_user')
WHERE NOT EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'projects')
\gexec

SELECT format('CREATE SCHEMA IF NOT EXISTS %I AUTHORIZATION %I', 'notifications', :'notification_user')
WHERE NOT EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'notifications')
\gexec

CREATE SCHEMA IF NOT EXISTS identity;
REVOKE ALL ON SCHEMA projects FROM PUBLIC;
REVOKE ALL ON SCHEMA notifications FROM PUBLIC;
REVOKE ALL ON SCHEMA identity FROM PUBLIC;
SQL
