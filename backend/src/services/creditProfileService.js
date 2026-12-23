const CreditProfile = require('../models/CreditProfile');
const CreditAccount = require('../models/CreditAccount');
const Payment = require('../models/Payment');
const Recommendation = require('../models/Recommendation');
const {
  DEFAULT_WEIGHTS,
  computeFinancialMetrics,
  evaluateCreditFactors,
  evaluateAchievements,
} = require('./scoringService');
const { syncRecommendationsForUser } = require('./recommendationEngine');

function formatMonthLabel(date = new Date()) {
  return date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
}

async function recalculateCreditProfile(user, options = {}) {
  const { recordSnapshot = true, customWeights = null } = options;

  const [accounts, payments, existingProfile] = await Promise.all([
    CreditAccount.find({ userId: user._id }).sort({ openingDate: 1 }),
    Payment.find({ userId: user._id }).sort({ dueDate: 1 }),
    CreditProfile.findOne({ userId: user._id }),
  ]);

  const metrics = computeFinancialMetrics(accounts, payments, user);
  const weights = customWeights || existingProfile?.modelWeights || DEFAULT_WEIGHTS;
  const recentInquiries = existingProfile?.recentInquiries ?? 1;

  const evaluation = evaluateCreditFactors(metrics, recentInquiries, weights);

  let profile = existingProfile;
  if (!profile) {
    const initialPrev = Math.max(300, evaluation.simulatedScore - 12);
    profile = new CreditProfile({
      userId: user._id,
      currentScore: evaluation.simulatedScore,
      previousScore: initialPrev,
      scoreCategory: evaluation.scoreCategory,
      recentInquiries,
      modelWeights: evaluation.weights,
      creditFactors: evaluation.factors,
      scoreHistory: [
        {
          month: formatMonthLabel(new Date()),
          score: evaluation.simulatedScore,
          utilizationRate: metrics.utilizationRate,
          onTimeRate: metrics.onTimeRate,
          recordedAt: new Date(),
          source: 'initial_estimate',
        },
      ],
    });
  } else {
    if (profile.currentScore !== evaluation.simulatedScore) {
      profile.previousScore = profile.currentScore;
    }
    profile.currentScore = evaluation.simulatedScore;
    profile.scoreCategory = evaluation.scoreCategory;
    profile.modelWeights = evaluation.weights;
    profile.creditFactors = evaluation.factors;

    if (recordSnapshot) {
      const currentMonth = formatMonthLabel(new Date());
      const lastEntry = profile.scoreHistory[profile.scoreHistory.length - 1];
      if (lastEntry && lastEntry.month === currentMonth) {
        lastEntry.score = evaluation.simulatedScore;
        lastEntry.utilizationRate = metrics.utilizationRate;
        lastEntry.onTimeRate = metrics.onTimeRate;
        lastEntry.recordedAt = new Date();
        lastEntry.source = 'recorded_activity';
      } else {
        profile.scoreHistory.push({
          month: currentMonth,
          score: evaluation.simulatedScore,
          utilizationRate: metrics.utilizationRate,
          onTimeRate: metrics.onTimeRate,
          recordedAt: new Date(),
          source: 'recorded_activity',
        });
      }
    }
  }

  const recommendations = await syncRecommendationsForUser({
    user,
    accounts,
    payments,
    profile,
    metrics,
  });

  const completedRecCount = recommendations.filter((r) => r.status === 'completed').length;
  profile.achievements = evaluateAchievements(
    metrics,
    profile.currentScore,
    profile.previousScore,
    completedRecCount,
    profile.achievements || []
  );

  await profile.save();

  return {
    profile,
    accounts,
    payments: metrics.enrichedPayments,
    metrics,
    recommendations,
  };
}

module.exports = {
  recalculateCreditProfile,
};
