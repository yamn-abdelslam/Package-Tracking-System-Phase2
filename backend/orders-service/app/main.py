
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.routes.orders import router as orders_router

from app.database import (
    check_database_connection,
    close_database_connection
)

app = FastAPI(
    title="Package Tracking - Orders Service",
    description="Order Management Microservice",
    version="1.0.0"
)

# Allow requests from React frontend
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

app.include_router(orders_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Orders Service",
        "service": "Orders",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "orders-service"
    }


@app.get("/db-health")
def database_health():
    if check_database_connection():
        return {
            "status": "connected",
            "database": "MongoDB",
            "database_name": "package_tracking"
        }

    raise HTTPException(
        status_code=503,
        detail="MongoDB connection failed"
    )


@app.on_event("shutdown")
def shutdown_event():
    close_database_connection()
