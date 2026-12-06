
from datetime import datetime, timezone

from typing import Literal

from bson import ObjectId
from bson.errors import InvalidId

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.auth.dependencies import get_current_user, require_roles
from app.database import orders_collection, users_collection


router = APIRouter(prefix="/orders", tags=["Orders"])


# =========================
# Request Models
# =========================

class CreateOrderRequest(BaseModel):
    pickup_address: str = Field(min_length=5, max_length=300)
    dropoff_address: str = Field(min_length=5, max_length=300)
    package_description: str = Field(min_length=3, max_length=500)
    package_weight: float = Field(gt=0, le=1000)
    delivery_time: datetime


class UpdateOrderStatusRequest(BaseModel):
    status: Literal[
        "pending",
        "assigned",
        "accepted",
        "picked_up",
        "in_transit",
        "delivered",
        "cancelled"
    ]


# =========================
# User: Get My Orders
# =========================

@router.get("/my-orders")
def get_my_orders(
    current_user: dict = Depends(get_current_user)
):
    if orders_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    user_orders = list(
        orders_collection.find({
            "user_id": str(current_user["_id"])
        }).sort("created_at", -1)
    )

    return {
        "message": "Your orders retrieved successfully",
        "total_orders": len(user_orders),
        "orders": [
            {
                "order_id": str(order["_id"]),
                "pickup_address": order.get("pickup_address"),
                "dropoff_address": order.get("dropoff_address"),
                "package_description": order.get("package_description"),
                "package_weight": order.get("package_weight"),
                "delivery_time": order.get("delivery_time"),
                "status": order.get("status"),
                "created_at": order.get("created_at")
            }
            for order in user_orders
        ]
    }


# =========================
# User: Create Order
# =========================

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_order(
    order: CreateOrderRequest,
    current_user: dict = Depends(get_current_user)
):
    if orders_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    now = datetime.now(timezone.utc)

    new_order = {
        "user_id": str(current_user["_id"]),
        "pickup_address": order.pickup_address,
        "dropoff_address": order.dropoff_address,
        "package_description": order.package_description,
        "package_weight": order.package_weight,
        "delivery_time": order.delivery_time,
        "status": "pending",
        "created_at": now,
        "status_history": [
            {
                "status": "pending",
                "updated_at": now,
                "updated_by": str(current_user["_id"])
            }
        ]
    }

    result = orders_collection.insert_one(new_order)

    return {
        "message": "Order created successfully",
        "order_id": str(result.inserted_id),
        "user_id": str(current_user["_id"]),
        "status": "pending"
    }


# =========================
# User: Get Order Details
# =========================

