const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getEffectivePaymentStatus } = require('../services/scoringService');
const { recalculateCreditProfile } = require('../services/creditProfileService');

const getPayments = asyncHandler(async (req, res) => {
  const { status = 'all' } = req.query;
  const rawPayments = await Payment.find({ userId: req.user._id })
    .populate('accountId', 'lenderName accountType')
    .sort({ dueDate: 1 });

  const payments = rawPayments.map((p) => {
    const obj = p.toObject();
    obj.effectiveStatus = getEffectivePaymentStatus(obj);
    return obj;
  });

  const filtered = status === 'all' ? payments : payments.filter((p) => p.effectiveStatus === status);

  const summary = {
    total: payments.length,
    overdue: payments.filter((p) => p.effectiveStatus === 'overdue').length,
    dueSoon: payments.filter((p) => p.effectiveStatus === 'due_soon').length,
    upcoming: payments.filter((p) => p.effectiveStatus === 'upcoming').length,
    paid: payments.filter((p) => p.effectiveStatus === 'paid').length,
  };

  res.json({
    success: true,
    payments: filtered,
    summary,
  });
});

const createPayment = asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const dueDate = new Date(data.dueDate);
  const effectiveStatus = getEffectivePaymentStatus({ dueDate, paymentStatus: 'upcoming' });

  const payment = await Payment.create({
    userId: req.user._id,
    accountId: data.accountId || null,
    title: data.title,
    paymentType: data.paymentType,
    amount: data.amount,
    dueDate,
    paymentStatus: effectiveStatus,
    notes: data.notes || '',
  });

  const state = await recalculateCreditProfile(req.user, { recordSnapshot: true });

  const obj = payment.toObject();
  obj.effectiveStatus = effectiveStatus;

  res.status(201).json({
    success: true,
    message: 'Payment reminder added.',
    payment: obj,
    simulatedScore: state.profile.currentScore,
  });
});

const markPaymentPaid = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ _id: req.params.id, userId: req.user._id });
  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  payment.paymentStatus = 'paid';
  payment.paidDate = new Date();
  await payment.save();

  const state = await recalculateCreditProfile(req.user, { recordSnapshot: true });

  const obj = payment.toObject();
  obj.effectiveStatus = 'paid';

  res.json({
    success: true,
    message: 'Payment marked as paid! Your payment consistency metrics have been updated.',
    payment: obj,
    simulatedScore: state.profile.currentScore,
  });
});

const updatePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ _id: req.params.id, userId: req.user._id });
  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  const data = req.validatedBody;
  if (data.title !== undefined) payment.title = data.title;
  if (data.paymentType !== undefined) payment.paymentType = data.paymentType;
  if (data.amount !== undefined) payment.amount = data.amount;
  if (data.dueDate !== undefined) payment.dueDate = new Date(data.dueDate);
  if (data.notes !== undefined) payment.notes = data.notes;
  if (data.accountId !== undefined) payment.accountId = data.accountId || null;

  if (data.paymentStatus === 'paid' && !payment.paidDate) {
    payment.paymentStatus = 'paid';
    payment.paidDate = new Date();
  } else if (data.paymentStatus && data.paymentStatus !== 'paid') {
    payment.paidDate = null;
    payment.paymentStatus = getEffectivePaymentStatus(payment);
  } else if (payment.paymentStatus !== 'paid') {
    payment.paymentStatus = getEffectivePaymentStatus(payment);
  }

  await payment.save();
  await recalculateCreditProfile(req.user, { recordSnapshot: true });

  const obj = payment.toObject();
  obj.effectiveStatus = getEffectivePaymentStatus(obj);

  res.json({
    success: true,
    message: 'Payment updated.',
    payment: obj,
  });
});

const deletePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  await recalculateCreditProfile(req.user, { recordSnapshot: true });

  res.json({
    success: true,
    message: 'Payment record deleted.',
  });
});

module.exports = {
  getPayments,
  createPayment,
  markPaymentPaid,
  updatePayment,
  deletePayment,
};
