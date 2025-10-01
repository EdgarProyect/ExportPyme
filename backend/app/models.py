from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey
from sqlalchemy.relationship import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    company_name = Column(String)
    phone = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relaciones
    products = relationship("Product", back_populates="owner")
    exports = relationship("Export", back_populates="user")

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text)
    category = Column(String)
    price = Column(Float, nullable=False)
    currency = Column(String, default="USD")
    weight = Column(Float)  # en kg
    dimensions = Column(String)  # formato: "largo x ancho x alto"
    hs_code = Column(String)  # Código arancelario
    origin_country = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Foreign Key
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    # Relaciones
    owner = relationship("User", back_populates="products")
    export_items = relationship("ExportItem", back_populates="product")

class Export(Base):
    __tablename__ = "exports"
    
    id = Column(Integer, primary_key=True, index=True)
    export_number = Column(String, unique=True, nullable=False)
    destination_country = Column(String, nullable=False)
    destination_port = Column(String)
    shipping_method = Column(String)  # Aéreo, Marítimo, Terrestre
    incoterm = Column(String)  # FOB, CIF, EXW, etc.
    total_value = Column(Float, nullable=False)
    currency = Column(String, default="USD")
    status = Column(String, default="draft")  # draft, confirmed, shipped, delivered
    export_date = Column(DateTime)
    estimated_delivery = Column(DateTime)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Foreign Key
    user_id = Column(Integer, ForeignKey("users.id"))
    
    # Relaciones
    user = relationship("User", back_populates="exports")
    items = relationship("ExportItem", back_populates="export")

class ExportItem(Base):
    __tablename__ = "export_items"
    
    id = Column(Integer, primary_key=True, index=True)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)
    
    # Foreign Keys
    export_id = Column(Integer, ForeignKey("exports.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    
    # Relaciones
    export = relationship("Export", back_populates="items")
    product = relationship("Product", back_populates="export_items")