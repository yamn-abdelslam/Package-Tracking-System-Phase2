
#!/bin/bash
set -eu

PODMAN="podman --root $HOME/podman-storage-phase2 --runroot /run/user/$(id -u)/podman-phase2"

# Create network and persistent volume
$PODMAN network exists package-net || $PODMAN network create package-net
$PODMAN volume exists package-mongo-data || $PODMAN volume create package-mongo-data

# Create Podman secrets
$PODMAN secret exists mongo_user || $PODMAN secret create mongo_user secrets/mongo_user.txt
$PODMAN secret exists mongo_password || $PODMAN secret create mongo_password secrets/mongo_password.txt
$PODMAN secret exists jwt_secret || $PODMAN secret create jwt_secret secrets/jwt_secret.txt

# Remove previous containers if they exist
$PODMAN rm -f package-tracking-frontend package-tracking-backend package-tracking-database 2>/dev/null || true

# Start MongoDB
$PODMAN run -d --name package-tracking-database --network package-net \
  -e MONGO_INITDB_ROOT_USERNAME_FILE=/run/secrets/mongo_user \
  -e MONGO_INITDB_ROOT_PASSWORD_FILE=/run/secrets/mongo_password \
  --secret mongo_user --secret mongo_password \
  -v package-mongo-data:/data/db \
  --health-cmd='mongosh --quiet --eval "db.adminCommand(\"ping\").ok"' \
  --health-interval=10s --health-timeout=5s --health-retries=10 \
  localhost/package-tracking-database:phase2

# Wait for MongoDB
i=0
until $PODMAN exec package-tracking-database mongosh --quiet --eval 'db.adminCommand("ping").ok' >/dev/null 2>&1; do
  i=$((i+1))
  [ "$i" -lt 30 ] || { echo "MongoDB did not become ready"; exit 1; }
  sleep 2
done

# Start Backend
$PODMAN run -d --name package-tracking-backend --network package-net --network-alias backend \
  -e MONGO_HOST=package-tracking-database \
  -e MONGO_PORT=27017 \
  -e MONGO_USER_FILE=/run/secrets/mongo_user \
  -e MONGO_PASSWORD_FILE=/run/secrets/mongo_password \
  -e DATABASE_NAME=package_tracking \
  -e JWT_SECRET_FILE=/run/secrets/jwt_secret \
  -e JWT_ALGORITHM=HS256 \
  --secret mongo_user --secret mongo_password --secret jwt_secret \
  -p 8001:8001 -p 8002:8002 -p 8003:8003 \
  localhost/package-tracking-backend:phase2

# Start Frontend
$PODMAN run -d --name package-tracking-frontend --network package-net \
  -p 8080:80 localhost/package-tracking-frontend:phase2

echo "Frontend: http://localhost:8080"
echo "Auth API: http://localhost:8001/docs"
echo "Orders API: http://localhost:8002/docs"
echo "Delivery API: http://localhost:8003/docs"

