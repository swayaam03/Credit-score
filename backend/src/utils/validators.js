const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(72, 'Password cannot exceed 72 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const onboardingSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  monthlyIncome: z.coerce.number().min(0, 'Monthly income cannot be negative'),
  employmentType: z.enum(['salaried', 'self_employed', 'business_owner', 'freelancer', 'student', 'other']),
  existingCreditCardsCount: z.coerce.number().int().min(0).max(50),
  activeLoansCount: z.coerce.number().int().min(0).max(50),
  outstandingLoanAmount: z.coerce.number().min(0),
  activeCreditAccountsCount: z.coerce.number().int().min(0).max(100),
  totalCreditLimitEstimate: z.coerce.number().min(0).optional().default(0),
  totalCardBalanceEstimate: z.coerce.number().min(0).optional().default(0),
  recentInquiries: z.coerce.number().int().min(0).max(30).optional().default(1),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  monthlyIncome: z.coerce.number().min(0).optional(),
  employmentType: z.enum(['salaried', 'self_employed', 'business_owner', 'freelancer', 'student', 'other']).optional(),
  recentInquiries: z.coerce.number().int().min(0).max(30).optional(),
});

const creditAccountSchema = z.object({
  accountType: z.enum(['credit_card', 'personal_loan', 'auto_loan', 'home_loan', 'education_loan', 'credit_line']),
  lenderName: z.string().trim().min(2, 'Lender name is required').max(100),
  accountNickname: z.string().trim().max(60).optional().default(''),
  creditLimit: z.coerce.number().min(0, 'Credit limit cannot be negative'),
  outstandingBalance: z.coerce.number().min(0, 'Outstanding balance cannot be negative'),
  monthlyEmi: z.coerce.number().min(0, 'Monthly EMI cannot be negative').optional().default(0),
  openingDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid opening date is required'),
  lastFourDigits: z.string().trim().max(4).optional().default(''),
  status: z.enum(['active', 'closed']).optional().default('active'),
});

const updateCreditAccountSchema = creditAccountSchema.partial();

const paymentSchema = z.object({
  accountId: z.string().optional().nullable(),
  title: z.string().trim().min(2, 'Payment title is required').max(120),
  paymentType: z.enum(['credit_card_bill', 'emi', 'loan_installment', 'other']),
  amount: z.coerce.number().positive('Payment amount must be greater than 0'),
  dueDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid due date is required'),
  notes: z.string().trim().max(300).optional().default(''),
});

const updatePaymentSchema = paymentSchema.partial().extend({
  paymentStatus: z.enum(['upcoming', 'due_soon', 'overdue', 'paid']).optional(),
});

const updateRecommendationSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed']),
});

const updateWeightsSchema = z.object({
  paymentHistory: z.coerce.number().min(0).max(100),
  creditUtilization: z.coerce.number().min(0).max(100),
  creditAge: z.coerce.number().min(0).max(100),
  creditMix: z.coerce.number().min(0).max(100),
  creditInquiries: z.coerce.number().min(0).max(100),
}).refine(
  (w) => Math.abs(w.paymentHistory + w.creditUtilization + w.creditAge + w.creditMix + w.creditInquiries - 100) < 0.01,
  { message: 'Model factor weights must total exactly 100%' }
);

module.exports = {
  registerSchema,
  loginSchema,
  onboardingSchema,
  updateProfileSchema,
  creditAccountSchema,
  updateCreditAccountSchema,
  paymentSchema,
  updatePaymentSchema,
  updateRecommendationSchema,
  updateWeightsSchema,
};
