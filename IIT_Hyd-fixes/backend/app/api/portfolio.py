from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Dict
from app.database import get_db
from app.models.borrower import Borrower, RiskModelOutput

router = APIRouter()

@router.get("/summary", response_model=Dict)
def get_portfolio_summary(db: Session = Depends(get_db)):
    """
    Get portfolio-level summary metrics.
    """
    # Get latest risk outputs for each borrower
    subquery = db.query(
        RiskModelOutput.borrower_id,
        func.max(RiskModelOutput.timestamp).label('max_timestamp')
    ).group_by(RiskModelOutput.borrower_id).subquery()
    
    latest_risks = db.query(RiskModelOutput).join(
        subquery,
        (RiskModelOutput.borrower_id == subquery.c.borrower_id) &
        (RiskModelOutput.timestamp == subquery.c.max_timestamp)
    ).all()
    
    if not latest_risks:
        return {
            "total_exposure": 0,
            "weighted_pd": 0,
            "expected_loss": 0,
            "borrower_count": 0,
            "rating_distribution": {}
        }
    
    # Calculate portfolio metrics
    total_ead = sum(r.ead for r in latest_risks)
    weighted_pd = sum(r.pd * r.ead for r in latest_risks) / total_ead if total_ead > 0 else 0
    total_el = sum(r.expected_loss for r in latest_risks)
    
    # Rating distribution
    rating_dist = {}
    for risk in latest_risks:
        rating = risk.risk_rating
        rating_dist[rating] = rating_dist.get(rating, 0) + 1
    
    # Industry exposure
    industry_exposure = {}
    for risk in latest_risks:
        borrower = db.query(Borrower).filter(Borrower.id == risk.borrower_id).first()
        if borrower:
            industry = borrower.industry
            industry_exposure[industry] = industry_exposure.get(industry, 0) + risk.ead
    
    return {
        "total_exposure": round(total_ead, 2),
        "weighted_pd": round(weighted_pd, 2),
        "expected_loss": round(total_el, 2),
        "borrower_count": len(latest_risks),
        "rating_distribution": rating_dist,
        "industry_exposure": industry_exposure,
        "capital_utilization": round((total_ead / 500) * 100, 2)  # Assuming 500M capital
    }
