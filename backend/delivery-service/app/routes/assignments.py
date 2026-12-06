
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.auth.dependencies import require_roles
from app.database import orders_collection, users_collection


router = APIRouter(prefix="/assignments", tags=["Assignments"])


# =========================
# Request Models
# =========================

class AssignCourierRequest(BaseModel):
    courier_id: str = Field(min_length=24, max_length=24)


# =========================
# Helpers
# =========================

def get_order_id(order_id: str):
    try:
        return ObjectId(order_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )


def check_database():
    if orders_collection is None or users_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )


# =========================
# Courier: Get My Deliveries
# =========================

@router.get("/my-deliveries")
def get_my_deliveries(
    current_courier: dict = Depends(require_roles("courier"))
):
    check_database()

    courier_id = str(current_courier["_id"])

    courier_orders = list(
        orders_collection.find({
            "courier_id": courier_id,
            "status": {
                "$in": [
                    "assigned",
                    "accepted",
                    "picked_up",
                    "in_transit"
                ]
            }
        }).sort("assigned_at", -1)
    )

    deliveries = []

    for order in courier_orders:
        deliveries.append({
            "order_id": str(order["_id"]),
            "pickup_address": order.get("pickup_address"),
            "dropoff_address": order.get("dropoff_address"),
            "package_description": order.get("package_description"),
            "package_weight": order.get("package_weight"),
            "delivery_time": order.get("delivery_time"),
            "status": order.get("status"),
            "assigned_at": order.get("assigned_at"),
            "accepted_at": order.get("accepted_at")
        })

    return {
        "message": "Courier deliveries retrieved successfully",
        "total_deliveries": len(deliveries),
        "deliveries": deliveries
    }


# =========================
# Admin: Assign Courier
# =========================

@router.post("/{order_id}/assign")
def assign_courier(
    order_id: str,
    request: AssignCourierRequest,
    current_admin: dict = Depends(require_roles("admin"))
):
    check_database()

    order_object_id = get_order_id(order_id)

    try:
        courier_object_id = ObjectId(request.courier_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid courier ID"
        )

    courier = users_collection.find_one({
        "_id": courier_object_id,
        "role": "courier"
    })

    if courier is None:
        raise HTTPException(
            status_code=404,
            detail="Courier not found"
        )

    now = datetime.now(timezone.utc)
    courier_id = str(courier_object_id)

    result = orders_collection.update_one(
        {
            "_id": order_object_id,
            "status": "pending"
        },
        {
            "$set": {
                "courier_id": courier_id,
                "status": "assigned",
                "assigned_at": now
            },
            "$push": {
                "status_history": {
                    "status": "assigned",
                    "updated_at": now,
                    "updated_by": str(current_admin["_id"])
                },
                "assignment_history": {
                    "previous_courier_id": None,
                    "new_courier_id": courier_id,
                    "changed_at": now,
                    "changed_by": str(current_admin["_id"])
                }
            }
        }
    )

    if result.matched_count == 0:
        order = orders_collection.find_one({
            "_id": order_object_id
        })

        if order is None:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        raise HTTPException(
            status_code=400,
            detail="Only pending orders can be assigned"
        )

    return {
        "message": "Courier assigned successfully",
        "order_id": order_id,
        "courier_id": courier_id,
        "status": "assigned"
    }


# =========================
# Admin: Reassign Courier
# =========================

