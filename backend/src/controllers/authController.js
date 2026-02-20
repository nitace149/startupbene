const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/response');

// ─── Helper: generate JWT ────────────────────────────────
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

// ─── POST /api/auth/register ─────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Basic presence validation (Mongoose handles format)
    if (!name || !email || !password) {
      return errorResponse(res, 400, 'Name, email, and password are required.');
    }

    // Check for existing user
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return errorResponse(res, 409, 'An account with this email already exists.');
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    return successResponse(
      res,
      { user: user.publicProfile, token },
      201,
      'Registration successful.'
    );
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return errorResponse(res, 401, 'Invalid email or password.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 401, 'Invalid email or password.');
    }

    const token = generateToken(user._id);

    return successResponse(res, { user: user.publicProfile, token }, 200, 'Login successful.');
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/auth/me  (protected) ───────────────────────
const getMe = async (req, res) => {
  // req.user is already populated by the protect middleware
  return successResponse(res, { user: req.user.publicProfile });
};

// ─── POST /api/auth/verify  (protected, simulated) ──────
/**
 * In a real system this would be triggered by an email link
 * or an admin action.  Here we simply toggle the verified flag
 * so the frontend can demonstrate the locked-deal flow.
 */
const verifyAccount = async (req, res, next) => {
  try {
    if (req.user.verified) {
      return successResponse(res, { user: req.user.publicProfile }, 200, 'Account already verified.');
    }

    req.user.verified = true;
    await req.user.save({ validateModifiedOnly: true });

    return successResponse(
      res,
      { user: req.user.publicProfile },
      200,
      'Account verified successfully.'
    );
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, verifyAccount };
