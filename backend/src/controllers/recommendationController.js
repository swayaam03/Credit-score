const Recommendation = require('../models/Recommendation');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateCreditProfile } = require('../services/creditProfileService');

const getRecommendations = asyncHandler(async (req, res) => {
  let recommendations = await Recommendation.find({ userId: req.user._id }).sort({ status: 1, createdAt: -1 });
  if (recommendations.length === 0) {
    const state = await recalculateCreditProfile(req.user, { recordSnapshot: false });
    recommendations = state.recommendations;
  }

  const priorityOrder = { High: 1, Medium: 2, Low: 3 };
  recommendations.sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    return (priorityOrder[a.priority] || 4) - (priorityOrder[b.priority] || 4);
  });

  res.json({
    success: true,
    recommendations,
    counts: {
      total: recommendations.length,
      pending: recommendations.filter((r) => r.status === 'pending').length,
      inProgress: recommendations.filter((r) => r.status === 'in_progress').length,
      completed: recommendations.filter((r) => r.status === 'completed').length,
    },
  });
});

const updateRecommendationStatus = asyncHandler(async (req, res) => {
  const rec = await Recommendation.findOne({ _id: req.params.id, userId: req.user._id });
  if (!rec) {
    throw new ApiError(404, 'Recommendation not found.');
  }

  const { status } = req.validatedBody;
  rec.status = status;
  rec.completedAt = status === 'completed' ? new Date() : null;
  await rec.save();

  await recalculateCreditProfile(req.user, { recordSnapshot: false });

  res.json({
    success: true,
    message:
      status === 'completed'
        ? 'Recommendation marked as completed!'
        : `Recommendation status updated to ${status.replace('_', ' ')}.`,
    recommendation: rec,
  });
});

const refreshRecommendations = asyncHandler(async (req, res) => {
  const state = await recalculateCreditProfile(req.user, { recordSnapshot: false });
  res.json({
    success: true,
    message: 'Recommendations refreshed based on your latest financial profile.',
    recommendations: state.recommendations,
  });
});

module.exports = {
  getRecommendations,
  updateRecommendationStatus,
  refreshRecommendations,
};
