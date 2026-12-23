export function formatCurrency(amount: number | undefined | null): string {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateString: string | Date | undefined | null): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatAccountType(type: string): string {
  const map: Record<string, string> = {
    credit_card: 'Credit Card',
    personal_loan: 'Personal Loan',
    auto_loan: 'Auto Loan',
    home_loan: 'Home Loan',
    education_loan: 'Education Loan',
    credit_line: 'Credit Line',
  };
  return map[type] || type.replace(/_/g, ' ');
}

export function formatEmploymentType(type: string): string {
  const map: Record<string, string> = {
    salaried: 'Salaried Employee',
    self_employed: 'Self-Employed',
    business_owner: 'Business Owner',
    freelancer: 'Freelancer',
    student: 'Student',
    other: 'Other',
  };
  return map[type] || type;
}

export function formatPaymentType(type: string): string {
  const map: Record<string, string> = {
    credit_card_bill: 'Credit Card Bill',
    emi: 'Monthly EMI',
    loan_installment: 'Loan Installment',
    other: 'Other Credit Payment',
  };
  return map[type] || type;
}
