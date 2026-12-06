# Package Tracking System — Phase 2 (Podman)

## Architecture

This implementation follows the assignment's three-container requirement:

1. **frontend** — React production build served by Nginx; Nginx proxies `/api/auth`, `/api/orders`, and `/api/delivery` to the backend container.
2. **backend** — the existing Auth (8001), Orders (8002), and Delivery (8003) FastAPI microservices run as separate processes in one backend container.
3. **database** — MongoDB 8, with a persistent named volume mounted at `/data/db`.

The original three backend services remain separate source folders and retain their own FastAPI applications.

## 1. Prepare secrets

Create `secrets/mongo_user.txt`, `secrets/mongo_password.txt`, and `secrets/jwt_secret.txt` by replacing the placeholders supplied in this folder with strong values. Keep these files private; `.gitignore` excludes them. On Linux run `chmod 600 secrets/*.txt`.

## 2. Compose deployment

From this directory:

```bash
podman-compose -f compose.yaml build
podman-compose -f compose.yaml up -d
podman-compose -f compose.yaml ps
```

Open `http://localhost:8080`. API docs: ports 8001, 8002, and 8003 under `/docs`.

Stop without deleting persistent data:

```bash
podman-compose -f compose.yaml down
```

Remove the database volume only if you intentionally want to erase local MongoDB data:

```bash
podman volume rm package-tracking-system_mongo_data
```

## 3. Manual deployment (no Compose)

Run:

```bash
chmod +x manual-deployment.sh backend/start.sh
./manual-deployment.sh
```

The script manually builds all three images, creates a Podman network and volume, creates Podman Secrets, and runs each container with explicit ports, environment variables, network, and storage.

## 4. Verify integration

```bash
podman ps
podman logs package-tracking-database
podman logs package-tracking-backend
curl http://localhost:8001/health
curl http://localhost:8002/health
curl http://localhost:8003/health
curl http://localhost:8080/
```

Check database health endpoints at `/db-health` on each API port. Test registration/login and order/delivery workflows in the web UI.

## 5. Build and push images to Docker Hub

Replace `DOCKERHUB_USER` with your Docker Hub username:

```bash
podman login docker.io
podman tag package-tracking-frontend:phase2 docker.io/DOCKERHUB_USER/package-tracking-frontend:phase2
podman tag package-tracking-backend:phase2 docker.io/DOCKERHUB_USER/package-tracking-backend:phase2
podman tag package-tracking-database:phase2 docker.io/DOCKERHUB_USER/package-tracking-database:phase2
podman push docker.io/DOCKERHUB_USER/package-tracking-frontend:phase2
podman push docker.io/DOCKERHUB_USER/package-tracking-backend:phase2
podman push docker.io/DOCKERHUB_USER/package-tracking-database:phase2
```

## Notes

- This setup creates a new local MongoDB database. It does not modify or delete MongoDB Atlas. Atlas data is not automatically copied; use `mongodump`/`mongorestore` if you need a migration.
- The database image uses the official MongoDB image as its base, wrapped in the required project `Containerfile`.
- The backend image runs three Uvicorn processes to meet the assignment's three-container layout while preserving the microservice separation in source code.
- Before pushing to GitHub, verify that no secret values or `.env` files are staged.
