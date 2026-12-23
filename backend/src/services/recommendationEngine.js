const Recommendation = require('../models/Recommendation');
const { getEffectivePaymentStatus } = require('./scoringService');

function buildRecommendationCandidates({ user, accounts, payments, profile, metrics }) {
  const candidates = [];

  // 1. Overdue payments (High priority)
  const overduePayments = payments.filter((p) => getEffectivePaymentStatus(p) === 'overdue');
  if (overduePayments.length > 0) {
    const totalOverdue = overduePayments.reduce((s, p) => s + Number(p.amount || 0), 0);
    candidates.push({
      ruleKey: 'clear_overdue_payments',
      category: 'payments',
      title: `Resolve ${overduePayments.length} Overdue Payment${overduePayments.length > 1 ? 's' : ''}`,
      description: `You have ₹${totalOverdue.toLocaleString('en-IN')} across ${overduePayments.length} overdue bill(s). Prioritizing past-due balances stops further delinquency impact.`,
      problemIdentified: `${overduePayments.length} payment(s) are past their scheduled due date (${overduePayments.map((p) => p.title).join(', ')}).`,
      whyItMatters: 'Payment history carries the largest weight in most credit evaluation models; missed or late bills negatively affect creditworthiness.',
      recommendedAction: 'Pay the overdue amount immediately or contact the lender to settle minimum dues, then mark the payment as paid in Payment Reminders.',
      expectedBenefit: 'Stops ongoing delinquency buildup and helps restore a positive payment consistency trend over subsequent billing cycles.',
      priority: 'High',
    });
  }

  // 2. Due soon payments (Medium priority)
  const dueSoonPayments = payments.filter((p) => getEffectivePaymentStatus(p) === 'due_soon');
  if (dueSoonPayments.length > 0) {
    const totalDueSoon = dueSoonPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
    candidates.push({
      ruleKey: 'pay_upcoming_bills',
      category: 'payments',
      title: 'Clear Bills Due Within 5 Days',
      description: `₹${totalDueSoon.toLocaleString('en-IN')} is due shortly across ${dueSoonPayments.length} account(s). Paying ahead of the due date prevents accidental late fees.`,
      problemIdentified: `${dueSoonPayments.length} upcoming payment(s) are due within the next 5 days.`,
      whyItMatters: 'Even a single late payment past the grace period can hurt your payment track record and trigger late fee penalties.',
      recommendedAction: 'Schedule payment or enable autopay for at least the total statement balance before the due date.',
      expectedBenefit: 'Protects your on-time payment streak and avoids avoidable interest or late charges.',
      priority: 'Medium',
    });
  }

  // 3. High Overall Credit Utilization
  if (metrics.totalCreditLimit > 0 && metrics.utilizationRate > 30) {
    const targetBalance = Math.floor(metrics.totalCreditLimit * 0.3);
    const amountToReduce = Math.max(0, Math.round(metrics.totalRevolvingBalance - targetBalance));
    candidates.push({
      ruleKey: 'reduce_overall_utilization',
      category: 'utilization',
      title: 'Reduce Overall Credit Utilization Below 30%',
      description: `Your current revolving utilization is ${metrics.utilizationRate}%. Paying down roughly ₹${amountToReduce.toLocaleString('en-IN')} brings you under the 30% benchmark.`,
      problemIdentified: `Revolving credit utilization is ${metrics.utilizationRate}% (₹${metrics.totalRevolvingBalance.toLocaleString('en-IN')} used out of ₹${metrics.totalCreditLimit.toLocaleString('en-IN')} limit).`,
      whyItMatters: 'High utilization suggests heavier reliance on revolving debt and can weigh down your credit health profile.',
      recommendedAction: `Allocate extra repayment toward your highest-utilization card or make mid-cycle payments to reduce balances by ~₹${amountToReduce.toLocaleString('en-IN')}.`,
      expectedBenefit: 'Lower statement balances reduce credit stress signals in our illustrative model once updated.',
      priority: metrics.utilizationRate > 50 ? 'High' : 'Medium',
    });
  } else if (metrics.totalCreditLimit > 0 && metrics.utilizationRate > 10 && metrics.utilizationRate <= 30) {
    candidates.push({
      ruleKey: 'optimize_utilization_under_10',
      category: 'utilization',
      title: 'Fine-Tune Utilization Toward Single Digits',
      description: `Your utilization is already healthy at ${metrics.utilizationRate}%. Lowering it under 10% can further strengthen your utilization profile.`,
      problemIdentified: `Current utilization (${metrics.utilizationRate}%) is good, with room to optimize below 10%.`,
      whyItMatters: 'Consumers with the strongest credit profiles often maintain very low statement-to-limit ratios.',
      recommendedAction: 'Pay off a portion of your credit card balance a few days before the monthly statement generation date.',
      expectedBenefit: 'Keeps reported revolving balances minimal without sacrificing card rewards.',
      priority: 'Low',
    });
  }

  // 4. Individual Card High Utilization
  const highUtilCards = accounts.filter(
    (a) =>
      a.status !== 'closed' &&
      ['credit_card', 'credit_line'].includes(a.accountType) &&
      a.creditLimit > 0 &&
      (a.outstandingBalance / a.creditLimit) * 100 > 45
  );
  if (highUtilCards.length > 0) {
    const topCard = highUtilCards.sort(
      (a, b) => b.outstandingBalance / b.creditLimit - a.outstandingBalance / a.creditLimit
    )[0];
    const cardUtil = ((topCard.outstandingBalance / topCard.creditLimit) * 100).toFixed(1);
    candidates.push({
      ruleKey: 'balance_single_card_utilization',
      category: 'utilization',
      title: `Pay Down High Balance on ${topCard.lenderName}`,
      description: `Your ${topCard.lenderName} account is at ${cardUtil}% utilization. Concentrating payments here reduces per-card utilization risk.`,
      problemIdentified: `Individual card utilization on ${topCard.lenderName} is elevated at ${cardUtil}%.`,
      whyItMatters: 'Both total utilization and per-card utilization contribute to perceived revolving credit strain.',
      recommendedAction: `Shift discretionary repayments toward ${topCard.lenderName} or spread spending across cards so no single card stays above 30%.`,
      expectedBenefit: 'Balances credit exposure across your accounts and lowers interest costs.',
      priority: Number(cardUtil) > 70 ? 'High' : 'Medium',
    });
  }

  // 5. Recent Inquiries
  const inquiries = Number(profile?.recentInquiries ?? 0);
  if (inquiries >= 3) {
    candidates.push({
      ruleKey: 'pause_new_credit_inquiries',
      category: 'inquiries',
      title: 'Pause New Credit Applications for 3–6 Months',
      description: `You have ${inquiries} recent hard credit inquiries recorded. Spacing out applications helps stabilize your inquiry profile.`,
      problemIdentified: `${inquiries} recent credit inquiries within the last 12 months.`,
      whyItMatters: 'Multiple hard inquiries in a short span can signal elevated borrowing demand to lenders.',
      recommendedAction: 'Avoid applying for new credit cards, BNPL lines, or personal loans unless strictly necessary.',
      expectedBenefit: 'Allows recent inquiries to age naturally and prevents additional short-term inquiry drag.',
      priority: inquiries >= 4 ? 'High' : 'Medium',
    });
  }

  // 6. Payment Routine Consistency
  if (metrics.paidCount < 3 || metrics.onTimeRate < 95) {
    candidates.push({
      ruleKey: 'build_consistent_payment_routine',
      category: 'payments',
      title: 'Establish an Automated On-Time Payment Routine',
      description: 'Recording at least 3 consecutive on-time billing cycles builds strong payment consistency.',
      problemIdentified:
        metrics.onTimeRate < 95
          ? `Recorded on-time rate is ${metrics.onTimeRate}%, below the 95%+ target.`
          : `Only ${metrics.paidCount} completed payment(s) recorded so far in CreditBoost.`,
      whyItMatters: 'Long-term consistency matters more than one-off actions for demonstrating creditworthiness.',
      recommendedAction: 'Set calendar alerts 5 days prior to every due date and enable autopay for minimum/full statement amounts.',
      expectedBenefit: 'Builds a reliable payment history track record over upcoming months.',
      priority: metrics.onTimeRate < 85 ? 'High' : 'Medium',
    });
  }

  // 7. Limited Credit History
  if (metrics.activeAccountsCount > 0 && metrics.avgCreditAgeMonths < 24) {
    candidates.push({
      ruleKey: 'preserve_oldest_accounts',
      category: 'credit_age',
      title: 'Keep Existing Accounts Open to Mature Credit Age',
      description: `Your average credit history length is ${metrics.avgCreditAgeMonths} months. Maintaining older accounts in good standing builds longevity.`,
      problemIdentified: `Average account age is under 24 months (${metrics.avgCreditAgeMonths} months).`,
      whyItMatters: 'Longer account tenure provides more evidence of stable long-term credit management.',
      recommendedAction: 'Avoid closing your oldest zero-annual-fee credit card; use it lightly once a quarter and pay in full.',
      expectedBenefit: 'Gradually increases your average credit history length month by month.',
      priority: 'Low',
    });
  }

  // 8. EMI-to-Income Load
  if (user.monthlyIncome > 0 && metrics.emiToIncomeRatio > 40) {
    candidates.push({
      ruleKey: 'manage_emi_burden',
      category: 'general',
      title: 'Review High Monthly EMI-to-Income Ratio',
      description: `Your tracked monthly EMIs consume ${metrics.emiToIncomeRatio}% of your reported monthly income.`,
      problemIdentified: `Monthly EMI obligations (₹${metrics.totalMonthlyEmi.toLocaleString('en-IN')}) exceed 40% of monthly income.`,
      whyItMatters: 'A high debt-service ratio leaves less cash-flow buffer and raises the risk of missed payments during emergencies.',
      recommendedAction: 'Prioritize closing smaller high-interest installment loans or avoid taking additional EMI commitments.',
      expectedBenefit: 'Improves monthly cash flow flexibility and strengthens repayment resilience.',
      priority: 'High',
    });
  }

  // 9. Credit Mix suggestion (if only one type)
  if (metrics.activeAccountsCount > 0 && (metrics.revolvingCount === 0 || metrics.installmentCount === 0)) {
    candidates.push({
      ruleKey: 'understand_credit_mix',
      category: 'credit_mix',
      title: 'Maintain Balanced Credit Habits Across Account Types',
      description:
        metrics.revolvingCount === 0
          ? 'You currently track only installment loans. Responsibly managing a low-limit credit card later on can broaden your credit mix.'
          : 'You currently track only revolving credit cards. Continue managing them responsibly; only add installment credit when genuinely needed.',
      problemIdentified: 'Your tracked accounts belong to a single credit category.',
      whyItMatters: 'Credit mix is a minor factor representing experience with different repayment structures.',
      recommendedAction: 'Do not open new debt solely for credit mix; focus first on on-time payments and low utilization.',
      expectedBenefit: 'Helps keep debt costs low while maintaining readiness for future financing needs.',
      priority: 'Low',
    });
  }

  // Fallback positive maintenance tip if user is in great shape and has few items
  if (candidates.length === 0) {
    candidates.push({
      ruleKey: 'maintain_excellent_habits',
      category: 'general',
      title: 'Maintain Your Strong Credit Discipline',
      description: 'Your utilization, payment status, and inquiry levels look well-balanced. Keep reviewing your monthly statements.',
      problemIdentified: 'No urgent credit risk factors detected in your tracked data.',
      whyItMatters: 'Sustaining low balances and zero missed payments preserves long-term creditworthiness.',
      recommendedAction: 'Continue tracking upcoming bills and run quarterly utilization checks.',
      expectedBenefit: 'Supports steady credit health stability over time.',
      priority: 'Low',
    });
  }

  return candidates;
}