@router.patch("/{order_id}/reassign")
def reassign_courier(
    order_id: str,
    request: AssignCourierRequest,
    current_admin: dict = Depends(require_roles("admin"))
):
    check_database()

    order_object_id = get_order_id(order_id)

    try:
        courier_object_id = ObjectId(request.courier_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid courier ID"
        )

    new_courier = users_collection.find_one({
        "_id": courier_object_id,
        "role": "courier"
    })

    if new_courier is None:
        raise HTTPException(
            status_code=404,
            detail="Courier not found"
        )

    order = orders_collection.find_one({
        "_id": order_object_id
    })

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.get("status") != "assigned":
        raise HTTPException(
            status_code=400,
            detail="Only assigned orders can be reassigned"
        )

    old_courier_id = order.get("courier_id")
    new_courier_id = str(courier_object_id)

    if old_courier_id == new_courier_id:
        raise HTTPException(
            status_code=400,
            detail="This courier is already assigned"
        )

    now = datetime.now(timezone.utc)

    result = orders_collection.update_one(
        {
            "_id": order_object_id,
            "status": "assigned",
            "courier_id": old_courier_id
        },
        {
            "$set": {
                "courier_id": new_courier_id,
                "assigned_at": now,
                "reassigned_at": now
            },
            "$push": {
                "assignment_history": {
                    "previous_courier_id": old_courier_id,
                    "new_courier_id": new_courier_id,
                    "changed_at": now,
                    "changed_by": str(current_admin["_id"])
                }
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=409,
            detail="Order assignment changed. Please try again"
        )

    return {
        "message": "Courier reassigned successfully",
        "order_id": order_id,
        "previous_courier_id": old_courier_id,
        "new_courier_id": new_courier_id,
        "status": "assigned"
    }


# =========================
# Courier: Accept Order
# =========================

@router.patch("/{order_id}/accept")
def accept_order(
    order_id: str,
    current_courier: dict = Depends(require_roles("courier"))
):
    check_database()

    order_object_id = get_order_id(order_id)
    courier_id = str(current_courier["_id"])
    now = datetime.now(timezone.utc)

    result = orders_collection.update_one(
        {
            "_id": order_object_id,
            "courier_id": courier_id,
            "status": "assigned"
        },
        {
            "$set": {
                "status": "accepted",
                "accepted_at": now
            },
            "$push": {
                "status_history": {
                    "status": "accepted",
                    "updated_at": now,
                    "updated_by": courier_id
                }
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=400,
            detail="Order is not assigned to you or is no longer available"
        )

    return {
        "message": "Order accepted successfully",
        "order_id": order_id,
        "status": "accepted"
    }


# =========================
# Courier: Decline Order
# =========================

@router.patch("/{order_id}/decline")
def decline_order(
    order_id: str,
    current_courier: dict = Depends(require_roles("courier"))
):
    check_database()

    order_object_id = get_order_id(order_id)
    courier_id = str(current_courier["_id"])
    now = datetime.now(timezone.utc)

    result = orders_collection.update_one(
        {
            "_id": order_object_id,
            "courier_id": courier_id,
            "status": "assigned"
        },
        {
            "$set": {
                "status": "pending",
                "declined_at": now
            },
            "$unset": {
                "courier_id": "",
                "assigned_at": ""
            },
            "$push": {
                "status_history": {
                    "status": "pending",
                    "updated_at": now,
                    "updated_by": courier_id,
                    "reason": "courier_declined"
                }
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=400,
            detail="Order is not assigned to you or is no longer available"
        )

    return {
        "message": "Order declined successfully",
        "order_id": order_id,
        "status": "pending"
    }


# =========================
# Courier: Update Order Status
# =========================

@router.patch("/{order_id}/status")
def update_order_status(
    order_id: str,
    request: dict,
    current_courier: dict = Depends(require_roles("courier"))
):
    check_database()

    allowed_statuses = {
        "picked_up",
        "in_transit",
        "delivered"
    }

    new_status = request.get("status")

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=422,
            detail="Invalid status. Allowed: picked_up, in_transit, delivered"
        )

    order_object_id = get_order_id(order_id)
    courier_id = str(current_courier["_id"])

    allowed_transitions = {
        "accepted": "picked_up",
        "picked_up": "in_transit",
        "in_transit": "delivered"
    }

    order = orders_collection.find_one({
        "_id": order_object_id,
        "courier_id": courier_id
    })

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Assigned order not found"
        )

    current_status = order.get("status")
    expected_status = allowed_transitions.get(current_status)

    if new_status != expected_status:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status transition from {current_status} to {new_status}"
        )

    now = datetime.now(timezone.utc)

    result = orders_collection.update_one(
        {
            "_id": order_object_id,
            "courier_id": courier_id,
            "status": current_status
        },
        {
            "$set": {
                "status": new_status,
                f"{new_status}_at": now
            },
            "$push": {
                "status_history": {
                    "status": new_status,
                    "updated_at": now,
                    "updated_by": courier_id
                }
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=409,
            detail="Order status changed. Please refresh and try again"
        )

    return {
        "message": "Order status updated successfully",
        "order_id": order_id,
        "old_status": current_status,
        "new_status": new_status
    }
