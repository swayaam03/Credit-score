const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CreditAccount',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Payment title is required'],
      trim: true,
      maxlength: 120,
    },
    paymentType: {
      type: String,
      enum: ['credit_card_bill', 'emi', 'loan_installment', 'other'],
      required: true,
      default: 'credit_card_bill',
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [1, 'Amount must be greater than 0'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    paymentStatus: {
      type: String,
      enum: ['upcoming', 'due_soon', 'overdue', 'paid'],
      default: 'upcoming',
    },
    paidDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Payment', paymentSchema);