@router.get("/{order_id}")
def get_order_details(
    order_id: str,
    current_user: dict = Depends(get_current_user)
):
    if orders_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    try:
        order_object_id = ObjectId(order_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order = orders_collection.find_one({
        "_id": order_object_id,
        "user_id": str(current_user["_id"])
    })

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    courier_info = None
    courier_id = order.get("courier_id")

    if courier_id and users_collection is not None:
        try:
            courier = users_collection.find_one({
                "_id": ObjectId(courier_id),
                "role": "courier"
            })

            if courier:
                courier_info = {
                    "courier_id": str(courier["_id"]),
                    "name": courier.get("name"),
                    "phone": courier.get("phone")
                }

        except (InvalidId, TypeError):
            courier_info = None

    return {
        "order_id": str(order["_id"]),
        "pickup_address": order.get("pickup_address"),
        "dropoff_address": order.get("dropoff_address"),
        "package_description": order.get("package_description"),
        "package_weight": order.get("package_weight"),
        "delivery_time": order.get("delivery_time"),
        "status": order.get("status"),
        "courier": courier_info,
        "created_at": order.get("created_at")
    }


# =========================
# User: Cancel Order
# =========================

@router.patch("/{order_id}/cancel")
def cancel_order(
    order_id: str,
    current_user: dict = Depends(get_current_user)
):
    if orders_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    try:
        order_object_id = ObjectId(order_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    now = datetime.now(timezone.utc)

    result = orders_collection.update_one(
        {
            "_id": order_object_id,
            "user_id": str(current_user["_id"]),
            "status": "pending"
        },
        {
            "$set": {
                "status": "cancelled",
                "cancelled_at": now
            },
            "$push": {
                "status_history": {
                    "status": "cancelled",
                    "updated_at": now,
                    "updated_by": str(current_user["_id"])
                }
            }
        }
    )

    if result.matched_count == 0:
        order = orders_collection.find_one({
            "_id": order_object_id,
            "user_id": str(current_user["_id"])
        })

        if order is None:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        raise HTTPException(
            status_code=400,
            detail="Only pending orders can be cancelled"
        )

    return {
        "message": "Order cancelled successfully",
        "order_id": order_id,
        "status": "cancelled"
    }


# =========================
# Admin: Get All Orders
# =========================

@router.get("/admin/all-orders")
def get_all_orders(
    current_admin: dict = Depends(require_roles("admin"))
):
    if orders_collection is None or users_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    orders = list(
        orders_collection.find().sort("created_at", -1)
    )

    result = []

    for order in orders:
        courier_info = None
        courier_id = order.get("courier_id")

        if courier_id:
            try:
                courier = users_collection.find_one({
                    "_id": ObjectId(courier_id),
                    "role": "courier"
                })

                if courier:
                    courier_info = {
                        "courier_id": str(courier["_id"]),
                        "name": courier.get("name"),
                        "email": courier.get("email"),
                        "phone": courier.get("phone")
                    }

            except (InvalidId, TypeError):
                courier_info = None

        result.append({
            "order_id": str(order["_id"]),
            "user_id": order.get("user_id"),

            "pickup_address": order.get("pickup_address"),
            "dropoff_address": order.get("dropoff_address"),

            "package_description": order.get("package_description"),
            "package_weight": order.get("package_weight"),
            "delivery_time": order.get("delivery_time"),

            "status": order.get("status"),

            "courier_id": courier_id,
            "courier": courier_info,

            "created_at": order.get("created_at"),
            "assigned_at": order.get("assigned_at"),
            "accepted_at": order.get("accepted_at"),
            "picked_up_at": order.get("picked_up_at"),
            "in_transit_at": order.get("in_transit_at"),
            "delivered_at": order.get("delivered_at"),
            "cancelled_at": order.get("cancelled_at")
        })

    return {
        "message": "All orders retrieved successfully",
        "total_orders": len(result),
        "orders": result
    }


# =========================
# Admin: Update Order Status
# =========================

@router.patch("/admin/{order_id}/status")
def admin_update_order_status(
    order_id: str,
    request: UpdateOrderStatusRequest,
    current_admin: dict = Depends(require_roles("admin"))
):
    if orders_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    try:
        order_object_id = ObjectId(order_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    now = datetime.now(timezone.utc)

    result = orders_collection.update_one(
        {
            "_id": order_object_id
        },
        {
            "$set": {
                "status": request.status,
                "admin_updated_at": now
            },
            "$push": {
                "status_history": {
                    "status": request.status,
                    "updated_at": now,
                    "updated_by": str(current_admin["_id"]),
                    "updated_by_role": "admin"
                }
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return {
        "message": "Order status updated by admin",
        "order_id": order_id,
        "new_status": request.status
    }


# =========================
# Admin: Delete Order
# =========================

@router.delete("/admin/{order_id}")
def delete_order(
    order_id: str,
    current_admin: dict = Depends(require_roles("admin"))
):
    if orders_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    try:
        order_object_id = ObjectId(order_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    result = orders_collection.delete_one({
        "_id": order_object_id
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return {
        "message": "Order deleted successfully",
        "order_id": order_id
    }
