#!/bin/bash
set -eu
cd /app/auth-service
uvicorn app.main:app --host 0.0.0.0 --port 8001 &
AUTH_PID=$!
cd /app/orders-service
uvicorn app.main:app --host 0.0.0.0 --port 8002 &
ORDERS_PID=$!
cd /app/delivery-service
uvicorn app.main:app --host 0.0.0.0 --port 8003 &
DELIVERY_PID=$!
shutdown() {
  kill "$AUTH_PID" "$ORDERS_PID" "$DELIVERY_PID" 2>/dev/null || true
}
trap shutdown INT TERM
wait -n "$AUTH_PID" "$ORDERS_PID" "$DELIVERY_PID"
shutdown
