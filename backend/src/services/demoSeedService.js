const User = require('../models/User');
const CreditProfile = require('../models/CreditProfile');
const CreditAccount = require('../models/CreditAccount');
const Payment = require('../models/Payment');
const Recommendation = require('../models/Recommendation');
const { recalculateCreditProfile } = require('./creditProfileService');

const DEMO_CREDENTIALS = {
  email: 'demo@creditboost.app',
  password: 'Demo@1234',
};

function monthsAgo(n) {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d;
}

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

function buildDemoHistory() {
  return [
    { month: monthsAgo(5).toLocaleString('en-US', { month: 'short', year: '2-digit' }), score: 632, utilizationRate: 64, onTimeRate: 83, recordedAt: monthsAgo(5), source: 'simulated_model' },
    { month: monthsAgo(4).toLocaleString('en-US', { month: 'short', year: '2-digit' }), score: 646, utilizationRate: 58, onTimeRate: 86, recordedAt: monthsAgo(4), source: 'simulated_model' },
    { month: monthsAgo(3).toLocaleString('en-US', { month: 'short', year: '2-digit' }), score: 661, utilizationRate: 51, onTimeRate: 89, recordedAt: monthsAgo(3), source: 'simulated_model' },
    { month: monthsAgo(2).toLocaleString('en-US', { month: 'short', year: '2-digit' }), score: 674, utilizationRate: 46, onTimeRate: 91, recordedAt: monthsAgo(2), source: 'recorded_activity' },
    { month: monthsAgo(1).toLocaleString('en-US', { month: 'short', year: '2-digit' }), score: 688, utilizationRate: 42, onTimeRate: 92, recordedAt: monthsAgo(1), source: 'recorded_activity' },
  ];
}

