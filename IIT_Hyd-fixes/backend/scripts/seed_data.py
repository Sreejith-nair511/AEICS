"""
Seed script to populate database with sample borrower data.
Run: python scripts/seed_data.py
"""

from app.database import SessionLocal, engine, Base
from app.models.borrower import Borrower, FinancialMetrics, RiskModelOutput
from app.services.risk_engine import RiskEngine
from datetime import datetime
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def seed_database():
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # Sample borrowers
        borrowers_data = [
            {
                'id': '1',
                'company_name': 'TechVenture Corp',
                'industry': 'Technology',
                'jurisdiction': 'India',
                'financials': {
                    'fiscal_year': 2024,
                    'revenue': 325.0,
                    'ebitda': 89.5,
                    'net_income': 52.3,
                    'total_debt': 120.0,
                    'equity': 280.0,
                    'cash_flow': 75.0,
                    'current_assets': 180.0,
                    'current_liabilities': 95.0,
                    'interest_expense': 9.6
                }
            },
            {
                'id': '2',
                'company_name': 'RetailChain Inc',
                'industry': 'Retail',
                'jurisdiction': 'India',
                'financials': {
                    'fiscal_year': 2024,
                    'revenue': 215.0,
                    'ebitda': 32.2,
                    'net_income': 15.8,
                    'total_debt': 95.0,
                    'equity': 150.0,
                    'cash_flow': 28.5,
                    'current_assets': 120.0,
                    'current_liabilities': 75.0,
                    'interest_expense': 7.6
                }
            },
            {
                'id': '3',
                'company_name': 'HealthServe Solutions',
                'industry': 'Healthcare',
                'jurisdiction': 'India',
                'financials': {
                    'fiscal_year': 2024,
                    'revenue': 420.0,
                    'ebitda': 125.6,
                    'net_income': 78.2,
                    'total_debt': 85.0,
                    'equity': 320.0,
                    'cash_flow': 95.0,
                    'current_assets': 220.0,
                    'current_liabilities': 110.0,
                    'interest_expense': 6.8
                }
            },
            {
                'id': '4',
                'company_name': 'Energy Partners LLC',
                'industry': 'Energy',
                'jurisdiction': 'India',
                'financials': {
                    'fiscal_year': 2024,
                    'revenue': 580.0,
                    'ebitda': 165.0,
                    'net_income': 92.5,
                    'total_debt': 240.0,
                    'equity': 450.0,
                    'cash_flow': 125.0,
                    'current_assets': 280.0,
                    'current_liabilities': 145.0,
                    'interest_expense': 19.2
                }
            },
            {
                'id': '5',
                'company_name': 'Manufacturing Global',
                'industry': 'Manufacturing',
                'jurisdiction': 'India',
                'financials': {
                    'fiscal_year': 2024,
                    'revenue': 280.0,
                    'ebitda': 45.0,
                    'net_income': 22.5,
                    'total_debt': 110.0,
                    'equity': 180.0,
                    'cash_flow': 38.0,
                    'current_assets': 150.0,
                    'current_liabilities': 85.0,
                    'interest_expense': 8.8
                }
            },
            {
                'id': '6',
                'company_name': 'Finance Digital Systems',
                'industry': 'Financial Services',
                'jurisdiction': 'India',
                'financials': {
                    'fiscal_year': 2024,
                    'revenue': 450.0,
                    'ebitda': 140.0,
                    'net_income': 88.0,
                    'total_debt': 110.0,
                    'equity': 380.0,
                    'cash_flow': 105.0,
                    'current_assets': 250.0,
                    'current_liabilities': 120.0,
                    'interest_expense': 8.8
                }
            }
        ]
        
        for borrower_data in borrowers_data:
            # Check if borrower exists
            existing = db.query(Borrower).filter(Borrower.id == borrower_data['id']).first()
            if existing:
                print(f"Borrower {borrower_data['company_name']} already exists, skipping...")
                continue
            
            # Create borrower
            borrower = Borrower(
                id=borrower_data['id'],
                company_name=borrower_data['company_name'],
                industry=borrower_data['industry'],
                jurisdiction=borrower_data['jurisdiction']
            )
            db.add(borrower)
            db.flush()
            
            # Create financial metrics
            fin_data = borrower_data['financials']
            financials = FinancialMetrics(
                borrower_id=borrower.id,
                fiscal_year=fin_data['fiscal_year'],
                revenue=fin_data['revenue'],
                ebitda=fin_data['ebitda'],
                net_income=fin_data['net_income'],
                total_debt=fin_data['total_debt'],
                equity=fin_data['equity'],
                cash_flow=fin_data['cash_flow'],
                current_assets=fin_data['current_assets'],
                current_liabilities=fin_data['current_liabilities'],
                interest_expense=fin_data['interest_expense'],
                dscr=fin_data['ebitda'] / fin_data['interest_expense'] if fin_data['interest_expense'] > 0 else 0,
                debt_equity_ratio=fin_data['total_debt'] / fin_data['equity'] if fin_data['equity'] > 0 else 0
            )
            db.add(financials)
            db.flush()
            
            # Run risk assessment
            current_exposure = fin_data['revenue'] * 0.15
            assessment = RiskEngine.run_full_assessment(
                borrower_id=borrower.id,
                revenue=fin_data['revenue'],
                ebitda=fin_data['ebitda'],
                total_debt=fin_data['total_debt'],
                equity=fin_data['equity'],
                cash_flow=fin_data['cash_flow'],
                interest_expense=fin_data['interest_expense'],
                industry=borrower.industry,
                current_exposure=current_exposure
            )
            
            # Create risk output
            risk_output = RiskModelOutput(**assessment)
            db.add(risk_output)
            
            print(f"Created borrower: {borrower.company_name} (Rating: {assessment['risk_rating']}, PD: {assessment['pd']}%)")
        
        db.commit()
        print("\n✓ Database seeded successfully!")
        print(f"Created {len(borrowers_data)} borrowers with financials and risk assessments")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    print("Seeding database...")
    seed_database()
