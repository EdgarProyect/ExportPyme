from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
import os
from dotenv import load_dotenv

from . import models, schemas, services
from .routes import auth, products, exports, users
from .database import SessionLocal, engine, get_db

# Cargar variables de entorno
load_dotenv()

# Crear las tablas
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ExportPyme API",
    description="API para gestión de exportaciones de PyMEs",
    version="1.0.0"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:19006"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(users.router, prefix="/api/users", tags=["users"])
app.include_router(products.router, prefix="/api/products", tags=["products"])
app.include_router(exports.router, prefix="/api/exports", tags=["exports"])

@app.get("/")
async def root():
    return {"message": "ExportPyme API - Sistema de gestión de exportaciones"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now()}