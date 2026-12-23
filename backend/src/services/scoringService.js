const DEFAULT_WEIGHTS = {
  paymentHistory: 35,
  creditUtilization: 30,
  creditAge: 15,
  creditMix: 10,
  creditInquiries: 10,
};

function getEffectivePaymentStatus(payment, referenceDate = new Date()) {
  if (payment.paymentStatus === 'paid' || payment.paidDate) {
    return 'paid';
  }
  const now = new Date(referenceDate);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(payment.dueDate);
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.ceil((startOfDue.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays <= 5) return 'due_soon';
  return 'upcoming';
}

function getScoreCategory(score) {
  if (score >= 750) return 'Excellent';
  if (score >= 700) return 'Very Good';
  if (score >= 650) return 'Good';
  if (score >= 580) return 'Fair';
  return 'Poor';
}

function monthsBetween(startDate, endDate = new Date()) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const years = end.getFullYear() - start.getFullYear();
  const months = end.getMonth() - start.getMonth();
  return Math.max(0, years * 12 + months);
}

function computeFinancialMetrics(accounts = [], payments = [], user = {}) {
  const activeAccounts = accounts.filter((a) => a.status !== 'closed');
  const revolvingTypes = new Set(['credit_card', 'credit_line']);
  const installmentTypes = new Set(['personal_loan', 'auto_loan', 'home_loan', 'education_loan']);

  const revolvingAccounts = activeAccounts.filter((a) => revolvingTypes.has(a.accountType));
  const installmentAccounts = activeAccounts.filter((a) => installmentTypes.has(a.accountType));

  const totalCreditLimit = revolvingAccounts.reduce((sum, a) => sum + (Number(a.creditLimit) || 0), 0);
  const totalRevolvingBalance = revolvingAccounts.reduce((sum, a) => sum + (Number(a.outstandingBalance) || 0), 0);
  const totalInstallmentBalance = installmentAccounts.reduce((sum, a) => sum + (Number(a.outstandingBalance) || 0), 0);
  const totalOutstandingDebt = activeAccounts.reduce((sum, a) => sum + (Number(a.outstandingBalance) || 0), 0);
  const totalMonthlyEmi = activeAccounts.reduce((sum, a) => sum + (Number(a.monthlyEmi) || 0), 0);

  const utilizationRate =
    totalCreditLimit > 0 ? Number(((totalRevolvingBalance / totalCreditLimit) * 100).toFixed(1)) : 0;

  const enrichedPayments = payments.map((p) => {
    const obj = typeof p.toObject === 'function' ? p.toObject() : { ...p };
    obj.effectiveStatus = getEffectivePaymentStatus(obj);
    return obj;
  });

  const paidPayments = enrichedPayments.filter((p) => p.effectiveStatus === 'paid');
  const overduePayments = enrichedPayments.filter((p) => p.effectiveStatus === 'overdue');
  const dueSoonPayments = enrichedPayments.filter((p) => p.effectiveStatus === 'due_soon');
  const upcomingPayments = enrichedPayments.filter((p) => p.effectiveStatus === 'upcoming');

  const upcomingTotalAmount = [...overduePayments, ...dueSoonPayments, ...upcomingPayments].reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );

  const trackedPaymentTotal = paidPayments.length + overduePayments.length;
  const onTimeRate =
    trackedPaymentTotal > 0 ? Number(((paidPayments.length / trackedPaymentTotal) * 100).toFixed(1)) : 100;

  const avgCreditAgeMonths =
    activeAccounts.length > 0
      ? Math.round(
          activeAccounts.reduce((sum, a) => sum + monthsBetween(a.openingDate), 0) / activeAccounts.length
        )
      : 0;

  const oldestAccountMonths =
    activeAccounts.length > 0
      ? Math.max(...activeAccounts.map((a) => monthsBetween(a.openingDate)))
      : 0;

  const monthlyIncome = Number(user.monthlyIncome) || 0;
  const emiToIncomeRatio = monthlyIncome > 0 ? Number(((totalMonthlyEmi / monthlyIncome) * 100).toFixed(1)) : 0;

  return {
    activeAccountsCount: activeAccounts.length,
    revolvingCount: revolvingAccounts.length,
    installmentCount: installmentAccounts.length,
    totalCreditLimit,
    totalRevolvingBalance,
    totalInstallmentBalance,
    totalOutstandingDebt,
    totalMonthlyEmi,
    utilizationRate,
    onTimeRate,
    paidCount: paidPayments.length,
    overdueCount: overduePayments.length,
    dueSoonCount: dueSoonPayments.length,
    upcomingCount: upcomingPayments.length,
    upcomingTotalAmount,
    avgCreditAgeMonths,
    oldestAccountMonths,
    emiToIncomeRatio,
    enrichedPayments,
  };
}

