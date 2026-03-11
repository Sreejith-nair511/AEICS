from typing import Dict
from app.services.risk_engine import RiskEngine

class StressTestingEngine:
    """
    Stress testing engine for scenario analysis.
    """
    
    @staticmethod
    def apply_stress_scenario(
        revenue: float,
        ebitda: float,
        total_debt: float,
        equity: float,
        cash_flow: float,
        interest_expense: float,
        industry: str,
        current_exposure: float,
        revenue_shock: float,
        margin_shock: float,
        interest_shock: float
    ) -> Dict:
        """
        Apply stress scenario and recalculate risk metrics.
        
        Args:
            revenue_shock: % change in revenue (e.g., -15 for 15% decline)
            margin_shock: % point change in EBITDA margin (e.g., -5 for 5pp compression)
            interest_shock: % increase in interest rate (e.g., 200 for 200bps increase)
        """
        
        # Apply revenue shock
        stressed_revenue = revenue * (1 + revenue_shock / 100)
        
        # Calculate current EBITDA margin
        current_margin = (ebitda / revenue * 100) if revenue > 0 else 0
        
        # Apply margin shock
        stressed_margin = current_margin + margin_shock
        stressed_margin = max(stressed_margin, 0)  # Cannot be negative
        
        # Calculate stressed EBITDA
        stressed_ebitda = stressed_revenue * (stressed_margin / 100)
        
        # Apply interest rate shock
        stressed_interest_expense = interest_expense * (1 + interest_shock / 100)
        
        # Adjust cash flow proportionally
        cash_flow_ratio = cash_flow / ebitda if ebitda > 0 else 0.6
        stressed_cash_flow = stressed_ebitda * cash_flow_ratio
        
        # Calculate stressed DSCR
        stressed_dscr = (stressed_ebitda / stressed_interest_expense) if stressed_interest_expense > 0 else 5.0
        
        # Run risk assessment with stressed values
        assessment = RiskEngine.run_full_assessment(
            borrower_id="stress_test",
            revenue=stressed_revenue,
            ebitda=stressed_ebitda,
            total_debt=total_debt,
            equity=equity,
            cash_flow=stressed_cash_flow,
            interest_expense=stressed_interest_expense,
            industry=industry,
            current_exposure=current_exposure
        )
        
        return {
            'stressed_revenue': round(stressed_revenue, 2),
            'stressed_ebitda': round(stressed_ebitda, 2),
            'stressed_margin': round(stressed_margin, 2),
            'stressed_dscr': round(stressed_dscr, 2),
            'stressed_pd': assessment['pd'],
            'stressed_lgd': assessment['lgd'],
            'stressed_ead': assessment['ead'],
            'stressed_expected_loss': assessment['expected_loss'],
            'stressed_risk_rating': assessment['risk_rating'],
            'stressed_limit': assessment['recommended_limit'],
            'stressed_risk_premium': assessment['risk_premium']
        }
    
    @staticmethod
    def run_predefined_scenarios(
        revenue: float,
        ebitda: float,
        total_debt: float,
        equity: float,
        cash_flow: float,
        interest_expense: float,
        industry: str,
        current_exposure: float
    ) -> Dict[str, Dict]:
        """
        Run predefined stress scenarios.
        """
        
        scenarios = {
            'Mild Recession': {
                'revenue_shock': -10,
                'margin_shock': -2,
                'interest_shock': 100
            },
            'Severe Recession': {
                'revenue_shock': -25,
                'margin_shock': -5,
                'interest_shock': 200
            },
            'Industry Crisis': {
                'revenue_shock': -35,
                'margin_shock': -8,
                'interest_shock': 300
            },
            'Rate Shock Only': {
                'revenue_shock': 0,
                'margin_shock': 0,
                'interest_shock': 400
            }
        }
        
        results = {}
        for scenario_name, shocks in scenarios.items():
            result = StressTestingEngine.apply_stress_scenario(
                revenue, ebitda, total_debt, equity, cash_flow, interest_expense,
                industry, current_exposure,
                shocks['revenue_shock'],
                shocks['margin_shock'],
                shocks['interest_shock']
            )
            result['scenario_name'] = scenario_name
            result['revenue_shock'] = shocks['revenue_shock']
            result['margin_shock'] = shocks['margin_shock']
            result['interest_shock'] = shocks['interest_shock']
            results[scenario_name] = result
        
        return results
