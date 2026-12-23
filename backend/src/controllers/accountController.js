const CreditAccount = require('../models/CreditAccount');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateCreditProfile } = require('../services/creditProfileService');

const getAccounts = asyncHandler(async (req, res) => {
  const { search = '', accountType = 'all', status = 'all' } = req.query;
  const query = { userId: req.user._id };

  if (accountType !== 'all') {
    query.accountType = accountType;
  }
  if (status !== 'all') {
    query.status = status;
  }
  if (search.trim()) {
    query.$or = [
      { lenderName: { $regex: search.trim(), $options: 'i' } },
      { accountNickname: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const accounts = await CreditAccount.find(query).sort({ createdAt: -1 });
  res.json({
    success: true,
    accounts,
  });
});

const createAccount = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const account = await CreditAccount.create({
    userId: req.user._id,
    ...data,
    openingDate: new Date(data.openingDate),
  });

  const state = await recalculateCreditProfile(req.user, { recordSnapshot: true });

  res.status(201).json({
    success: true,
    message: 'Credit account added and dashboard metrics updated.',
    account,
    simulatedScore: state.profile.currentScore,
    utilizationRate: state.metrics.utilizationRate,
  });
});

const updateAccount = asyncHandler(async (req, res) => {
  const account = await CreditAccount.findOne({ _id: req.params.id, userId: req.user._id });
  if (!account) {
    throw new ApiError(404, 'Credit account not found.');
  }

  const data = req.validatedBody;
  Object.assign(account, {
    ...data,
    ...(data.openingDate ? { openingDate: new Date(data.openingDate) } : {}),
  });
  await account.save();

  const state = await recalculateCreditProfile(req.user, { recordSnapshot: true });

  res.json({
    success: true,
    message: 'Credit account updated.',
    account,
    simulatedScore: state.profile.currentScore,
    utilizationRate: state.metrics.utilizationRate,
  });
});

const deleteAccount = asyncHandler(async (req, res) => {
  const account = await CreditAccount.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!account) {
    throw new ApiError(404, 'Credit account not found.');
  }

  const state = await recalculateCreditProfile(req.user, { recordSnapshot: true });

  res.json({
    success: true,
    message: 'Credit account deleted.',
    simulatedScore: state.profile.currentScore,
    utilizationRate: state.metrics.utilizationRate,
  });
});

module.exports = {
  getAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
};
