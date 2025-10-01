from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    phone: Optional[str] = None

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Product Schemas
class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    price: float
    currency: str = "USD"
    weight: Optional[float] = None
    dimensions: Optional[str] = None
    hs_code: Optional[str] = None
    origin_country: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    currency: Optional[str] = None
    weight: Optional[float] = None
    dimensions: Optional[str] = None
    hs_code: Optional[str] = None
    origin_country: Optional[str] = None
    is_active: Optional[bool] = None

class Product(ProductBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    owner_id: int
    
    class Config:
        from_attributes = True

# Export Item Schemas
class ExportItemBase(BaseModel):
    product_id: int
    quantity: int
    unit_price: float

class ExportItemCreate(ExportItemBase):
    pass

class ExportItem(ExportItemBase):
    id: int
    total_price: float
    product: Product
    
    class Config:
        from_attributes = True

# Export Schemas
class ExportBase(BaseModel):
    destination_country: str
    destination_port: Optional[str] = None
    shipping_method: Optional[str] = None
    incoterm: Optional[str] = None
    currency: str = "USD"
    export_date: Optional[datetime] = None
    estimated_delivery: Optional[datetime] = None
    notes: Optional[str] = None

class ExportCreate(ExportBase):
    items: List[ExportItemCreate]

class ExportUpdate(BaseModel):
    destination_country: Optional[str] = None
    destination_port: Optional[str] = None
    shipping_method: Optional[str] = None
    incoterm: Optional[str] = None
    status: Optional[str] = None
    export_date: Optional[datetime] = None
    estimated_delivery: Optional[datetime] = None
    notes: Optional[str] = None

class Export(ExportBase):
    id: int
    export_number: str
    total_value: float
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    user_id: int
    items: List[ExportItem] = []
    
    class Config:
        from_attributes = True

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None