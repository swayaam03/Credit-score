const asyncHandler = require('../utils/asyncHandler');
const { recalculateCreditProfile } = require('../services/creditProfileService');

const getProgress = asyncHandler(async (req, res) => {
  const state = await recalculateCreditProfile(req.user, { recordSnapshot: false });
  const { profile, metrics, recommendations } = state;

  const history = profile.scoreHistory || [];
  const firstScore = history[0]?.score ?? profile.previousScore;
  const latestScore = profile.currentScore;

  // Illustrative projection for next 3 months assuming user keeps utilization < 30% & pays on time
  const projectedNext = [];
  let projScore = latestScore;
  const hasRoomToImprove = metrics.utilizationRate > 30 || metrics.overdueCount > 0 || latestScore < 780;
  for (let i = 1; i <= 3; i += 1) {
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + i);
    const step = hasRoomToImprove ? 10 : 3;
    projScore = Math.min(860, projScore + step);
    projectedNext.push({
      month: `${futureDate.toLocaleString('en-US', { month: 'short', year: '2-digit' })} (Proj.)`,
      score: projScore,
      source: 'simulated_projection',
      isProjected: true,
    });
  }

  const completedRecommendations = recommendations.filter((r) => r.status === 'completed');

  res.json({
    success: true,
    summary: {
      currentScore: latestScore,
      startingScore: firstScore,
      netChange: latestScore - firstScore,
      onTimeRate: metrics.onTimeRate,
      paidPaymentsCount: metrics.paidCount,
      overduePaymentsCount: metrics.overdueCount,
      currentUtilization: metrics.utilizationRate,
      completedRecommendationsCount: completedRecommendations.length,
      totalRecommendationsCount: recommendations.length,
    },
    recordedHistory: history.map((h) => ({
      month: h.month,
      score: h.score,
      utilizationRate: h.utilizationRate,
      onTimeRate: h.onTimeRate,
      source: h.source,
      isProjected: false,
    })),
    projectedTrajectory: projectedNext,
    achievements: profile.achievements,
    completedRecommendations,
    projectionDisclaimer:
      'Recorded history reflects actions and estimates logged in CreditBoost. Projected trajectory points are purely illustrative simulations and do not guarantee future credit bureau scores.',
  });
});

module.exports = { getProgress };