async function ensureDemoUserSeeded({ forceReset = false } = {}) {
  let demoUser = await User.findOne({ email: DEMO_CREDENTIALS.email });

  if (demoUser && !forceReset) {
    return demoUser;
  }

  if (demoUser && forceReset) {
    await Promise.all([
      CreditAccount.deleteMany({ userId: demoUser._id }),
      Payment.deleteMany({ userId: demoUser._id }),
      Recommendation.deleteMany({ userId: demoUser._id }),
      CreditProfile.deleteMany({ userId: demoUser._id }),
      User.deleteOne({ _id: demoUser._id }),
    ]);
  }

  demoUser = await User.create({
    name: 'Aarav Mehta (Demo)',
    email: DEMO_CREDENTIALS.email,
    password: DEMO_CREDENTIALS.password,
    monthlyIncome: 115000,
    employmentType: 'salaried',
    existingCreditCardsCount: 3,
    activeLoansCount: 2,
    outstandingLoanAmount: 435000,
    activeCreditAccountsCount: 5,
    onboardingCompleted: true,
    isDemo: true,
  });

  const createdAccounts = await CreditAccount.insertMany([
    {
      userId: demoUser._id,
      accountType: 'credit_card',
      lenderName: 'HDFC Regalia Card',
      accountNickname: 'Primary Rewards Card',
      creditLimit: 200000,
      outstandingBalance: 108000,
      monthlyEmi: 0,
      openingDate: monthsAgo(46),
      lastFourDigits: '4821',
      status: 'active',
    },
    {
      userId: demoUser._id,
      accountType: 'credit_card',
      lenderName: 'ICICI Amazon Pay Card',
      accountNickname: 'Online Cashback',
      creditLimit: 120000,
      outstandingBalance: 38000,
      monthlyEmi: 0,
      openingDate: monthsAgo(28),
      lastFourDigits: '9104',
      status: 'active',
    },
    {
      userId: demoUser._id,
      accountType: 'credit_card',
      lenderName: 'Axis Ace Credit Card',
      accountNickname: 'Bill Pay Card',
      creditLimit: 80000,
      outstandingBalance: 14000,
      monthlyEmi: 0,
      openingDate: monthsAgo(15),
      lastFourDigits: '3319',
      status: 'active',
    },
    {
      userId: demoUser._id,
      accountType: 'auto_loan',
      lenderName: 'SBI Car Loan',
      accountNickname: 'Sedan Auto Loan',
      creditLimit: 600000,
      outstandingBalance: 315000,
      monthlyEmi: 14800,
      openingDate: monthsAgo(32),
      lastFourDigits: '7702',
      status: 'active',
    },
    {
      userId: demoUser._id,
      accountType: 'personal_loan',
      lenderName: 'Kotak Mahindra Personal Loan',
      accountNickname: 'Home Renovation Loan',
      creditLimit: 250000,
      outstandingBalance: 120000,
      monthlyEmi: 9400,
      openingDate: monthsAgo(14),
      lastFourDigits: '5510',
      status: 'active',
    },
  ]);

  const [hdfcCard, iciciCard, axisCard, sbiLoan, kotakLoan] = createdAccounts;

  await Payment.insertMany([
    {
      userId: demoUser._id,
      accountId: hdfcCard._id,
      title: 'HDFC Regalia Monthly Statement',
      paymentType: 'credit_card_bill',
      amount: 18500,
      dueDate: daysFromNow(3),
      paymentStatus: 'due_soon',
      notes: 'Statement balance due in 3 days',
    },
    {
      userId: demoUser._id,
      accountId: axisCard._id,
      title: 'Axis Ace Card Minimum/Statement Bill',
      paymentType: 'credit_card_bill',
      amount: 5200,
      dueDate: daysFromNow(-4),
      paymentStatus: 'overdue',
      notes: 'Missed statement due date — clear immediately',
    },
    {
      userId: demoUser._id,
      accountId: sbiLoan._id,
      title: 'SBI Car Loan EMI',
      paymentType: 'emi',
      amount: 14800,
      dueDate: daysFromNow(11),
      paymentStatus: 'upcoming',
      notes: 'Monthly auto loan installment',
    },
    {
      userId: demoUser._id,
      accountId: kotakLoan._id,
      title: 'Kotak Personal Loan EMI',
      paymentType: 'emi',
      amount: 9400,
      dueDate: daysFromNow(16),
      paymentStatus: 'upcoming',
      notes: 'Scheduled monthly EMI',
    },
    {
      userId: demoUser._id,
      accountId: iciciCard._id,
      title: 'ICICI Amazon Pay Bill (Last Month)',
      paymentType: 'credit_card_bill',
      amount: 12400,
      dueDate: daysFromNow(-22),
      paymentStatus: 'paid',
      paidDate: daysFromNow(-24),
      notes: 'Paid 2 days before due date',
    },
    {
      userId: demoUser._id,
      accountId: sbiLoan._id,
      title: 'SBI Car Loan EMI (Last Month)',
      paymentType: 'emi',
      amount: 14800,
      dueDate: daysFromNow(-19),
      paymentStatus: 'paid',
      paidDate: daysFromNow(-19),
      notes: 'Auto-debit completed on time',
    },
    {
      userId: demoUser._id,
      accountId: hdfcCard._id,
      title: 'HDFC Regalia Statement (2 Months Ago)',
      paymentType: 'credit_card_bill',
      amount: 21000,
      dueDate: daysFromNow(-52),
      paymentStatus: 'paid',
      paidDate: daysFromNow(-55),
      notes: 'Paid ahead of cycle',
    },
  ]);

  await CreditProfile.create({
    userId: demoUser._id,
    currentScore: 688,
    previousScore: 674,
    scoreCategory: 'Good',
    recentInquiries: 3,
    scoreHistory: buildDemoHistory(),
  });

  await recalculateCreditProfile(demoUser, { recordSnapshot: true });

  return demoUser;
}

module.exports = {
  DEMO_CREDENTIALS,
  ensureDemoUserSeeded,
};
