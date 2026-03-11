from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class Borrower(Base):
    __tablename__ = "borrowers"
    
    id = Column(String, primary_key=True, index=True)
    company_name = Column(String, nullable=False, index=True)
    industry = Column(String, nullable=False, index=True)
    jurisdiction = Column(String, default="India")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    financial_metrics = relationship("FinancialMetrics", back_populates="borrower", cascade="all, delete-orphan")
    risk_outputs = relationship("RiskModelOutput", back_populates="borrower", cascade="all, delete-orphan")
    stress_scenarios = relationship("StressScenario", back_populates="borrower", cascade="all, delete-orphan")

class FinancialMetrics(Base):
    __tablename__ = "financial_metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    borrower_id = Column(String, ForeignKey("borrowers.id"), nullable=False)
    fiscal_year = Column(Integer, nullable=False)
    revenue = Column(Float, nullable=False)
    ebitda = Column(Float, nullable=False)
    net_income = Column(Float)
    total_debt = Column(Float, nullable=False)
    equity = Column(Float, nullable=False)
    cash_flow = Column(Float)
    current_assets = Column(Float)
    current_liabilities = Column(Float)
    interest_expense = Column(Float)
    dscr = Column(Float)
    debt_equity_ratio = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    borrower = relationship("Borrower", back_populates="financial_metrics")

class RiskModelOutput(Base):
    __tablename__ = "risk_model_outputs"
    
    id = Column(Integer, primary_key=True, index=True)
    borrower_id = Column(String, ForeignKey("borrowers.id"), nullable=False, index=True)
    pd = Column(Float, nullable=False)
    lgd = Column(Float, nullable=False)
    ead = Column(Float, nullable=False)
    expected_loss = Column(Float, nullable=False)
    risk_rating = Column(String, nullable=False)
    recommended_limit = Column(Float, nullable=False)
    risk_premium = Column(Float, nullable=False)
    model_version = Column(String, nullable=False)
    shap_values = Column(JSON)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    borrower = relationship("Borrower", back_populates="risk_outputs")

class StressScenario(Base):
    __tablename__ = "stress_scenarios"
    
    id = Column(Integer, primary_key=True, index=True)
    borrower_id = Column(String, ForeignKey("borrowers.id"), nullable=False)
    scenario_name = Column(String, nullable=False)
    revenue_shock = Column(Float, nullable=False)
    margin_shock = Column(Float, nullable=False)
    interest_shock = Column(Float, nullable=False)
    stressed_pd = Column(Float, nullable=False)
    stressed_limit = Column(Float, nullable=False)
    stressed_expected_loss = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    borrower = relationship("Borrower", back_populates="stress_scenarios")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String, nullable=False)
    entity_type = Column(String, nullable=False)
    entity_id = Column(String, nullable=False)
    model_version = Column(String)
    user = Column(String, default="system")
    details = Column(JSON)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
