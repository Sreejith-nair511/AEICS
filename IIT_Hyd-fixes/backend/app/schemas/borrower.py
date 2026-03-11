from pydantic import BaseModel, Field
from typing import Optional, Dict
from datetime import datetime

class FinancialMetricsBase(BaseModel):
    fiscal_year: int
    revenue: float = Field(gt=0)
    ebitda: float
    net_income: Optional[float] = None
    total_debt: float = Field(ge=0)
    equity: float = Field(gt=0)
    cash_flow: Optional[float] = None
    current_assets: Optional[float] = None
    current_liabilities: Optional[float] = None
    interest_expense: Optional[float] = None

class FinancialMetricsCreate(FinancialMetricsBase):
    pass

class FinancialMetrics(FinancialMetricsBase):
    id: int
    borrower_id: str
    dscr: Optional[float] = None
    debt_equity_ratio: Optional[float] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class RiskModelOutputBase(BaseModel):
    pd: float = Field(ge=0, le=100)
    lgd: float = Field(ge=0, le=100)
    ead: float = Field(ge=0)
    expected_loss: float = Field(ge=0)
    risk_rating: str
    recommended_limit: float = Field(ge=0)
    risk_premium: float = Field(ge=0)
    model_version: str
    shap_values: Optional[Dict[str, float]] = None

class RiskModelOutput(RiskModelOutputBase):
    id: int
    borrower_id: str
    timestamp: datetime
    
    class Config:
        from_attributes = True

class BorrowerBase(BaseModel):
    company_name: str
    industry: str
    jurisdiction: str = "India"

class BorrowerCreate(BorrowerBase):
    id: str

class Borrower(BorrowerBase):
    id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class BorrowerDetail(Borrower):
    financial_metrics: list[FinancialMetrics] = []
    risk_outputs: list[RiskModelOutput] = []

class StressScenarioInput(BaseModel):
    revenue_shock: float = Field(ge=-100, le=100, description="Revenue change in %")
    margin_shock: float = Field(ge=-100, le=100, description="EBITDA margin change in %")
    interest_shock: float = Field(ge=-100, le=500, description="Interest rate increase in %")

class StressScenarioOutput(BaseModel):
    scenario_name: str
    revenue_shock: float
    margin_shock: float
    interest_shock: float
    stressed_pd: float
    stressed_limit: float
    stressed_expected_loss: float
    stressed_dscr: Optional[float] = None
    
    class Config:
        from_attributes = True
