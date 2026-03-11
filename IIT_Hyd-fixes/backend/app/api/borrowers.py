from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.borrower import Borrower, FinancialMetrics, RiskModelOutput
from app.schemas.borrower import (
    Borrower as BorrowerSchema,
    BorrowerDetail,
    BorrowerCreate
)

router = APIRouter()

@router.get("/", response_model=List[BorrowerSchema])
def get_borrowers(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all borrowers"""
    borrowers = db.query(Borrower).offset(skip).limit(limit).all()
    return borrowers

@router.get("/{borrower_id}", response_model=BorrowerDetail)
def get_borrower(borrower_id: str, db: Session = Depends(get_db)):
    """Get borrower by ID with full details"""
    borrower = db.query(Borrower).filter(Borrower.id == borrower_id).first()
    if not borrower:
        raise HTTPException(status_code=404, detail="Borrower not found")
    return borrower

@router.post("/", response_model=BorrowerSchema)
def create_borrower(borrower: BorrowerCreate, db: Session = Depends(get_db)):
    """Create new borrower"""
    db_borrower = Borrower(**borrower.dict())
    db.add(db_borrower)
    db.commit()
    db.refresh(db_borrower)
    return db_borrower
