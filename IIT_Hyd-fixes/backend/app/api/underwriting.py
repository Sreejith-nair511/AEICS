from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.borrower import Borrower, FinancialMetrics, RiskModelOutput, AuditLog
from app.schemas.borrower import RiskModelOutput as RiskModelOutputSchema
from app.services.risk_engine import RiskEngine
from datetime import datetime

router = APIRouter()

@router.post("/{borrower_id}", response_model=RiskModelOutputSchema)
def run_underwriting(borrower_id: str, db: Session = Depends(get_db)):
    """
    Run complete underwriting assessment for a borrower.
    """
    # Get borrower
    borrower = db.query(Borrower).filter(Borrower.id == borrower_id).first()
    if not borrower:
        raise HTTPException(status_code=404, detail="Borrower not found")
    
    # Get latest financials
    financials = db.query(FinancialMetrics).filter(
        FinancialMetrics.borrower_id == borrower_id
    ).order_by(FinancialMetrics.fiscal_year.desc()).first()
    
    if not financials:
        raise HTTPException(status_code=400, detail="No financial data available")
    
    # Get current exposure (from latest risk output or default)
    latest_risk = db.query(RiskModelOutput).filter(
        RiskModelOutput.borrower_id == borrower_id
    ).order_by(RiskModelOutput.timestamp.desc()).first()
    
    current_exposure = latest_risk.ead if latest_risk else financials.revenue * 0.1
    
    # Run risk assessment
    assessment = RiskEngine.run_full_assessment(
        borrower_id=borrower_id,
        revenue=financials.revenue,
        ebitda=financials.ebitda,
        total_debt=financials.total_debt,
        equity=financials.equity,
        cash_flow=financials.cash_flow or financials.ebitda * 0.7,
        interest_expense=financials.interest_expense or financials.total_debt * 0.08,
        industry=borrower.industry,
        current_exposure=current_exposure
    )
    
    # Save risk output
    risk_output = RiskModelOutput(**assessment)
    db.add(risk_output)
    
    # Create audit log
    audit = AuditLog(
        action="underwriting_assessment",
        entity_type="borrower",
        entity_id=borrower_id,
        model_version=assessment['model_version'],
        details={"pd": assessment['pd'], "risk_rating": assessment['risk_rating']}
    )
    db.add(audit)
    
    db.commit()
    db.refresh(risk_output)
    
    return risk_output
