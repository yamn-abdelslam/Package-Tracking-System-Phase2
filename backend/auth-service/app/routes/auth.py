import os
import jwt

from app.auth.dependencies import require_roles

from fastapi import Depends
from app.auth.dependencies import get_current_user

from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from pymongo.errors import DuplicateKeyError
from pwdlib import PasswordHash

from app.database import users_collection


router = APIRouter(prefix="/auth", tags=["Authentication"])

password_hash = PasswordHash.recommended()

load_dotenv()

JWT_SECRET_FILE = os.getenv("JWT_SECRET_FILE", "/run/secrets/jwt_secret")
try:
    with open(JWT_SECRET_FILE, encoding="utf-8") as secret_file:
        JWT_SECRET = secret_file.read().strip()
except OSError:
    JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = 30

class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=20)
    password: str = Field(min_length=8, max_length=128)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class CreateCourierRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(min_length=5, max_length=20)
    password: str = Field(min_length=8, max_length=128)

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user: RegisterRequest):

    if users_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    email = str(user.email).lower().strip()

    hashed_password = password_hash.hash(user.password)

    new_user = {
        "name": user.name.strip(),
        "email": email,
        "phone": user.phone.strip(),
        "password_hash": hashed_password,
        "role": "user",
        "created_at": datetime.now(timezone.utc)
    }

    try:
        users_collection.insert_one(new_user)

    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered"
        )

    return {
        "message": "User registered successfully",
        "user": {
            "name": new_user["name"],
            "email": new_user["email"],
            "phone": new_user["phone"],
            "role": new_user["role"]
        }
    }

def create_access_token(user):
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user["_id"]),
        "email": user["email"],
        "role": user["role"],
        "exp": expire
    }

    token = jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )

    return token

@router.post("/login")
def login_user(user: LoginRequest):

    if users_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    if not JWT_SECRET:
        raise HTTPException(
            status_code=500,
            detail="JWT secret is not configured"
        )

    email = str(user.email).lower().strip()

    # Find user in MongoDB
    existing_user = users_collection.find_one({
        "email": email
    })

    # Verify email and password
    if (
        existing_user is None
        or not password_hash.verify(
            user.password,
            existing_user["password_hash"]
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Generate JWT
    access_token = create_access_token(existing_user)

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": {
            "id": str(existing_user["_id"]),
            "name": existing_user["name"],
            "email": existing_user["email"],
            "role": existing_user["role"]
        }
    }

@router.get("/me")
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    return {
        "id": str(current_user["_id"]),
        "name": current_user["name"],
        "email": current_user["email"],
        "phone": current_user["phone"],
        "role": current_user["role"]
    }

@router.get("/admin-check")
def admin_check(
    current_user: dict = Depends(require_roles("admin"))
):
    return {
        "message": "Welcome Admin!",
        "user": current_user["email"],
        "role": current_user["role"]
    }


@router.post("/couriers", status_code=status.HTTP_201_CREATED)
def create_courier(
    courier: CreateCourierRequest,
    current_admin: dict = Depends(require_roles("admin"))
):
    if users_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    email = str(courier.email).lower().strip()

    new_courier = {
        "name": courier.name.strip(),
        "email": email,
        "phone": courier.phone.strip(),
        "password_hash": password_hash.hash(courier.password),
        "role": "courier",
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = users_collection.insert_one(new_courier)

    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered"
        )

    return {
        "message": "Courier account created successfully",
        "courier": {
            "id": str(result.inserted_id),
            "name": new_courier["name"],
            "email": new_courier["email"],
            "phone": new_courier["phone"],
            "role": new_courier["role"]
        }
    }
