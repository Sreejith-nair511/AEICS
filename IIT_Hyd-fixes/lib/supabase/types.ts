export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          clerk_user_id: string
          email: string
          first_name: string | null
          last_name: string | null
          role: 'admin' | 'underwriter' | 'analyst' | 'viewer'
          organization_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          clerk_user_id: string
          email: string
          first_name?: string | null
          last_name?: string | null
          role: 'admin' | 'underwriter' | 'analyst' | 'viewer'
          organization_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          clerk_user_id?: string
          email?: string
          first_name?: string | null
          last_name?: string | null
          role?: 'admin' | 'underwriter' | 'analyst' | 'viewer'
          organization_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      user_organizations: {
        Row: {
          id: string
          user_id: string
          organization_id: string
          role: 'admin' | 'underwriter' | 'analyst' | 'viewer'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          organization_id: string
          role: 'admin' | 'underwriter' | 'analyst' | 'viewer'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          organization_id?: string
          role?: 'admin' | 'underwriter' | 'analyst' | 'viewer'
          created_at?: string
        }
      }
      borrowers: {
        Row: {
          id: string
          organization_id: string
          company_name: string
          industry: string
          jurisdiction: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          company_name: string
          industry: string
          jurisdiction?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          company_name?: string
          industry?: string
          jurisdiction?: string
          created_at?: string
          updated_at?: string
        }
      }
      financial_metrics: {
        Row: {
          id: string
          borrower_id: string
          fiscal_year: number
          revenue: number
          ebitda: number
          net_income: number | null
          total_debt: number
          equity: number
          cash_flow: number | null
          current_assets: number | null
          current_liabilities: number | null
          interest_expense: number | null
          dscr: number | null
          debt_equity_ratio: number | null
          created_at: string
        }
        Insert: {
          id?: string
          borrower_id: string
          fiscal_year: number
          revenue: number
          ebitda: number
          net_income?: number | null
          total_debt: number
          equity: number
          cash_flow?: number | null
          current_assets?: number | null
          current_liabilities?: number | null
          interest_expense?: number | null
          dscr?: number | null
          debt_equity_ratio?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          borrower_id?: string
          fiscal_year?: number
          revenue?: number
          ebitda?: number
          net_income?: number | null
          total_debt?: number
          equity?: number
          cash_flow?: number | null
          current_assets?: number | null
          current_liabilities?: number | null
          interest_expense?: number | null
          dscr?: number | null
          debt_equity_ratio?: number | null
          created_at?: string
        }
      }
      risk_outputs: {
        Row: {
          id: string
          borrower_id: string
          pd: number
          lgd: number
          ead: number
          expected_loss: number
          risk_rating: string
          recommended_limit: number
          risk_premium: number
          model_version: string
          shap_values: Json | null
          timestamp: string
        }
        Insert: {
          id?: string
          borrower_id: string
          pd: number
          lgd: number
          ead: number
          expected_loss: number
          risk_rating: string
          recommended_limit: number
          risk_premium: number
          model_version: string
          shap_values?: Json | null
          timestamp?: string
        }
        Update: {
          id?: string
          borrower_id?: string
          pd?: number
          lgd?: number
          ead?: number
          expected_loss?: number
          risk_rating?: string
          recommended_limit?: number
          risk_premium?: number
          model_version?: string
          shap_values?: Json | null
          timestamp?: string
        }
      }
      stress_scenarios: {
        Row: {
          id: string
          borrower_id: string
          scenario_name: string
          revenue_shock: number
          margin_shock: number
          interest_shock: number
          stressed_pd: number
          stressed_limit: number
          stressed_expected_loss: number
          stressed_dscr: number | null
          created_at: string
        }
        Insert: {
          id?: string
          borrower_id: string
          scenario_name: string
          revenue_shock: number
          margin_shock: number
          interest_shock: number
          stressed_pd: number
          stressed_limit: number
          stressed_expected_loss: number
          stressed_dscr?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          borrower_id?: string
          scenario_name?: string
          revenue_shock?: number
          margin_shock?: number
          interest_shock?: number
          stressed_pd?: number
          stressed_limit?: number
          stressed_expected_loss?: number
          stressed_dscr?: number | null
          created_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string
          role: string
          borrower_id: string | null
          action_type: string
          details: Json | null
          timestamp: string
        }
        Insert: {
          id?: string
          user_id: string
          role: string
          borrower_id?: string | null
          action_type: string
          details?: Json | null
          timestamp?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: string
          borrower_id?: string | null
          action_type?: string
          details?: Json | null
          timestamp?: string
        }
      }
      cam_reports: {
        Row: {
          id: string
          borrower_id: string
          generated_by: string
          model_version: string
          groq_model: string
          prompt_version: string
          content: Json
          created_at: string
        }
        Insert: {
          id?: string
          borrower_id: string
          generated_by: string
          model_version: string
          groq_model: string
          prompt_version: string
          content: Json
          created_at?: string
        }
        Update: {
          id?: string
          borrower_id?: string
          generated_by?: string
          model_version?: string
          groq_model?: string
          prompt_version?: string
          content?: Json
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
