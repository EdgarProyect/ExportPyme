from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import schemas, services
from ..database import get_db
from .auth import get_current_user

router = APIRouter()

@router.get("/", response_model=List[schemas.Export])
def read_exports(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_user)
):
    exports = services.get_exports(db, user_id=current_user.id, skip=skip, limit=limit)
    return exports

@router.post("/", response_model=schemas.Export)
def create_export(
    export: schemas.ExportCreate,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_user)
):
    # Verificar que todos los productos pertenecen al usuario
    for item in export.items:
        product = services.get_product(db, product_id=item.product_id, user_id=current_user.id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
    
    return services.create_export(db=db, export=export, user_id=current_user.id)

@router.get("/{export_id}", response_model=schemas.Export)
def read_export(
    export_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_user)
):
    db_export = services.get_export(db, export_id=export_id, user_id=current_user.id)
    if db_export is None:
        raise HTTPException(status_code=404, detail="Export not found")
    return db_export

@router.put("/{export_id}", response_model=schemas.Export)
def update_export(
    export_id: int,
    export: schemas.ExportUpdate,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_user)
):
    db_export = services.update_export(db, export_id=export_id, export=export, user_id=current_user.id)
    if db_export is None:
        raise HTTPException(status_code=404, detail="Export not found")
    return db_export