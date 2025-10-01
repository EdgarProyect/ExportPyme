from sqlalchemy.orm import Session
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
import os
from . import models, schemas

# Configuración de seguridad
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

# Funciones de autenticación
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# Servicios de Usuario
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        username=user.username,
        hashed_password=hashed_password,
        full_name=user.full_name,
        company_name=user.company_name,
        phone=user.phone
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, username: str, password: str):
    user = get_user_by_username(db, username)
    if not user:
        return False
    if not verify_password(password, user.hashed_password):
        return False
    return user

# Servicios de Producto
def get_products(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Product).filter(
        models.Product.owner_id == user_id,
        models.Product.is_active == True
    ).offset(skip).limit(limit).all()

def get_product(db: Session, product_id: int, user_id: int):
    return db.query(models.Product).filter(
        models.Product.id == product_id,
        models.Product.owner_id == user_id
    ).first()

def create_product(db: Session, product: schemas.ProductCreate, user_id: int):
    db_product = models.Product(**product.dict(), owner_id=user_id)
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product: schemas.ProductUpdate, user_id: int):
    db_product = get_product(db, product_id, user_id)
    if db_product:
        update_data = product.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_product, field, value)
        db.commit()
        db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int, user_id: int):
    db_product = get_product(db, product_id, user_id)
    if db_product:
        db_product.is_active = False
        db.commit()
    return db_product

# Servicios de Exportación
def generate_export_number():
    """Genera un número único de exportación"""
    from datetime import datetime
    import random
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    random_num = random.randint(1000, 9999)
    return f"EXP-{timestamp}-{random_num}"

def get_exports(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Export).filter(
        models.Export.user_id == user_id
    ).offset(skip).limit(limit).all()

def get_export(db: Session, export_id: int, user_id: int):
    return db.query(models.Export).filter(
        models.Export.id == export_id,
        models.Export.user_id == user_id
    ).first()

def create_export(db: Session, export: schemas.ExportCreate, user_id: int):
    # Calcular el valor total
    total_value = 0
    for item in export.items:
        total_value += item.quantity * item.unit_price
    
    # Crear la exportación
    db_export = models.Export(
        export_number=generate_export_number(),
        destination_country=export.destination_country,
        destination_port=export.destination_port,
        shipping_method=export.shipping_method,
        incoterm=export.incoterm,
        total_value=total_value,
        currency=export.currency,
        export_date=export.export_date,
        estimated_delivery=export.estimated_delivery,
        notes=export.notes,
        user_id=user_id
    )
    db.add(db_export)
    db.commit()
    db.refresh(db_export)
    
    # Crear los items de exportación
    for item in export.items:
        db_item = models.ExportItem(
            export_id=db_export.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
            total_price=item.quantity * item.unit_price
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_export)
    return db_export

def update_export(db: Session, export_id: int, export: schemas.ExportUpdate, user_id: int):
    db_export = get_export(db, export_id, user_id)
    if db_export:
        update_data = export.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_export, field, value)
        db.commit()
        db.refresh(db_export)
    return db_export