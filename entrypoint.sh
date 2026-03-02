#!/bin/bash
set -e

POSTGRES_HOST=${POSTGRES_HOST:-database}
POSTGRES_PORT=${POSTGRES_PORT:-5432}

echo "Waiting for database to be ready at $POSTGRES_HOST:$POSTGRES_PORT..."
while ! nc -z $POSTGRES_HOST $POSTGRES_PORT; do
  sleep 1
done

echo "Database is ready. Running seed..."
npm run build
npm run seed

echo "Starting application..."
exec npm run start:dev
