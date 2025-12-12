from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta, timezone
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'sweet-shop-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="Sweet Shop Management API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# =============== MODELS ===============

class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str
    is_admin: bool = False

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    is_admin: bool = False
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

class SweetBase(BaseModel):
    name: str
    category: str
    price: float = Field(..., gt=0)
    quantity: int = Field(..., ge=0)
    description: Optional[str] = None
    image_url: Optional[str] = None

class SweetCreate(SweetBase):
    pass

class SweetUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    quantity: Optional[int] = Field(None, ge=0)
    description: Optional[str] = None
    image_url: Optional[str] = None

class Sweet(SweetBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    created_at: str
    updated_at: str

class PurchaseRequest(BaseModel):
    quantity: int = Field(..., gt=0)

class RestockRequest(BaseModel):
    quantity: int = Field(..., gt=0)

class MessageResponse(BaseModel):
    message: str

# =============== UTILITIES ===============

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise credentials_exception
    return user

async def get_admin_user(current_user: dict = Depends(get_current_user)) -> dict:
    if not current_user.get("is_admin", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )
    return current_user

# =============== AUTH ENDPOINTS ===============

@api_router.post("/auth/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_input: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_input.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if this is the first user (make them admin)
    user_count = await db.users.count_documents({})
    is_admin = user_count == 0 or user_input.is_admin
    
    # Create user
    from uuid import uuid4
    user_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        "id": user_id,
        "email": user_input.email,
        "name": user_input.name,
        "password_hash": get_password_hash(user_input.password),
        "is_admin": is_admin,
        "created_at": now
    }
    
    await db.users.insert_one(user_doc)
    
    # Generate token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_id}, expires_delta=access_token_expires
    )
    
    user_response = User(
        id=user_id,
        email=user_input.email,
        name=user_input.name,
        is_admin=is_admin,
        created_at=now
    )
    
    return TokenResponse(access_token=access_token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_input: UserLogin):
    # Find user
    user = await db.users.find_one({"email": user_input.email}, {"_id": 0})
    if not user or not verify_password(user_input.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Generate token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["id"]}, expires_delta=access_token_expires
    )
    
    user_response = User(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        is_admin=user.get("is_admin", False),
        created_at=user["created_at"]
    )
    
    return TokenResponse(access_token=access_token, user=user_response)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    return User(
        id=current_user["id"],
        email=current_user["email"],
        name=current_user["name"],
        is_admin=current_user.get("is_admin", False),
        created_at=current_user["created_at"]
    )

# =============== SWEETS ENDPOINTS ===============

@api_router.post("/sweets", response_model=Sweet, status_code=status.HTTP_201_CREATED)
async def create_sweet(sweet_input: SweetCreate, current_user: dict = Depends(get_admin_user)):
    from uuid import uuid4
    sweet_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    sweet_doc = {
        "id": sweet_id,
        **sweet_input.model_dump(),
        "created_at": now,
        "updated_at": now
    }
    
    await db.sweets.insert_one(sweet_doc)
    
    return Sweet(**{k: v for k, v in sweet_doc.items() if k != '_id'})

@api_router.get("/sweets", response_model=List[Sweet])
async def get_sweets(current_user: dict = Depends(get_current_user)):
    sweets = await db.sweets.find({}, {"_id": 0}).to_list(1000)
    return [Sweet(**sweet) for sweet in sweets]

@api_router.get("/sweets/search", response_model=List[Sweet])
async def search_sweets(
    name: Optional[str] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    
    if name:
        query["name"] = {"$regex": name, "$options": "i"}
    if category:
        query["category"] = {"$regex": category, "$options": "i"}
    if min_price is not None or max_price is not None:
        price_query = {}
        if min_price is not None:
            price_query["$gte"] = min_price
        if max_price is not None:
            price_query["$lte"] = max_price
        query["price"] = price_query
    
    sweets = await db.sweets.find(query, {"_id": 0}).to_list(1000)
    return [Sweet(**sweet) for sweet in sweets]

@api_router.get("/sweets/{sweet_id}", response_model=Sweet)
async def get_sweet(sweet_id: str, current_user: dict = Depends(get_current_user)):
    sweet = await db.sweets.find_one({"id": sweet_id}, {"_id": 0})
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")
    return Sweet(**sweet)

@api_router.put("/sweets/{sweet_id}", response_model=Sweet)
async def update_sweet(
    sweet_id: str,
    sweet_update: SweetUpdate,
    current_user: dict = Depends(get_admin_user)
):
    sweet = await db.sweets.find_one({"id": sweet_id}, {"_id": 0})
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")
    
    update_data = {k: v for k, v in sweet_update.model_dump().items() if v is not None}
    if not update_data:
        return Sweet(**sweet)
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.sweets.update_one({"id": sweet_id}, {"$set": update_data})
    
    updated_sweet = await db.sweets.find_one({"id": sweet_id}, {"_id": 0})
    return Sweet(**updated_sweet)

@api_router.delete("/sweets/{sweet_id}", response_model=MessageResponse)
async def delete_sweet(sweet_id: str, current_user: dict = Depends(get_admin_user)):
    result = await db.sweets.delete_one({"id": sweet_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sweet not found")
    return MessageResponse(message="Sweet deleted successfully")

# =============== INVENTORY ENDPOINTS ===============

@api_router.post("/sweets/{sweet_id}/purchase", response_model=Sweet)
async def purchase_sweet(
    sweet_id: str,
    purchase: PurchaseRequest,
    current_user: dict = Depends(get_current_user)
):
    sweet = await db.sweets.find_one({"id": sweet_id}, {"_id": 0})
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")
    
    if sweet["quantity"] < purchase.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient stock. Available: {sweet['quantity']}"
        )
    
    new_quantity = sweet["quantity"] - purchase.quantity
    now = datetime.now(timezone.utc).isoformat()
    
    await db.sweets.update_one(
        {"id": sweet_id},
        {"$set": {"quantity": new_quantity, "updated_at": now}}
    )
    
    updated_sweet = await db.sweets.find_one({"id": sweet_id}, {"_id": 0})
    return Sweet(**updated_sweet)

@api_router.post("/sweets/{sweet_id}/restock", response_model=Sweet)
async def restock_sweet(
    sweet_id: str,
    restock: RestockRequest,
    current_user: dict = Depends(get_admin_user)
):
    sweet = await db.sweets.find_one({"id": sweet_id}, {"_id": 0})
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")
    
    new_quantity = sweet["quantity"] + restock.quantity
    now = datetime.now(timezone.utc).isoformat()
    
    await db.sweets.update_one(
        {"id": sweet_id},
        {"$set": {"quantity": new_quantity, "updated_at": now}}
    )
    
    updated_sweet = await db.sweets.find_one({"id": sweet_id}, {"_id": 0})
    return Sweet(**updated_sweet)

# =============== ROOT ENDPOINT ===============

@api_router.get("/")
async def root():
    return {"message": "Sweet Shop Management API", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
