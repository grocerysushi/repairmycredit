export type Bureau = "Equifax" | "Experian" | "TransUnion";

export type DisputeStatus = "pending" | "submitted" | "in_review" | "resolved" | "rejected";

export type ErrorType =
  | "incorrect_account"
  | "wrong_payment_history"
  | "outdated_information"
  | "identity_error"
  | "duplicate_account"
  | "incorrect_balance"
  | "other";

export type Severity = "low" | "medium" | "high" | "critical";

export interface DisputeItem {
  id: string;
  user_id: string;
  credit_report_id?: string;
  error_type: ErrorType;
  account_name: string;
  account_number?: string;
  description: string;
  severity: Severity;
  status: DisputeStatus;
  bureau: Bureau[];
  created_at: string;
  updated_at: string;
}

export interface DisputeLetter {
  id: string;
  user_id: string;
  dispute_item_id: string;
  bureau: Bureau;
  letter_content: string;
  pdf_url?: string;
  generated_date: string;
  sent_date?: string;
  created_at: string;
  updated_at: string;
}

export interface BureauTracking {
  id: string;
  user_id: string;
  dispute_letter_id: string;
  bureau_name: Bureau;
  dispute_date: string;
  response_date?: string;
  status: DisputeStatus;
  response_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name?: string;
  date_of_birth?: string;
  ssn_last_four?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface CreditReport {
  id: string;
  user_id: string;
  upload_date: string;
  report_data: any;
  file_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ImprovementPlan {
  id: string;
  user_id: string;
  title: string;
  description: string;
  recommendations: Recommendation[];
  milestones: Milestone[];
  progress: number;
  status: "active" | "completed" | "paused";
  created_at: string;
  updated_at: string;
}

export interface Recommendation {
  id: string;
  category: "payment" | "utilization" | "age" | "mix" | "inquiries";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
  completed: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  target_date: string;
  completed: boolean;
  completed_date?: string;
}
