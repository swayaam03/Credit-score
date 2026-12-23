const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ensureDemoUserSeeded, DEMO_CREDENTIALS } = require('../services/demoSeedService');
const { recalculateCreditProfile } = require('../services/creditProfileService');

function signToken(userId) {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validatedBody;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    onboardingCompleted: false,
  });

  await recalculateCreditProfile(user, { recordSnapshot: true });

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    message: 'Registration successful. Please complete your onboarding profile.',
    token,
    user: user.toSafeJSON(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validatedBody;

  if (email === DEMO_CREDENTIALS.email) {
    await ensureDemoUserSeeded();
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id);
  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: user.toSafeJSON(),
  });
});

const demoLogin = asyncHandler(async (req, res) => {
  const demoUser = await ensureDemoUserSeeded();
  const token = signToken(demoUser._id);

  res.json({
    success: true,
    message: 'Signed into CreditBoost Demo Account.',
    token,
    user: demoUser.toSafeJSON(),
    demoCredentials: DEMO_CREDENTIALS,
  });
});

const resetDemo = asyncHandler(async (req, res) => {
  const demoUser = await ensureDemoUserSeeded({ forceReset: true });
  const token = signToken(demoUser._id);

  res.json({
    success: true,
    message: 'Demo workspace reset to initial sample data.',
    token,
    user: demoUser.toSafeJSON(),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeJSON(),
  });
});

module.exports = {
  register,
  login,
  demoLogin,
  resetDemo,
  getMe,
};
