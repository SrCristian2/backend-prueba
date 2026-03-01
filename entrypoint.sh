#!/bin/bash
set -e

echo "Waiting for database to be ready..."
while ! nc -z $POSTGRES_HOST $POSTGRES_PORT; do
  sleep 1
done

echo "Database is ready. Running migrations and seeding..."
npm run seed || true

echo "Starting application..."
npm run start:dev
