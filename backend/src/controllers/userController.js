const User = require('../models/User');
const CreditAccount = require('../models/CreditAccount');
const CreditProfile = require('../models/CreditProfile');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateCreditProfile } = require('../services/creditProfileService');

const completeOnboarding = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (data.email && data.email !== user.email) {
    const emailTaken = await User.findOne({ email: data.email, _id: { $ne: user._id } });
    if (emailTaken) {
      throw new ApiError(409, 'Email address is already in use by another account.');
    }
    user.email = data.email;
  }

  user.name = data.name;
  user.monthlyIncome = data.monthlyIncome;
  user.employmentType = data.employmentType;
  user.existingCreditCardsCount = data.existingCreditCardsCount;
  user.activeLoansCount = data.activeLoansCount;
  user.outstandingLoanAmount = data.outstandingLoanAmount;
  user.activeCreditAccountsCount = data.activeCreditAccountsCount;
  user.onboardingCompleted = true;
  await user.save();

  // Seed starter accounts from onboarding estimates if user has zero accounts yet
  const existingAccountsCount = await CreditAccount.countDocuments({ userId: user._id });
  if (existingAccountsCount === 0) {
    const starterAccounts = [];
    const openingDefault = new Date();
    openingDefault.setMonth(openingDefault.getMonth() - 18);

    if (data.existingCreditCardsCount > 0 || data.totalCreditLimitEstimate > 0) {
      const limit = data.totalCreditLimitEstimate > 0 ? data.totalCreditLimitEstimate : data.existingCreditCardsCount * 50000;
      const balance = Math.min(limit * 2, data.totalCardBalanceEstimate || Math.round(limit * 0.28));
      starterAccounts.push({
        userId: user._id,
        accountType: 'credit_card',
        lenderName: data.existingCreditCardsCount > 1 ? `Primary Credit Cards (${data.existingCreditCardsCount})` : 'Primary Credit Card',
        accountNickname: 'Onboarding Estimate',
        creditLimit: limit,
        outstandingBalance: balance,
        monthlyEmi: 0,
        openingDate: openingDefault,
        status: 'active',
      });
    }

    if (data.activeLoansCount > 0 && data.outstandingLoanAmount > 0) {
      const loanOpen = new Date();
      loanOpen.setMonth(loanOpen.getMonth() - 14);
      starterAccounts.push({
        userId: user._id,
        accountType: 'personal_loan',
        lenderName: data.activeLoansCount > 1 ? `Active Loans (${data.activeLoansCount})` : 'Active Installment Loan',
        accountNickname: 'Onboarding Loan Summary',
        creditLimit: Math.round(data.outstandingLoanAmount * 1.35),
        outstandingBalance: data.outstandingLoanAmount,
        monthlyEmi: Math.round(data.outstandingLoanAmount * 0.032),
        openingDate: loanOpen,
        status: 'active',
      });
    }

    if (starterAccounts.length > 0) {
      await CreditAccount.insertMany(starterAccounts);
    }
  }

  let profile = await CreditProfile.findOne({ userId: user._id });
  if (!profile) {
    profile = new CreditProfile({ userId: user._id, recentInquiries: data.recentInquiries ?? 1 });
    await profile.save();
  } else if (typeof data.recentInquiries === 'number') {
    profile.recentInquiries = data.recentInquiries;
    await profile.save();
  }

  const state = await recalculateCreditProfile(user, { recordSnapshot: true });

  res.json({
    success: true,
    message: 'Onboarding completed and your CreditBoost profile is ready.',
    user: user.toSafeJSON(),
    profile: state.profile,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (data.name !== undefined) user.name = data.name;
  if (data.monthlyIncome !== undefined) user.monthlyIncome = data.monthlyIncome;
  if (data.employmentType !== undefined) user.employmentType = data.employmentType;
  await user.save();

  if (data.recentInquiries !== undefined) {
    await CreditProfile.findOneAndUpdate(
      { userId: user._id },
      { $set: { recentInquiries: data.recentInquiries } },
      { upsert: true }
    );
  }

  const state = await recalculateCreditProfile(user, { recordSnapshot: true });

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: user.toSafeJSON(),
    profile: state.profile,
  });
});

module.exports = {
  completeOnboarding,
  updateProfile,
};
