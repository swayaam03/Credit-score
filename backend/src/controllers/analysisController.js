const CreditProfile = require('../models/CreditProfile');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateCreditProfile } = require('../services/creditProfileService');
const { DEFAULT_WEIGHTS } = require('../services/scoringService');

const getAnalysis = asyncHandler(async (req, res) => {
  const state = await recalculateCreditProfile(req.user, { recordSnapshot: false });
  res.json({
    success: true,
    currentScore: state.profile.currentScore,
    previousScore: state.profile.previousScore,
    scoreCategory: state.profile.scoreCategory,
    recentInquiries: state.profile.recentInquiries,
    modelWeights: state.profile.modelWeights,
    defaultWeights: DEFAULT_WEIGHTS,
    factors: Object.values(state.profile.creditFactors || {}),
    metrics: state.metrics,
    methodologyNote:
      'CreditBoost uses a transparent, user-configurable educational model to illustrate how payment habits, utilization, account age, credit mix, and inquiries interact. Official credit bureaus use proprietary models that vary by bureau and lender.',
  });
});

const updateModelWeights = asyncHandler(async (req, res) => {
  const weights = req.validatedBody;
  const state = await recalculateCreditProfile(req.user, {
    recordSnapshot: false,
    customWeights: weights,
  });

  res.json({
    success: true,
    message: 'Illustrative model weights updated and score recalculated.',
    currentScore: state.profile.currentScore,
    scoreCategory: state.profile.scoreCategory,
    modelWeights: state.profile.modelWeights,
    factors: Object.values(state.profile.creditFactors || {}),
  });
});

const updateInquiries = asyncHandler(async (req, res) => {
  const count = Math.max(0, Math.min(30, Number(req.body.recentInquiries) || 0));
  await CreditProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { recentInquiries: count } },
    { upsert: true }
  );

  const state = await recalculateCreditProfile(req.user, { recordSnapshot: true });
  res.json({
    success: true,
    message: 'Recent credit inquiries count updated.',
    recentInquiries: state.profile.recentInquiries,
    currentScore: state.profile.currentScore,
    factors: Object.values(state.profile.creditFactors || {}),
  });
});

module.exports = {
  getAnalysis,
  updateModelWeights,
  updateInquiries,
};
