from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict
from app.database import get_db
from app.models.borrower import Borrower, FinancialMetrics, StressScenario
from app.schemas.borrower import StressScenarioInput, StressScenarioOutput
from app.services.stress_testing import StressTestingEngine

router = APIRouter()

@router.post("/{borrower_id}", response_model=Dict)
def run_stress_test(
    borrower_id: str,
    scenario: StressScenarioInput,
    db: Session = Depends(get_db)
):
    """
    Run stress testing scenario for a borrower.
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
    
    # Determine current exposure
    current_exposure = financials.revenue * 0.15
    
    # Run stress test
    result = StressTestingEngine.apply_stress_scenario(
        revenue=financials.revenue,
        ebitda=financials.ebitda,
        total_debt=financials.total_debt,
        equity=financials.equity,
        cash_flow=financials.cash_flow or financials.ebitda * 0.7,
        interest_expense=financials.interest_expense or financials.total_debt * 0.08,
        industry=borrower.industry,
        current_exposure=current_exposure,
        revenue_shock=scenario.revenue_shock,
        margin_shock=scenario.margin_shock,
        interest_shock=scenario.interest_shock
    )
    
    # Save stress scenario
    stress_record = StressScenario(
        borrower_id=borrower_id,
        scenario_name="Custom",
        revenue_shock=scenario.revenue_shock,
        margin_shock=scenario.margin_shock,
        interest_shock=scenario.interest_shock,
        stressed_pd=result['stressed_pd'],
        stressed_limit=result['stressed_limit'],
        stressed_expected_loss=result['stressed_expected_loss']
    )
    db.add(stress_record)
    db.commit()
    
    return result

@router.get("/{borrower_id}/scenarios", response_model=Dict)
def run_predefined_scenarios(borrower_id: str, db: Session = Depends(get_db)):
    """
    Run predefined stress scenarios for a borrower.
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
    
    current_exposure = financials.revenue * 0.15
    
    # Run predefined scenarios
    results = StressTestingEngine.run_predefined_scenarios(
        revenue=financials.revenue,
        ebitda=financials.ebitda,
        total_debt=financials.total_debt,
        equity=financials.equity,
        cash_flow=financials.cash_flow or financials.ebitda * 0.7,
        interest_expense=financials.interest_expense or financials.total_debt * 0.08,
        industry=borrower.industry,
        current_exposure=current_exposure
    )
    
    return results
