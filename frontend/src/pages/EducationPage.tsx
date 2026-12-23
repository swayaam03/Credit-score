import { useState } from 'react';
import { BookOpen, ChevronDown, HelpCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const ARTICLES = [
  {
    tag: 'Basics',
    title: 'What Is a Credit Score?',
    summary:
      'A credit score is a three-digit summary (commonly 300–900 in India or 300–850 in the US) that lenders review to gauge how reliably a borrower repays debt.',
    points: [
      'Higher scores generally reflect consistent on-time repayments and manageable debt balances.',
      'Lenders combine bureau scores with income, employment stability, and existing obligations when making credit decisions.',
      'Your credit score is dynamic—consistent habits gradually strengthen it over months.',
    ],
  },
  {
    tag: 'Utilization',
    title: 'How Does Credit Utilization Work?',
    summary:
      'Credit utilization measures how much of your total revolving credit card limit you are currently using.',
    points: [
      'Formula: (Total Credit Card Balances ÷ Total Credit Card Limits) × 100.',
      'Keeping utilization below 30%—and ideally in single digits before statement generation—signals low borrowing stress.',
      'Both overall utilization across all cards and individual card utilization matter.',
    ],
  },
  {
    tag: 'Payments',
    title: 'Why Are Timely Payments Important?',
    summary:
      'Payment history is consistently the single largest driver of creditworthiness because past repayment behavior helps predict future reliability.',
    points: [
      'Paying at least the minimum due before the due date prevents late marks, though paying the full statement balance avoids costly interest.',
      'Setting automated reminders 3–5 days ahead of due dates helps eliminate accidental missed bills.',
    ],
  },
  {
    tag: 'Factors',
    title: 'What Affects Creditworthiness?',
    summary:
      'Credit health is shaped by five core pillars: payment consistency, utilization ratio, length of credit history, mix of credit types, and recent hard inquiries.',
    points: [
      'Revolving accounts (credit cards) and installment loans (auto, home, education) demonstrate different repayment skills.',
      'Keeping older fee-free cards open helps lengthen your average credit history.',
    ],
  },
  {
    tag: 'Inquiries',
    title: 'How Do Credit Inquiries Work?',
    summary:
      'Checking your own score or educational report is a soft inquiry and does not hurt your credit; applying for a new card or loan triggers a hard inquiry.',
    points: [
      'Multiple hard inquiries clustered within a few months can signal sudden credit hunger.',
      'Space out credit applications and compare eligibility before submitting formal applications.',
    ],
  },
  {
    tag: 'Mistakes',
    title: 'Common Mistakes That Damage Credit Health',
    summary:
      'Avoidable habits often cause more credit drag than people realize.',
    points: [
      'Maxing out a single credit card—even if your other cards have zero balance.',
      'Missing small EMI or card bills due to forgotten due dates.',
      'Closing your oldest credit card immediately after paying it off, which shrinks available limit and credit history.',
      'Applying for multiple instant loans or BNPL accounts simultaneously.',
    ],
  },
];

const FAQS = [
  {
    q: 'Are the credit scores in CreditBoost official CIBIL or Experian scores?',
    a: 'No. CreditBoost calculates a simulated educational score (300–900) using a transparent, configurable model based on the information you enter. Always refer to authorized credit bureaus for official reports.',
  },
  {
    q: 'Does CreditBoost require my bank login or credit card CVV?',
    a: 'Never. CreditBoost is designed around privacy-first financial tracking and only asks for high-level balances, limits, and due dates.',
  },
  {
    q: 'How quickly does paying down a credit card lower utilization?',
    a: 'Inside CreditBoost, updating your balance recalculates utilization immediately. In real life, lenders usually report updated balances once per monthly statement cycle.',
  },
  {
    q: 'Can CreditBoost guarantee a specific score increase?',
    a: 'No platform can guarantee specific point increases because official credit bureaus use proprietary algorithms and consider lender-reported history over time.',
  },
];

export function EducationPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#17191D] dark:text-white">
            Financial Education & FAQ
          </h1>
          <p className="mt-1 text-sm text-[#777D85] dark:text-slate-400">
            Clear, practical guides to help you master credit scores, utilization, and debt habits.
          </p>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map((article) => (
            <Card key={article.title} hoverable className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="blue">{article.tag}</Badge>
                  <BookOpen className="h-4 w-4 text-[#9BA1A8]" />
                </div>
                <CardTitle className="pt-2">{article.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-[#5B6068] dark:text-slate-300">
                <p className="leading-relaxed">{article.summary}</p>
                <ul className="space-y-1.5 text-xs text-[#777D85] dark:text-slate-400 list-disc pl-4">
                  {article.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#4267E8]" /> Frequently Asked Questions
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-[#EFEFEF] dark:divide-slate-800">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-[#17191D] dark:text-white cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#777D85] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-sm text-[#777D85] dark:text-slate-300 leading-relaxed">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
