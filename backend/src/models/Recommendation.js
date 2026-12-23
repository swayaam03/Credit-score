const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ruleKey: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['utilization', 'payments', 'inquiries', 'credit_age', 'credit_mix', 'general'],
      default: 'general',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    problemIdentified: {
      type: String,
      required: true,
    },
    whyItMatters: {
      type: String,
      required: true,
    },
    recommendedAction: {
      type: String,
      required: true,
    },
    expectedBenefit: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

recommendationSchema.index({ userId: 1, ruleKey: 1 }, { unique: true });

module.exports = mongoose.model('Recommendation', recommendationSchema);
