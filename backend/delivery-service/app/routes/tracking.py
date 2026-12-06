
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId

from fastapi import APIRouter, Depends, HTTPException

from app.auth.dependencies import get_current_user
from app.database import orders_collection


router = APIRouter(prefix="/tracking", tags=["Tracking"])


def format_datetime(value):
    if isinstance(value, datetime):
        return value.isoformat()
    return value


@router.get("/{order_id}")
def track_order(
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
        "_id": order_object_id
    })

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    role = current_user.get("role")
    current_user_id = str(current_user["_id"])

    is_owner = order.get("user_id") == current_user_id
    is_assigned_courier = (
        role == "courier"
        and order.get("courier_id") == current_user_id
    )
    is_admin = role == "admin"

    if not (is_owner or is_assigned_courier or is_admin):
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    status_history = order.get("status_history", [])
    assignment_history = order.get("assignment_history", [])

    return {
        "message": "Tracking information retrieved successfully",
        "order_id": str(order["_id"]),
        "current_status": order.get("status"),
        "pickup_address": order.get("pickup_address"),
        "dropoff_address": order.get("dropoff_address"),
        "created_at": format_datetime(order.get("created_at")),
        "assigned_at": format_datetime(order.get("assigned_at")),
        "accepted_at": format_datetime(order.get("accepted_at")),
        "picked_up_at": format_datetime(order.get("picked_up_at")),
        "in_transit_at": format_datetime(order.get("in_transit_at")),
        "delivered_at": format_datetime(order.get("delivered_at")),
        "status_history": [
            {
                "status": item.get("status"),
                "updated_at": format_datetime(item.get("updated_at")),
                "updated_by": item.get("updated_by")
            }
            for item in status_history
        ],
        "assignment_history": [
            {
                "previous_courier_id": item.get("previous_courier_id"),
                "new_courier_id": item.get("new_courier_id"),
                "changed_at": format_datetime(item.get("changed_at")),
                "changed_by": item.get("changed_by")
            }
            for item in assignment_history
        ]
    }