function evaluateCreditFactors(metrics, recentInquiries = 0, weightsInput = DEFAULT_WEIGHTS) {
  const weights = {
    paymentHistory: Number(weightsInput.paymentHistory ?? DEFAULT_WEIGHTS.paymentHistory),
    creditUtilization: Number(weightsInput.creditUtilization ?? DEFAULT_WEIGHTS.creditUtilization),
    creditAge: Number(weightsInput.creditAge ?? DEFAULT_WEIGHTS.creditAge),
    creditMix: Number(weightsInput.creditMix ?? DEFAULT_WEIGHTS.creditMix),
    creditInquiries: Number(weightsInput.creditInquiries ?? DEFAULT_WEIGHTS.creditInquiries),
  };

  // 1. Payment History
  let paymentScore = 82;
  if (metrics.paidCount + metrics.overdueCount === 0) {
    paymentScore = 76;
  } else if (metrics.overdueCount === 0 && metrics.paidCount >= 3) {
    paymentScore = 98;
  } else if (metrics.overdueCount === 0) {
    paymentScore = 90;
  } else {
    const penalty = metrics.overdueCount * 16;
    paymentScore = Math.max(25, Math.round(metrics.onTimeRate - penalty * 0.5));
  }

  const paymentStatus =
    paymentScore >= 90 ? 'Excellent' : paymentScore >= 75 ? 'Good' : paymentScore >= 60 ? 'Fair' : 'Critical';

  // 2. Credit Utilization
  let utilScore = 78;
  if (metrics.totalCreditLimit === 0) {
    utilScore = 65;
  } else if (metrics.utilizationRate <= 10) {
    utilScore = 98;
  } else if (metrics.utilizationRate <= 30) {
    utilScore = 88;
  } else if (metrics.utilizationRate <= 50) {
    utilScore = 62;
  } else if (metrics.utilizationRate <= 75) {
    utilScore = 38;
  } else {
    utilScore = 18;
  }

  const utilStatus =
    metrics.totalCreditLimit === 0
      ? 'Fair'
      : metrics.utilizationRate <= 10
        ? 'Excellent'
        : metrics.utilizationRate <= 30
          ? 'Good'
          : metrics.utilizationRate <= 50
            ? 'Needs Attention'
            : 'Critical';

  // 3. Credit Age
  let ageScore = 40;
  if (metrics.avgCreditAgeMonths >= 60) ageScore = 96;
  else if (metrics.avgCreditAgeMonths >= 36) ageScore = 84;
  else if (metrics.avgCreditAgeMonths >= 24) ageScore = 72;
  else if (metrics.avgCreditAgeMonths >= 12) ageScore = 58;
  else if (metrics.avgCreditAgeMonths > 0) ageScore = 42;

  const ageStatus =
    ageScore >= 85 ? 'Excellent' : ageScore >= 70 ? 'Good' : ageScore >= 55 ? 'Fair' : 'Needs Attention';

  // 4. Credit Mix
  let mixScore = 35;
  if (metrics.revolvingCount > 0 && metrics.installmentCount > 0 && metrics.activeAccountsCount >= 3) {
    mixScore = 92;
  } else if (metrics.revolvingCount > 0 && metrics.installmentCount > 0) {
    mixScore = 82;
  } else if (metrics.activeAccountsCount >= 2) {
    mixScore = 66;
  } else if (metrics.activeAccountsCount === 1) {
    mixScore = 48;
  }

  const mixStatus =
    mixScore >= 85 ? 'Excellent' : mixScore >= 75 ? 'Good' : mixScore >= 60 ? 'Fair' : 'Needs Attention';

  // 5. Credit Inquiries
  const inq = Number(recentInquiries) || 0;
  let inquiryScore = 96;
  if (inq === 0) inquiryScore = 96;
  else if (inq === 1) inquiryScore = 86;
  else if (inq === 2) inquiryScore = 70;
  else if (inq === 3) inquiryScore = 52;
  else inquiryScore = 30;

  const inquiryStatus =
    inq <= 1 ? 'Excellent' : inq === 2 ? 'Good' : inq === 3 ? 'Needs Attention' : 'Critical';

  const makeFactor = (key, label, status, normalizedScore, weight, metricValue, metricDisplay, explanation, suggestion) => ({
    key,
    label,
    status,
    impact: normalizedScore >= 75 ? 'Helping' : normalizedScore >= 58 ? 'Neutral' : 'Hurting',
    metricValue,
    metricDisplay,
    normalizedScore,
    weight,
    weightedContribution: Number(((normalizedScore * weight) / 100).toFixed(1)),
    explanation,
    suggestion,
  });

  const factors = {
    paymentHistory: makeFactor(
      'paymentHistory',
      'Payment History',
      paymentStatus,
      paymentScore,
      weights.paymentHistory,
      metrics.onTimeRate,
      `${metrics.onTimeRate}% On-Time (${metrics.overdueCount} overdue)`,
      metrics.overdueCount > 0
        ? `You currently have ${metrics.overdueCount} overdue payment(s), which negatively affects your simulated payment consistency score.`
        : 'Consistent on-time payments are the strongest positive signal in this illustrative credit health model.',
      metrics.overdueCount > 0
        ? 'Clear overdue bills first and enable due-date reminders for every active card and EMI.'
        : 'Maintain your automated payment routine to protect your clean payment track record.'
    ),
    creditUtilization: makeFactor(
      'creditUtilization',
      'Credit Utilization',
      utilStatus,
      utilScore,
      weights.creditUtilization,
      metrics.utilizationRate,
      metrics.totalCreditLimit > 0 ? `${metrics.utilizationRate}% Used` : 'No revolving limit tracked',
      metrics.totalCreditLimit === 0
        ? 'Add your credit cards or credit lines so the model can evaluate your revolving utilization ratio.'
        : metrics.utilizationRate <= 30
          ? `Your revolving utilization of ${metrics.utilizationRate}% is within the generally recommended 30% threshold.`
          : `Using ${metrics.utilizationRate}% of your available credit limit signals higher revolving debt pressure.`,
      metrics.utilizationRate > 30
        ? 'Target paying down revolving balances below 30% (and ideally under 10%) of total credit limits.'
        : 'Keep statement balances low before your monthly statement closing date.'
    ),
    creditAge: makeFactor(
      'creditAge',
      'Credit History Length',
      ageStatus,
      ageScore,
      weights.creditAge,
      metrics.avgCreditAgeMonths,
      metrics.avgCreditAgeMonths > 0
        ? `${(metrics.avgCreditAgeMonths / 12).toFixed(1)} yrs avg (${metrics.oldestAccountMonths} mo oldest)`
        : 'No accounts recorded',
      metrics.avgCreditAgeMonths >= 36
        ? 'A longer average account age demonstrates sustained experience managing credit obligations.'
        : 'Your average credit age is relatively young, which gradually strengthens as existing accounts remain open in good standing.',
      'Avoid closing your oldest fee-free credit accounts unnecessarily so your credit history continues maturing.'
    ),
    creditMix: makeFactor(
      'creditMix',
      'Credit Mix',
      mixStatus,
      mixScore,
      weights.creditMix,
      metrics.activeAccountsCount,
      `${metrics.revolvingCount} Revolving / ${metrics.installmentCount} Installment`,
      metrics.revolvingCount > 0 && metrics.installmentCount > 0
        ? 'Holding both revolving credit (cards) and installment accounts (loans) demonstrates balanced management.'
        : 'Your credit portfolio is concentrated in one category of credit products.',
      'Do not take unnecessary loans just for mix; build variety organically only when financially justified.'
    ),
    creditInquiries: makeFactor(
      'creditInquiries',
      'Recent Credit Inquiries',
      inquiryStatus,
      inquiryScore,
      weights.creditInquiries,
      inq,
      `${inq} hard ${inq === 1 ? 'inquiry' : 'inquiries'} (last 12m)`,
      inq <= 1
        ? 'Minimal recent credit applications indicate stable borrowing demand.'
        : `${inq} recent inquiries suggest frequent credit-seeking behavior in a short window.`,
      inq >= 2
        ? 'Pause new credit card or loan applications for 3–6 months to let recent inquiries age.'
        : 'Continue applying selectively only when you have a clear financial need.'
    ),
  };

  const totalWeighted = Object.values(factors).reduce((sum, f) => sum + f.weightedContribution, 0);
  const simulatedScore = Math.min(900, Math.max(300, Math.round(300 + (totalWeighted / 100) * 600)));

  return {
    simulatedScore,
    scoreCategory: getScoreCategory(simulatedScore),
    factors,
    weights,
  };
}

