const mongoose = require('mongoose');

const scoreHistoryItemSchema = new mongoose.Schema(
  {
    month: { type: String, required: true },
    score: { type: Number, required: true, min: 300, max: 900 },
    utilizationRate: { type: Number, default: 0 },
    onTimeRate: { type: Number, default: 100 },
    recordedAt: { type: Date, default: Date.now },
    source: {
      type: String,
      enum: ['recorded_activity', 'initial_estimate', 'simulated_model'],
      default: 'simulated_model',
    },
  },
  { _id: false }
);

const factorDetailSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    status: {
      type: String,
      enum: ['Excellent', 'Good', 'Fair', 'Needs Attention', 'Critical'],
      required: true,
    },
    impact: {
      type: String,
      enum: ['Helping', 'Neutral', 'Hurting'],
      required: true,
    },
    metricValue: { type: Number, required: true },
    metricDisplay: { type: String, required: true },
    normalizedScore: { type: Number, required: true, min: 0, max: 100 },
    weight: { type: Number, required: true, min: 0, max: 100 },
    weightedContribution: { type: Number, required: true },
    explanation: { type: String, required: true },
    suggestion: { type: String, required: true },
  },
  { _id: false }
);

const achievementSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    unlocked: { type: Boolean, default: false },
    unlockedAt: { type: Date, default: null },
  },
  { _id: false }
);

const creditProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    currentScore: {
      type: Number,
      required: true,
      min: 300,
      max: 900,
      default: 650,
    },
    previousScore: {
      type: Number,
      required: true,
      min: 300,
      max: 900,
      default: 640,
    },
    scoreCategory: {
      type: String,
      enum: ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'],
      default: 'Good',
    },
    recentInquiries: {
      type: Number,
      default: 1,
      min: 0,
      max: 50,
    },
    modelWeights: {
      paymentHistory: { type: Number, default: 35 },
      creditUtilization: { type: Number, default: 30 },
      creditAge: { type: Number, default: 15 },
      creditMix: { type: Number, default: 10 },
      creditInquiries: { type: Number, default: 10 },
    },
    scoreHistory: {
      type: [scoreHistoryItemSchema],
      default: [],
    },
    creditFactors: {
      paymentHistory: factorDetailSchema,
      creditUtilization: factorDetailSchema,
      creditAge: factorDetailSchema,
      creditMix: factorDetailSchema,
      creditInquiries: factorDetailSchema,
    },
    achievements: {
      type: [achievementSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CreditProfile', creditProfileSchema);
