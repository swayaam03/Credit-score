export type EmploymentType =
  | 'salaried'
  | 'self_employed'
  | 'business_owner'
  | 'freelancer'
  | 'student'
  | 'other';

export interface User {
  _id: string;
  name: string;
  email: string;
  monthlyIncome: number;
  employmentType: EmploymentType;
  existingCreditCardsCount: number;
  activeLoansCount: number;
  outstandingLoanAmount: number;
  activeCreditAccountsCount: number;
  onboardingCompleted: boolean;
  isDemo?: boolean;
  createdAt?: string;
}

export interface ScoreHistoryItem {
  month: string;
  score: number;
  utilizationRate?: number;
  onTimeRate?: number;
  recordedAt?: string;
  source: 'recorded_activity' | 'initial_estimate' | 'simulated_model' | 'simulated_projection';
  isProjected?: boolean;
}

export interface CreditFactor {
  key: string;
  label: string;
  status: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention' | 'Critical';
  impact: 'Helping' | 'Neutral' | 'Hurting';
  metricValue: number;
  metricDisplay: string;
  normalizedScore: number;
  weight: number;
  weightedContribution: number;
  explanation: string;
  suggestion: string;
}

export interface ModelWeights {
  paymentHistory: number;
  creditUtilization: number;
  creditAge: number;
  creditMix: number;
  creditInquiries: number;
}

export interface Achievement {
  key: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface CreditAccount {
  _id: string;
  accountType: 'credit_card' | 'personal_loan' | 'auto_loan' | 'home_loan' | 'education_loan' | 'credit_line';
  lenderName: string;
  accountNickname?: string;
  creditLimit: number;
  outstandingBalance: number;
  monthlyEmi: number;
  openingDate: string;
  lastFourDigits?: string;
  status: 'active' | 'closed';
  createdAt?: string;
}

export interface PaymentItem {
  _id: string;
  accountId?: { _id: string; lenderName: string; accountType: string } | string | null;
  title: string;
  paymentType: 'credit_card_bill' | 'emi' | 'loan_installment' | 'other';
  amount: number;
  dueDate: string;
  paymentStatus: 'upcoming' | 'due_soon' | 'overdue' | 'paid';
  effectiveStatus: 'upcoming' | 'due_soon' | 'overdue' | 'paid';
  paidDate?: string | null;
  notes?: string;
}

export interface RecommendationItem {
  _id: string;
  ruleKey: string;
  category: 'utilization' | 'payments' | 'inquiries' | 'credit_age' | 'credit_mix' | 'general';
  title: string;
  description: string;
  problemIdentified: string;
  whyItMatters: string;
  recommendedAction: string;
  expectedBenefit: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string | null;
}

export interface NotificationItem {
  id: string;
  type: 'danger' | 'warning' | 'info';
  title: string;
  message: string;
  link: string;
  date: string;
}

export interface DashboardResponse {
  success: boolean;
  user: User;
  scoreOverview: {
    currentScore: number;
    previousScore: number;
    delta: number;
    scoreCategory: string;
    scoreHistory: ScoreHistoryItem[];
    isSimulated: boolean;
    disclaimer: string;
  };
  healthSummary: Record<string, CreditFactor>;
  financialOverview: {
    totalOutstandingDebt: number;
    totalCreditLimit: number;
    totalRevolvingBalance: number;
    utilizationRate: number;
    monthlyEmiObligations: number;
    upcomingPaymentAmount: number;
    emiToIncomeRatio: number;
    activeAccountsCount: number;
    overdueCount: number;
    dueSoonCount: number;
  };
  accounts: CreditAccount[];
  payments: PaymentItem[];
  recommendations: RecommendationItem[];
  achievements: Achievement[];
  notifications: NotificationItem[];
}