function evaluateAchievements(metrics, simulatedScore, previousScore, completedRecommendationsCount = 0, existingAchievements = []) {
  const existingMap = new Map(existingAchievements.map((a) => [a.key, a]));

  const definitions = [
    {
      key: 'first_payment',
      title: 'First Payment Completed',
      description: 'Marked at least one EMI or credit card bill as paid in CreditBoost.',
      unlocked: metrics.paidCount >= 1,
    },
    {
      key: 'utilization_under_30',
      title: 'Utilization Under 30%',
      description: 'Maintained total revolving credit utilization at or below 30%.',
      unlocked: metrics.totalCreditLimit > 0 && metrics.utilizationRate <= 30,
    },
    {
      key: 'three_months_ontime',
      title: 'Consistent Payer Streak',
      description: 'Recorded 3 or more on-time payments with zero overdue obligations.',
      unlocked: metrics.paidCount >= 3 && metrics.overdueCount === 0,
    },
    {
      key: 'score_milestone',
      title: 'Credit Improvement Milestone',
      description: 'Reached a simulated credit score of 700+ or improved over your prior baseline.',
      unlocked: simulatedScore >= 700 || simulatedScore - previousScore >= 15,
    },
    {
      key: 'action_taker',
      title: 'Recommendation Champion',
      description: 'Completed 2 or more personalized credit improvement actions.',
      unlocked: completedRecommendationsCount >= 2,
    },
  ];

  return definitions.map((def) => {
    const prev = existingMap.get(def.key);
    return {
      key: def.key,
      title: def.title,
      description: def.description,
      unlocked: def.unlocked,
      unlockedAt: def.unlocked ? (prev?.unlockedAt || new Date()) : null,
    };
  });
}

module.exports = {
  DEFAULT_WEIGHTS,
  getEffectivePaymentStatus,
  getScoreCategory,
  monthsBetween,
  computeFinancialMetrics,
  evaluateCreditFactors,
  evaluateAchievements,
};
