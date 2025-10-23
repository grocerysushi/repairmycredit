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
          user_id: string
          full_name: string | null
          date_of_birth: string | null
          ssn_last_four: string | null
          address: string | null
          city: string | null
          state: string | null
          zip_code: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name?: string | null
          date_of_birth?: string | null
          ssn_last_four?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string | null
          date_of_birth?: string | null
          ssn_last_four?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      credit_reports: {
        Row: {
          id: string
          user_id: string
          upload_date: string
          report_data: Json
          file_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          upload_date?: string
          report_data: Json
          file_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          upload_date?: string
          report_data?: Json
          file_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      dispute_items: {
        Row: {
          id: string
          user_id: string
          credit_report_id: string | null
          error_type: string
          account_name: string
          account_number: string | null
          description: string
          severity: string
          status: string
          bureau: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          credit_report_id?: string | null
          error_type: string
          account_name: string
          account_number?: string | null
          description: string
          severity: string
          status?: string
          bureau: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          credit_report_id?: string | null
          error_type?: string
          account_name?: string
          account_number?: string | null
          description?: string
          severity?: string
          status?: string
          bureau?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      dispute_letters: {
        Row: {
          id: string
          user_id: string
          dispute_item_id: string
          bureau: string
          letter_content: string
          pdf_url: string | null
          generated_date: string
          sent_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          dispute_item_id: string
          bureau: string
          letter_content: string
          pdf_url?: string | null
          generated_date?: string
          sent_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          dispute_item_id?: string
          bureau?: string
          letter_content?: string
          pdf_url?: string | null
          generated_date?: string
          sent_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      bureau_tracking: {
        Row: {
          id: string
          user_id: string
          dispute_letter_id: string
          bureau_name: string
          dispute_date: string
          response_date: string | null
          status: string
          response_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          dispute_letter_id: string
          bureau_name: string
          dispute_date?: string
          response_date?: string | null
          status?: string
          response_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          dispute_letter_id?: string
          bureau_name?: string
          dispute_date?: string
          response_date?: string | null
          status?: string
          response_notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      improvement_plans: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          recommendations: Json
          milestones: Json
          progress: number
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description: string
          recommendations: Json
          milestones: Json
          progress?: number
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string
          recommendations?: Json
          milestones?: Json
          progress?: number
          status?: string
          created_at?: string
          updated_at?: string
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
