#!/bin/bash
set -e

# Esperar a que PostgreSQL esté disponible
echo "Esperando a que PostgreSQL esté disponible..."
until PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c '\q'; do
  echo "PostgreSQL no está disponible todavía - esperando..."
  sleep 1
done
echo "PostgreSQL está disponible"

# Iniciar la aplicación
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
