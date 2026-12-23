const mongoose = require('mongoose');

const creditAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    accountType: {
      type: String,
      enum: ['credit_card', 'personal_loan', 'auto_loan', 'home_loan', 'education_loan', 'credit_line'],
      required: [true, 'Account type is required'],
    },
    lenderName: {
      type: String,
      required: [true, 'Lender name is required'],
      trim: true,
      maxlength: 100,
    },
    accountNickname: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    creditLimit: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    outstandingBalance: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    monthlyEmi: {
      type: Number,
      min: 0,
      default: 0,
    },
    openingDate: {
      type: Date,
      required: [true, 'Opening date is required'],
    },
    lastFourDigits: {
      type: String,
      trim: true,
      maxlength: 4,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'closed'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CreditAccount', creditAccountSchema);
