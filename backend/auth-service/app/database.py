
import os

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

# Load environment variables
load_dotenv()

# MongoDB configuration
def read_secret(env_name, default=None):
    """Read a Podman secret file, falling back to an environment variable."""
    secret_path = os.getenv(f"{env_name}_FILE")
    if secret_path:
        try:
            return open(secret_path, encoding="utf-8").read().strip()
        except OSError:
            return default
    return os.getenv(env_name, default)


MONGO_USER = read_secret("MONGO_USER")
MONGO_PASSWORD = read_secret("MONGO_PASSWORD")
MONGO_HOST = os.getenv("MONGO_HOST", "database")
MONGO_PORT = os.getenv("MONGO_PORT", "27017")
if MONGO_USER and MONGO_PASSWORD:
    from urllib.parse import quote_plus
    MONGODB_URI = (
        f"mongodb://{quote_plus(MONGO_USER)}:{quote_plus(MONGO_PASSWORD)}"
        f"@{MONGO_HOST}:{MONGO_PORT}/?authSource=admin"
    )
else:
    MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv(
    "DATABASE_NAME",
    "package_tracking"
)

# MongoDB objects
client = None
db = None
users_collection = None


# Initialize MongoDB client
if MONGODB_URI:
    client = MongoClient(
        MONGODB_URI,
        serverSelectionTimeoutMS=5000
    )

    db = client[DATABASE_NAME]
    users_collection = db["users"]


def check_database_connection():
    """Check MongoDB connection."""

    if client is None:
        return False

    try:
        client.admin.command("ping")
        return True

    except PyMongoError as error:
        print(f"MongoDB connection error: {error}")
        return False


def close_database_connection():
    """Close MongoDB connection."""

    if client is not None:
        client.close()

if users_collection is not None:
    users_collection.create_index("email", unique=True)