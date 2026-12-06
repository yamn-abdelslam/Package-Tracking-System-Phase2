
from datetime import datetime, timezone
from getpass import getpass

from pwdlib import PasswordHash
from pymongo.errors import DuplicateKeyError

from app.database import users_collection, client


password_hash = PasswordHash.recommended()


def create_admin():
    if users_collection is None:
        print("Database is not configured.")
        return

    print("=== Create First Admin ===")

    name = input("Admin name: ").strip()
    email = input("Admin email: ").strip().lower()
    phone = input("Admin phone: ").strip()

    if not name or not email or not phone:
        print("All fields are required.")
        return

    existing_user = users_collection.find_one({"email": email})

    if existing_user:
        print("This email is already registered.")
        print("No account was modified.")
        return

    password = getpass("Admin password: ")
    confirm_password = getpass("Confirm password: ")

    if len(password) < 8:
        print("Password must be at least 8 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    admin = {
        "name": name,
        "email": email,
        "phone": phone,
        "password_hash": password_hash.hash(password),
        "role": "admin",
        "created_at": datetime.now(timezone.utc)
    }

    try:
        users_collection.insert_one(admin)
        print("Admin account created successfully!")

    except DuplicateKeyError:
        print("This email is already registered.")


if __name__ == "__main__":
    try:
        create_admin()
    finally:
        if client is not None:
            client.close()
