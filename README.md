# Package Tracking System – Phase 3

## 1. Project Overview

The Package Tracking System is a microservices-based application designed to manage package tracking operations.

Phase 3 focuses on container orchestration and cloud deployment using Red Hat OpenShift.

## 2. System Architecture

The application consists of three main components:

- **Frontend:** React application served through Nginx.
- **Backend:** FastAPI-based services:
  - Authentication Service – Port 8001
  - Orders Service – Port 8002
  - Delivery Service – Port 8003
- **Database:** MongoDB for persistent data storage.

### Architecture Flow

User → OpenShift Route → Frontend Service → Frontend Pod

Frontend → Backend Service → Auth / Orders / Delivery Services

Backend → MongoDB Service → MongoDB Pod → Persistent Volume

## 3. Technologies Used

- React.js
- Python
- FastAPI
- MongoDB
- Docker / Podman
- Kubernetes
- Red Hat OpenShift
- Nginx
- YAML

## 4. Container Images

The application uses the following Docker Hub images:

- Backend: `docker.io/yamnabdelslam/package-tracking-backend:phase2`
- Frontend: `docker.io/yamnabdelslam/package-tracking-frontend`
- Database: `docker.io/yamnabdelslam/package-tracking-database:phase2`

The Frontend deployment uses an immutable image digest to ensure deployment consistency.

## 5. OpenShift Resources

The application is deployed using the following OpenShift resources:

| Resource | Name | Purpose |
|---|---|---|
| Deployment | mongodb | Runs MongoDB |
| Deployment | backend | Runs backend services |
| Deployment | frontend | Runs React and Nginx |
| Service | mongodb | Internal database access |
| Service | backend | Internal backend access |
| Service | frontend | Internal frontend access |
| PVC | mongodb-data | Persistent database storage |
| Route | frontend | External application access |
| Secret | package-tracking-secrets | Stores sensitive credentials |

## 6. Persistent Storage

MongoDB uses a PersistentVolumeClaim named `mongodb-data`.

- Storage size: 5Gi
- Storage class: gp3
- Access mode: ReadWriteOnce
- Mount path: `/data/db`

This allows database files to persist when the MongoDB Pod is restarted.

## 7. Secrets Management

Sensitive credentials are stored in an OpenShift Secret named:

`package-tracking-secrets`

The Secret contains:

- `mongo_user`
- `mongo_password`
- `jwt_secret`

Do not commit passwords, JWT secrets, or `.env` files to GitHub.

Create the Secret from the local credential files:

```bash
oc create secret generic package-tracking-secrets \
  --from-file=mongo_user=secrets/mongo_user.txt \
  --from-file=mongo_password=secrets/mongo_password.txt \
  --from-file=jwt_secret=secrets/jwt_secret.txt
```

Run this command only if the Secret does not already exist in the target project.

## 8. Deployment Instructions

### Prerequisites

- Red Hat OpenShift account.
- OpenShift CLI (`oc`).
- Access to the project namespace.
- Podman or Docker for building container images.

### Step 1: Login to OpenShift

Use the login command provided by the OpenShift Web Console.

```bash
oc login <OPENSHIFT_API_URL> --token=<YOUR_TOKEN>
```

Select the project:

```bash
oc project yamnabdelslam-dev
```

### Step 2: Create the Secret

Create `package-tracking-secrets` as described in Section 7.

### Step 3: Deploy the Application

From the project root directory:

```bash
oc apply -f openshift/
```

### Step 4: Verify Deployments

```bash
oc get deployments
oc get pods
oc get services
oc get pvc
oc get routes
```

All three application Deployments should become available.

### Step 5: Access the Application

The application is exposed through an OpenShift Route with Edge TLS termination and HTTP-to-HTTPS redirection.

Application URL:

https://frontend-yamnabdelslam-dev.apps.rm3.7wse.p1.openshiftapps.com/

## 9. Health Checks

The following endpoints were tested successfully from inside the Backend Pod:

| Service | Endpoint | Expected Result |
|---|---|---|
| Auth | `http://localhost:8001/health` | Healthy |
| Orders | `http://localhost:8002/db-health` | MongoDB Connected |
| Delivery | `http://localhost:8003/db-health` | Healthy |

The Frontend Route was also tested and returned HTTP 200 OK over HTTPS.

## 10. Repository

GitHub Repository:

https://github.com/yamn-abdelslam/Package-Tracking-System-Phase2

Docker Hub:

https://hub.docker.com/u/yamnabdelslam

## 11. Phase 3 Deliverables

- OpenShift deployment YAML files.
- Frontend, Backend, and MongoDB deployments.
- Internal Kubernetes Services.
- Persistent MongoDB storage.
- OpenShift Route with HTTPS.
- README deployment documentation.
- Demonstration video.
