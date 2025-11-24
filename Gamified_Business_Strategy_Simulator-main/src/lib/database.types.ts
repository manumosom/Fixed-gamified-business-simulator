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
      profiles: {
        Row: {
          id: string
          username: string
          role: 'student' | 'admin'
          avatar_url: string | null
          total_experience: number
          level: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          role?: 'student' | 'admin'
          avatar_url?: string | null
          total_experience?: number
          level?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          role?: 'student' | 'admin'
          avatar_url?: string | null
          total_experience?: number
          level?: number
          created_at?: string
          updated_at?: string
        }
      }
      businesses: {
        Row: {
          id: string
          user_id: string
          name: string
          industry: string
          starting_capital: number
          current_capital: number
          current_round: number
          status: 'active' | 'paused' | 'completed' | 'bankrupt'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          industry: string
          starting_capital?: number
          current_capital?: number
          current_round?: number
          status?: 'active' | 'paused' | 'completed' | 'bankrupt'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          industry?: string
          starting_capital?: number
          current_capital?: number
          current_round?: number
          status?: 'active' | 'paused' | 'completed' | 'bankrupt'
          created_at?: string
          updated_at?: string
        }
      }
      business_metrics: {
        Row: {
          id: string
          business_id: string
          round_number: number
          revenue: number
          expenses: number
          profit: number
          cashflow: number
          customer_satisfaction: number
          employee_morale: number
          market_share: number
          brand_awareness: number
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          round_number: number
          revenue?: number
          expenses?: number
          profit?: number
          cashflow?: number
          customer_satisfaction?: number
          employee_morale?: number
          market_share?: number
          brand_awareness?: number
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          round_number?: number
          revenue?: number
          expenses?: number
          profit?: number
          cashflow?: number
          customer_satisfaction?: number
          employee_morale?: number
          market_share?: number
          brand_awareness?: number
          created_at?: string
        }
      }
      decisions: {
        Row: {
          id: string
          business_id: string
          round_number: number
          category: 'marketing' | 'finance' | 'hr' | 'operations'
          decision_data: Json
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          round_number: number
          category: 'marketing' | 'finance' | 'hr' | 'operations'
          decision_data?: Json
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          round_number?: number
          category?: 'marketing' | 'finance' | 'hr' | 'operations'
          decision_data?: Json
          created_at?: string
        }
      }
      scenarios: {
        Row: {
          id: string
          title: string
          description: string
          industry: string
          difficulty: 'easy' | 'medium' | 'hard'
          initial_conditions: Json
          is_active: boolean
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          industry: string
          difficulty?: 'easy' | 'medium' | 'hard'
          initial_conditions?: Json
          is_active?: boolean
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          industry?: string
          difficulty?: 'easy' | 'medium' | 'hard'
          initial_conditions?: Json
          is_active?: boolean
          created_by?: string | null
          created_at?: string
        }
      }
      events: {
        Row: {
          id: string
          title: string
          description: string
          event_type: 'economic' | 'market' | 'internal' | 'external'
          impact: Json
          probability: number
          is_active: boolean
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          event_type: 'economic' | 'market' | 'internal' | 'external'
          impact?: Json
          probability?: number
          is_active?: boolean
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          event_type?: 'economic' | 'market' | 'internal' | 'external'
          impact?: Json
          probability?: number
          is_active?: boolean
          created_by?: string | null
          created_at?: string
        }
      }
      business_events: {
        Row: {
          id: string
          business_id: string
          event_id: string
          round_number: number
          impact_applied: Json
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          event_id: string
          round_number: number
          impact_applied?: Json
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          event_id?: string
          round_number?: number
          impact_applied?: Json
          created_at?: string
        }
      }
      achievements: {
        Row: {
          id: string
          user_id: string
          achievement_type: string
          title: string
          description: string
          earned_at: string
        }
        Insert: {
          id?: string
          user_id: string
          achievement_type: string
          title: string
          description: string
          earned_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          achievement_type?: string
          title?: string
          description?: string
          earned_at?: string
        }
      }
    }
  }
}
