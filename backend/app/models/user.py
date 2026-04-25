from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
import uuid


# In-memory store for demo (replace with PostgreSQL via SQLAlchemy)
_users: dict[str, dict] = {}


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    plan: str
    createdAt: str


class UserInDB(BaseModel):
    id: str
    email: str
    name: str
    hashed_password: str
    plan: str = "free"
    created_at: datetime = datetime.utcnow()
    stripe_customer_id: Optional[str] = None
    stripe_subscription_id: Optional[str] = None


def get_user_by_email(email: str) -> Optional[UserInDB]:
    for user in _users.values():
        if user["email"] == email:
            return UserInDB(**user)
    return None


def get_user_by_id(user_id: str) -> Optional[UserInDB]:
    user = _users.get(user_id)
    return UserInDB(**user) if user else None


def create_user(user_data: dict) -> UserInDB:
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data["email"],
        "name": user_data["name"],
        "hashed_password": user_data["hashed_password"],
        "plan": "free",
        "created_at": datetime.utcnow(),
    }
    _users[user_id] = user
    return UserInDB(**user)


def update_user_plan(user_id: str, plan: str) -> Optional[UserInDB]:
    if user_id in _users:
        _users[user_id]["plan"] = plan
        return UserInDB(**_users[user_id])
    return None
