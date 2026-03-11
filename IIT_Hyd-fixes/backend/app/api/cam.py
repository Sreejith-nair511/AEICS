from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict
from app.database import get_db
from app.models.borrower import Borrower, FinancialMetrics, RiskModelOutput
from app.services.cam_generator import CAMGenerator
from app.services.stress_testing import StressTestingEngine

router = APIRouter()

@router.get("/{borrower_id}", response_model=Dict)
def generate_cam(borrower_id: str, db: Session = Depends(get_db)):
    """
    Generate Credit Appraisal Memorandum for a borrower.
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
    
    # Get latest risk assessment
    risk_output = db.query(RiskModelOutput).filter(
        RiskModelOutput.borrower_id == borrower_id
    ).order_by(RiskModelOutput.timestamp.desc()).first()
    
    if not risk_output:
        raise HTTPException(status_code=400, detail="No risk assessment available. Run underwriting first.")
    
    # Run stress scenarios
    current_exposure = risk_output.ead
    stress_results = StressTestingEngine.run_predefined_scenarios(
        revenue=financials.revenue,
        ebitda=financials.ebitda,
        total_debt=financials.total_debt,
        equity=financials.equity,
        cash_flow=financials.cash_flow or financials.ebitda * 0.7,
        interest_expense=financials.interest_expense or financials.total_debt * 0.08,
        industry=borrower.industry,
        current_exposure=current_exposure
    )
    
    # Prepare data for CAM
    borrower_dict = {
        'id': borrower.id,
        'company_name': borrower.company_name,
        'industry': borrower.industry,
        'jurisdiction': borrower.jurisdiction
    }
    
    financials_dict = {
        'revenue': financials.revenue,
        'ebitda': financials.ebitda,
        'total_debt': financials.total_debt,
        'equity': financials.equity,
        'cash_flow': financials.cash_flow or financials.ebitda * 0.7,
        'interest_expense': financials.interest_expense or financials.total_debt * 0.08
    }
    
    risk_dict = {
        'pd': risk_output.pd,
        'lgd': risk_output.lgd,
        'ead': risk_output.ead,
        'expected_loss': risk_output.expected_loss,
        'risk_rating': risk_output.risk_rating,
        'recommended_limit': risk_output.recommended_limit,
        'risk_premium': risk_output.risk_premium,
        'model_version': risk_output.model_version,
        'shap_values': risk_output.shap_values
    }
    
    # Generate CAM
    cam = CAMGenerator.generate_cam(
        borrower=borrower_dict,
        financials=financials_dict,
        risk_assessment=risk_dict,
        stress_results=stress_results
    )
    
    return cam
