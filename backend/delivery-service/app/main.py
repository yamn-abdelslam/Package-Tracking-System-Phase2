
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import (
    check_database_connection,
    close_database_connection
)

from app.routes import couriers
from app.routes import assignments
from app.routes import tracking


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Delivery Service is starting...")

    if check_database_connection():
        print("MongoDB connected successfully!")
    else:
        print("Warning: MongoDB connection failed!")

    yield

    close_database_connection()
    print("Delivery Service is shutting down...")


app = FastAPI(
    title="Package Tracking - Delivery Service",
    description="Microservice for courier and delivery management",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(couriers.router)
app.include_router(assignments.router)
app.include_router(tracking.router)


@app.get("/")
def root():
    return {
        "service": "Delivery Service",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "service": "Delivery Service",
        "status": "healthy"
    }


@app.get("/db-health")
def database_health():
    connected = check_database_connection()

    if not connected:
        return {
            "database": "disconnected",
            "status": "unhealthy"
        }

    return {
        "database": "connected",
        "status": "healthy"
    }
