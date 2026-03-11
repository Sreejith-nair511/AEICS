from typing import Dict, List
from datetime import datetime

class CAMGenerator:
    """
    Credit Appraisal Memorandum (CAM) Generator.
    Produces structured CAM documents for credit committees.
    """
    
    @staticmethod
    def generate_cam(
        borrower: Dict,
        financials: Dict,
        risk_assessment: Dict,
        stress_results: Dict
    ) -> Dict:
        """
        Generate structured CAM document.
        """
        
        cam = {
            'metadata': {
                'borrower_id': borrower['id'],
                'company_name': borrower['company_name'],
                'generated_at': datetime.utcnow().isoformat(),
                'model_version': risk_assessment.get('model_version', 'v2.1'),
                'jurisdiction': borrower.get('jurisdiction', 'India')
            },
            
            'executive_summary': CAMGenerator._generate_executive_summary(
                borrower, financials, risk_assessment
            ),
            
            'business_overview': CAMGenerator._generate_business_overview(
                borrower, financials
            ),
            
            'financial_analysis': CAMGenerator._generate_financial_analysis(
                financials, risk_assessment
            ),
            
            'risk_assessment': CAMGenerator._generate_risk_assessment(
                risk_assessment, stress_results
            ),
            
            'facility_structure': CAMGenerator._generate_facility_structure(
                risk_assessment, financials
            ),
            
            'recommendation': CAMGenerator._generate_recommendation(
                risk_assessment, stress_results
            ),
            
            'covenants': CAMGenerator._generate_covenants(
                financials, risk_assessment
            )
        }
        
        return cam
    
    @staticmethod
    def _generate_executive_summary(borrower: Dict, financials: Dict, risk: Dict) -> Dict:
        return {
            'company': borrower['company_name'],
            'industry': borrower['industry'],
            'risk_rating': risk['risk_rating'],
            'pd': risk['pd'],
            'recommended_limit': risk['recommended_limit'],
            'proposed_rate': risk['risk_premium'],
            'key_strengths': [
                f"Established presence in {borrower['industry']} sector",
                f"Revenue of ₹{financials['revenue']:.1f}Cr with EBITDA margin of {(financials['ebitda']/financials['revenue']*100):.1f}%",
                f"Risk rating of {risk['risk_rating']} indicates {CAMGenerator._rating_description(risk['risk_rating'])} credit quality"
            ],
            'key_concerns': CAMGenerator._identify_concerns(financials, risk)
        }
    
    @staticmethod
    def _generate_business_overview(borrower: Dict, financials: Dict) -> Dict:
        return {
            'company_name': borrower['company_name'],
            'industry': borrower['industry'],
            'jurisdiction': borrower.get('jurisdiction', 'India'),
            'business_model': f"Operating in {borrower['industry']} sector with annual revenue of ₹{financials['revenue']:.1f}Cr",
            'market_position': "Established player with diversified customer base",
            'management': "Experienced management team with industry expertise"
        }
    
    @staticmethod
    def _generate_financial_analysis(financials: Dict, risk: Dict) -> Dict:
        revenue = financials['revenue']
        ebitda = financials['ebitda']
        debt = financials['total_debt']
        equity = financials['equity']
        
        return {
            'revenue': revenue,
            'ebitda': ebitda,
            'ebitda_margin': round((ebitda / revenue * 100), 2) if revenue > 0 else 0,
            'total_debt': debt,
            'equity': equity,
            'debt_equity_ratio': round(debt / equity, 2) if equity > 0 else 0,
            'dscr': round(ebitda / financials.get('interest_expense', 1), 2) if financials.get('interest_expense', 0) > 0 else 0,
            'leverage': round(debt / ebitda, 2) if ebitda > 0 else 0,
            'assessment': CAMGenerator._financial_assessment(financials)
        }
    
    @staticmethod
    def _generate_risk_assessment(risk: Dict, stress: Dict) -> Dict:
        return {
            'probability_of_default': risk['pd'],
            'loss_given_default': risk['lgd'],
            'exposure_at_default': risk['ead'],
            'expected_loss': risk['expected_loss'],
            'risk_rating': risk['risk_rating'],
            'rating_rationale': CAMGenerator._rating_rationale(risk),
            'key_risk_drivers': risk.get('shap_values', {}),
            'stress_test_results': {
                'mild_recession': stress.get('Mild Recession', {}),
                'severe_recession': stress.get('Severe Recession', {})
            },
            'mitigants': CAMGenerator._risk_mitigants(risk)
        }
    
    @staticmethod
    def _generate_facility_structure(risk: Dict, financials: Dict) -> Dict:
        return {
            'facility_type': 'Term Loan / Working Capital',
            'proposed_limit': risk['recommended_limit'],
            'tenor': '36 months',
            'interest_rate': risk['risk_premium'],
            'security': 'First charge on current assets and movable fixed assets',
            'collateral_coverage': '1.25x',
            'repayment': 'Quarterly installments after 6-month moratorium'
        }
    
    @staticmethod
    def _generate_recommendation(risk: Dict, stress: Dict) -> Dict:
        # Determine approval recommendation
        pd = risk['pd']
        if pd < 3.0:
            decision = 'APPROVE'
            rationale = f"Strong credit profile with PD of {pd}% and {risk['risk_rating']} rating"
        elif pd < 5.0:
            decision = 'APPROVE WITH CONDITIONS'
            rationale = f"Acceptable credit profile with PD of {pd}%. Recommend enhanced monitoring"
        elif pd < 8.0:
            decision = 'CONDITIONAL APPROVAL'
            rationale = f"Elevated risk with PD of {pd}%. Requires additional collateral and covenants"
        else:
            decision = 'DECLINE'
            rationale = f"High risk profile with PD of {pd}% exceeds risk appetite"
        
        return {
            'decision': decision,
            'rationale': rationale,
            'proposed_limit': risk['recommended_limit'],
            'proposed_rate': risk['risk_premium'],
            'conditions': CAMGenerator._approval_conditions(risk, stress)
        }
    
    @staticmethod
    def _generate_covenants(financials: Dict, risk: Dict) -> List[Dict]:
        return [
            {
                'type': 'Financial',
                'covenant': 'Minimum DSCR',
                'threshold': '1.25x',
                'frequency': 'Quarterly'
            },
            {
                'type': 'Financial',
                'covenant': 'Maximum Debt/Equity',
                'threshold': '2.0x',
                'frequency': 'Quarterly'
            },
            {
                'type': 'Financial',
                'covenant': 'Minimum Net Worth',
                'threshold': f"₹{financials['equity'] * 0.9:.1f}Cr",
                'frequency': 'Annual'
            },
            {
                'type': 'Operational',
                'covenant': 'Audited Financials',
                'threshold': 'Within 90 days of FY end',
                'frequency': 'Annual'
            },
            {
                'type': 'Operational',
                'covenant': 'No material litigation',
                'threshold': 'Immediate disclosure',
                'frequency': 'Ongoing'
            }
        ]
    
    @staticmethod
    def _rating_description(rating: str) -> str:
        descriptions = {
            'AAA': 'exceptional',
            'AA': 'very strong',
            'A': 'strong',
            'BBB': 'adequate',
            'BB': 'moderate',
            'B': 'weak',
            'C': 'very weak'
        }
        return descriptions.get(rating, 'adequate')
    
    @staticmethod
    def _identify_concerns(financials: Dict, risk: Dict) -> List[str]:
        concerns = []
        
        debt_equity = financials['total_debt'] / financials['equity'] if financials['equity'] > 0 else 10
        if debt_equity > 2.0:
            concerns.append(f"Elevated leverage with Debt/Equity of {debt_equity:.2f}x")
        
        if risk['pd'] > 4.0:
            concerns.append(f"Above-average default probability of {risk['pd']}%")
        
        ebitda_margin = (financials['ebitda'] / financials['revenue'] * 100) if financials['revenue'] > 0 else 0
        if ebitda_margin < 15:
            concerns.append(f"Thin EBITDA margin of {ebitda_margin:.1f}%")
        
        if not concerns:
            concerns.append("No material concerns identified")
        
        return concerns
    
    @staticmethod
    def _financial_assessment(financials: Dict) -> str:
        ebitda_margin = (financials['ebitda'] / financials['revenue'] * 100) if financials['revenue'] > 0 else 0
        
        if ebitda_margin > 25:
            return "Strong profitability with healthy margins"
        elif ebitda_margin > 15:
            return "Adequate profitability with stable margins"
        else:
            return "Moderate profitability requiring monitoring"
    
    @staticmethod
    def _rating_rationale(risk: Dict) -> str:
        rating = risk['risk_rating']
        pd = risk['pd']
        
        return f"Rating of {rating} assigned based on PD of {pd}% and comprehensive financial analysis"
    
    @staticmethod
    def _risk_mitigants(risk: Dict) -> List[str]:
        return [
            "First charge security on current and fixed assets",
            "Personal guarantees from promoters",
            "Quarterly financial monitoring",
            "Covenant package with DSCR and leverage limits"
        ]
    
    @staticmethod
    def _approval_conditions(risk: Dict, stress: Dict) -> List[str]:
        conditions = [
            "Execution of loan documentation",
            "Creation of security as per sanction terms",
            "Submission of post-dated cheques",
            "Insurance coverage on assets"
        ]
        
        if risk['pd'] > 3.0:
            conditions.append("Enhanced collateral coverage of 1.5x")
        
        if risk['pd'] > 5.0:
            conditions.append("Monthly financial reporting instead of quarterly")
        
        return conditions
