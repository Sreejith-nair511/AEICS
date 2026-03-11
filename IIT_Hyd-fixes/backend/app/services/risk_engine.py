import numpy as np
from typing import Dict, Tuple
import os

MODEL_VERSION = os.getenv("MODEL_VERSION", "v2.1")

class RiskEngine:
    """
    Production-grade risk engine for credit decisioning.
    Implements PD, LGD, EAD, and Expected Loss calculations.
    """
    
    # Risk rating thresholds (PD %)
    RATING_THRESHOLDS = {
        'AAA': (0.0, 0.5),
        'AA': (0.5, 1.5),
        'A': (1.5, 3.0),
        'BBB': (3.0, 5.0),
        'BB': (5.0, 10.0),
        'B': (10.0, 20.0),
        'C': (20.0, 100.0)
    }
    
    # Base LGD by industry (%)
    INDUSTRY_LGD = {
        'Technology': 55.0,
        'Healthcare': 40.0,
        'Financial Services': 35.0,
        'Manufacturing': 45.0,
        'Retail': 50.0,
        'Energy': 42.0,
        'Real Estate': 38.0
    }
    
    @staticmethod
    def calculate_pd(
        revenue: float,
        ebitda: float,
        total_debt: float,
        equity: float,
        cash_flow: float,
        interest_expense: float,
        industry: str
    ) -> Tuple[float, Dict[str, float]]:
        """
        Calculate Probability of Default using logistic regression approach.
        Returns: (PD%, SHAP-like feature contributions)
        """
        
        # Calculate financial ratios
        debt_equity = total_debt / equity if equity > 0 else 10.0
        ebitda_margin = (ebitda / revenue * 100) if revenue > 0 else 0.0
        dscr = (ebitda / interest_expense) if interest_expense > 0 else 5.0
        leverage = total_debt / ebitda if ebitda > 0 else 10.0
        
        # Feature contributions (simplified SHAP-like values)
        features = {
            'Leverage Ratio': min(leverage * 0.8, 15.0),
            'Debt/Equity': min(debt_equity * 0.6, 12.0),
            'DSCR': max(0, (2.0 - dscr) * 3.0),
            'EBITDA Margin': max(0, (15.0 - ebitda_margin) * 0.3),
            'Cash Flow': max(0, (0.1 * revenue - cash_flow) / revenue * 10) if revenue > 0 else 5.0
        }
        
        # Industry risk adjustment
        industry_risk = {
            'Technology': 1.2,
            'Retail': 1.5,
            'Manufacturing': 1.3,
            'Healthcare': 0.9,
            'Financial Services': 0.8,
            'Energy': 1.4,
            'Real Estate': 1.1
        }
        
        base_pd = sum(features.values()) * industry_risk.get(industry, 1.0)
        
        # Apply logistic transformation to bound between 0-100
        pd = 100 / (1 + np.exp(-0.15 * (base_pd - 10)))
        
        # Normalize feature contributions to sum to PD
        total_contrib = sum(features.values())
        if total_contrib > 0:
            shap_values = {k: (v / total_contrib) * pd for k, v in features.items()}
        else:
            shap_values = features
        
        return round(pd, 2), shap_values
    
    @staticmethod
    def calculate_lgd(industry: str, collateral_coverage: float = 0.7) -> float:
        """
        Calculate Loss Given Default.
        Returns: LGD%
        """
        base_lgd = RiskEngine.INDUSTRY_LGD.get(industry, 45.0)
        
        # Adjust for collateral coverage
        adjusted_lgd = base_lgd * (1 - collateral_coverage * 0.3)
        
        return round(adjusted_lgd, 2)
    
    @staticmethod
    def calculate_ead(exposure: float, utilization: float = 0.85) -> float:
        """
        Calculate Exposure at Default.
        Returns: EAD in millions
        """
        return round(exposure * utilization, 2)
    
    @staticmethod
    def calculate_expected_loss(pd: float, lgd: float, ead: float) -> float:
        """
        Calculate Expected Loss.
        EL = PD × LGD × EAD
        Returns: Expected Loss in millions
        """
        el = (pd / 100) * (lgd / 100) * ead
        return round(el, 4)
    
    @staticmethod
    def get_risk_rating(pd: float) -> str:
        """
        Map PD to risk rating.
        """
        for rating, (low, high) in RiskEngine.RATING_THRESHOLDS.items():
            if low <= pd < high:
                return rating
        return 'C'
    
    @staticmethod
    def calculate_recommended_limit(
        revenue: float,
        ebitda: float,
        pd: float,
        current_exposure: float
    ) -> float:
        """
        Calculate optimal credit limit using risk-adjusted approach.
        """
        # Base limit: 15% of revenue or 3x EBITDA, whichever is lower
        revenue_based = revenue * 0.15
        ebitda_based = ebitda * 3.0
        base_limit = min(revenue_based, ebitda_based)
        
        # Risk adjustment factor
        if pd < 2.0:
            risk_factor = 1.2
        elif pd < 4.0:
            risk_factor = 1.0
        elif pd < 7.0:
            risk_factor = 0.8
        else:
            risk_factor = 0.6
        
        recommended = base_limit * risk_factor
        
        # Ensure minimum 10% increase from current exposure
        recommended = max(recommended, current_exposure * 1.1)
        
        return round(recommended, 2)
    
    @staticmethod
    def calculate_risk_premium(pd: float, lgd: float, base_rate: float = 4.0) -> float:
        """
        Calculate risk-adjusted interest rate premium.
        """
        # Expected loss rate
        el_rate = (pd / 100) * (lgd / 100) * 100
        
        # Add buffer for capital cost and profit margin
        premium = el_rate * 2.5 + (pd / 100) * 50
        
        total_rate = base_rate + premium
        
        return round(total_rate, 2)
    
    @staticmethod
    def run_full_assessment(
        borrower_id: str,
        revenue: float,
        ebitda: float,
        total_debt: float,
        equity: float,
        cash_flow: float,
        interest_expense: float,
        industry: str,
        current_exposure: float
    ) -> Dict:
        """
        Run complete risk assessment.
        """
        # Calculate PD
        pd, shap_values = RiskEngine.calculate_pd(
            revenue, ebitda, total_debt, equity, cash_flow, interest_expense, industry
        )
        
        # Calculate LGD
        lgd = RiskEngine.calculate_lgd(industry)
        
        # Calculate EAD
        ead = RiskEngine.calculate_ead(current_exposure)
        
        # Calculate Expected Loss
        expected_loss = RiskEngine.calculate_expected_loss(pd, lgd, ead)
        
        # Get risk rating
        risk_rating = RiskEngine.get_risk_rating(pd)
        
        # Calculate recommended limit
        recommended_limit = RiskEngine.calculate_recommended_limit(
            revenue, ebitda, pd, current_exposure
        )
        
        # Calculate risk premium
        risk_premium = RiskEngine.calculate_risk_premium(pd, lgd)
        
        return {
            'borrower_id': borrower_id,
            'pd': pd,
            'lgd': lgd,
            'ead': ead,
            'expected_loss': expected_loss,
            'risk_rating': risk_rating,
            'recommended_limit': recommended_limit,
            'risk_premium': risk_premium,
            'model_version': MODEL_VERSION,
            'shap_values': shap_values
        }
