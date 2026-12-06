
import os
import jwt

from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.database import users_collection


load_dotenv()

JWT_SECRET_FILE = os.getenv("JWT_SECRET_FILE", "/run/secrets/jwt_secret")
try:
    with open(JWT_SECRET_FILE, encoding="utf-8") as secret_file:
        JWT_SECRET = secret_file.read().strip()
except OSError:
    JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    if not JWT_SECRET or users_collection is None:
        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable"
        )

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id:
            raise credentials_exception

    except jwt.InvalidTokenError:
        raise credentials_exception

    from bson import ObjectId
    from bson.errors import InvalidId

    try:
        user = users_collection.find_one({
            "_id": ObjectId(user_id)
        })
    except (InvalidId, TypeError):
        raise credentials_exception

    if user is None:
        raise credentials_exception

    return user



def require_roles(*allowed_roles: str):

    def role_checker(
        current_user: dict = Depends(get_current_user)
    ):
        if current_user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to perform this action"
            )

        return current_user

    return role_checker
