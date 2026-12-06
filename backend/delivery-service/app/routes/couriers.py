
from fastapi import APIRouter, Depends, HTTPException

from app.auth.dependencies import require_roles
from app.database import users_collection

router = APIRouter(prefix="/couriers", tags=["Couriers"])


@router.get("/me")
def get_my_courier_profile(
    current_courier: dict = Depends(require_roles("courier"))
):
    return {
        "message": "Courier authentication successful",
        "courier": {
            "id": str(current_courier["_id"]),
            "name": current_courier.get("name"),
            "email": current_courier.get("email"),
            "phone": current_courier.get("phone"),
            "role": current_courier.get("role")
        }
    }


@router.get("/")
def get_all_couriers(
    current_admin: dict = Depends(require_roles("admin"))
):
    if users_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    couriers = users_collection.find(
        {"role": "courier"},
        {
            "password": 0,
            "password_hash": 0
        }
    )

    result = []

    for courier in couriers:
        result.append({
            "courier_id": str(courier["_id"]),
            "name": courier.get("name"),
            "email": courier.get("email"),
            "phone": courier.get("phone")
        })

    return {
        "total_couriers": len(result),
        "couriers": result
    }