async function syncRecommendationsForUser({ user, accounts, payments, profile, metrics }) {
  const candidates = buildRecommendationCandidates({ user, accounts, payments, profile, metrics });
  const existing = await Recommendation.find({ userId: user._id });
  const existingMap = new Map(existing.map((r) => [r.ruleKey, r]));
  const activeRuleKeys = new Set(candidates.map((c) => c.ruleKey));

  const ops = [];
  for (const cand of candidates) {
    const prev = existingMap.get(cand.ruleKey);
    if (prev) {
      ops.push(
        Recommendation.updateOne(
          { _id: prev._id },
          {
            $set: {
              category: cand.category,
              title: cand.title,
              description: cand.description,
              problemIdentified: cand.problemIdentified,
              whyItMatters: cand.whyItMatters,
              recommendedAction: cand.recommendedAction,
              expectedBenefit: cand.expectedBenefit,
              priority: cand.priority,
            },
          }
        )
      );
    } else {
      ops.push(
        Recommendation.create({
          userId: user._id,
          ...cand,
          status: 'pending',
        })
      );
    }
  }

  // Remove stale pending recommendations that no longer apply, keeping completed ones for progress tracking
  const staleIds = existing
    .filter((r) => !activeRuleKeys.has(r.ruleKey) && r.status !== 'completed')
    .map((r) => r._id);

  if (staleIds.length > 0) {
    ops.push(Recommendation.deleteMany({ _id: { $in: staleIds } }));
  }

  await Promise.all(ops);
  return Recommendation.find({ userId: user._id }).sort({ status: 1, createdAt: -1 });
}

module.exports = {
  buildRecommendationCandidates,
  syncRecommendationsForUser,
};
