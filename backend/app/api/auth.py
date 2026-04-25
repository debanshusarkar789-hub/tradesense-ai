from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer
from ..models.user import (
    UserCreate, UserLogin, UserResponse, UserInDB,
    get_user_by_email, get_user_by_id, create_user
)
from ..core.security import hash_password, verify_password, create_access_token, decode_token
from pydantic import BaseModel

router = APIRouter(prefix="/auth", tags=["auth"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


def get_current_user(token: str = Depends(oauth2_scheme)) -> UserInDB:
    payload = decode_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = get_user_by_id(payload["sub"])
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


def require_pro(user: UserInDB = Depends(get_current_user)) -> UserInDB:
    if user.plan != "pro":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Pro plan required")
    return user


@router.post("/register", response_model=TokenResponse)
async def register(body: UserCreate):
    if get_user_by_email(body.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    user = create_user({
        "name": body.name,
        "email": body.email,
        "hashed_password": hash_password(body.password),
    })
    token = create_access_token({"sub": user.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user.id, email=user.email, name=user.name,
            plan=user.plan, createdAt=user.created_at.isoformat()
        )
    }


@router.post("/login", response_model=TokenResponse)
async def login(body: UserLogin):
    user = get_user_by_email(body.email)
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": user.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user.id, email=user.email, name=user.name,
            plan=user.plan, createdAt=user.created_at.isoformat()
        )
    }


@router.get("/me", response_model=UserResponse)
async def me(user: UserInDB = Depends(get_current_user)):
    return UserResponse(
        id=user.id, email=user.email, name=user.name,
        plan=user.plan, createdAt=user.created_at.isoformat()
    )
