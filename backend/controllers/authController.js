const crypto = require('crypto');
const User = require('../models/User');
const Cart = require('../models/Cart');
const mailer = require('../utils/mailer');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function sanitizeName(value = '') {
  return String(value).replace(/[<>]/g, '').trim();
}

// Indian mobile number as 10 digits: accepts +91, 0, spaces and dashes the way people type it
function normalizePhone(value = '') {
  let d = String(value).replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
}
const phoneRegex = /^[6-9]\d{9}$/;

function jsonError(res, statusCode, message) {
  return res.status(statusCode).json({ success: false, message });
}

function sendToken(user, statusCode, res, message) {
  const token = user.generateToken();

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: user.toAuthJSON(),
  });
}

function validateRegistration(body) {
  const firstName = sanitizeName(body.firstName);
  const lastName = sanitizeName(body.lastName);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  const phone = normalizePhone(body.phone);

  if (!firstName) return 'First name is required';
  if (!lastName) return 'Last name is required';
  if (!email) return 'Email is required';
  if (!emailRegex.test(email)) return 'Enter a valid email address';
  if (!phone) return 'Mobile number is required';
  if (!phoneRegex.test(phone)) return 'Enter a valid 10-digit mobile number';
  if (password.length < 8) return 'Password must be at least 8 characters, with a letter and a number';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Password needs at least one letter and one number';
  if (body.acceptTerms !== true) return 'Please agree to the Terms and Privacy Policy';

  return null;
}

// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const validationError = validateRegistration(req.body);
    if (validationError) {
      return jsonError(res, 400, validationError);
    }

    const firstName = sanitizeName(req.body.firstName);
    const lastName = sanitizeName(req.body.lastName);
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password);
    const phone = normalizePhone(req.body.phone);

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return jsonError(res, 409, 'An account with this email already exists');
    }
    if (await User.findOne({ phone }).lean()) {
      return jsonError(res, 409, 'An account with this mobile number already exists. Log in with its email instead.');
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      phone,
      termsAcceptedAt: new Date(),
      emailVerified: false,
      phoneVerified: false,
    });

    await Cart.findOneAndUpdate(
      { user: user._id },
      { $setOnInsert: { user: user._id, items: [] } },
      { upsert: true, new: true }
    );

    mailer.on.welcome(user);   // not awaited: the sign-up never waits on email
    sendToken(user, 201, res, 'Account created successfully');
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return jsonError(res, 409, 'An account with this email already exists');
    }
    if (error.code === 11000 && error.keyPattern?.phone) {
      return jsonError(res, 409, 'An account with this mobile number already exists. Log in with its email instead.');
    }
    next(error);
  }
};

// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');

    if (!email || !password) {
      return jsonError(res, 400, 'Email and password are required');
    }
    if (!emailRegex.test(email)) {
      return jsonError(res, 400, 'Enter a valid email address');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.password) {
      return jsonError(res, 401, 'Invalid email or password');
    }

    // after 5 wrong passwords the account waits 15 minutes (stops password guessing, even from many addresses)
    const MAX_TRIES = 5, LOCK_MS = 15 * 60 * 1000;
    if (user.lockUntil && new Date(user.lockUntil).getTime() > Date.now()) {
      return jsonError(res, 429, 'Too many wrong passwords. Please wait 15 minutes, or reset your password.');
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const tries = (Number(user.loginAttempts) || 0) + 1;
      await User.findByIdAndUpdate(user._id, tries >= MAX_TRIES
        ? { loginAttempts: 0, lockUntil: new Date(Date.now() + LOCK_MS) }
        : { loginAttempts: tries });
      return jsonError(res, 401, 'Invalid email or password');
    }
    if (user.loginAttempts || user.lockUntil) await User.findByIdAndUpdate(user._id, { loginAttempts: 0, lockUntil: null });
    await User.findByIdAndUpdate(user._id, {
      $push: {
        activityHistory: {
          $each: [{ type: 'login', description: 'User logged in with email and password' }],
          $slice: -200,
        },
      },
    });

    sendToken(user, 200, res, 'Login successful');
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/auth/logout
exports.logout = (_req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// @route   GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('addresses').populate('wishlist');
    if (!user) {
      return jsonError(res, 404, 'User not found');
    }
    res.status(200).json({ success: true, user: user.toAuthJSON(), data: user });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.firstName !== undefined) updates.firstName = sanitizeName(req.body.firstName);
    if (req.body.lastName !== undefined) updates.lastName = sanitizeName(req.body.lastName);
    if (req.body.name !== undefined) updates.name = sanitizeName(req.body.name);
    if (req.body.phone !== undefined) updates.phone = req.body.phone ? normalizePhone(req.body.phone) : req.body.phone;
    if (req.body.avatar !== undefined) updates.avatar = req.body.avatar;

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: 'Profile updated successfully', user: user.toAuthJSON(), data: user });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 8) {
      return jsonError(res, 400, 'New password must be at least 8 characters');
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(String(currentPassword || ''));
    if (!isMatch) {
      return jsonError(res, 401, 'Current password is incorrect');
    }

    user.password = String(newPassword);
    await user.save();
    mailer.on.passwordChanged(user);
    res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email || !emailRegex.test(email)) {
      return jsonError(res, 400, 'Enter a valid email address');
    }

    // Same answer whether or not the account exists, so this form cannot be used to find out who has an account.
    const genericReply = { success: true, message: 'If an account exists for this email, a reset link has been sent' };
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json(genericReply);
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const frontendUrl = process.env.FRONTEND_URL || `${req.protocol}://${req.get('host')}`;
    const resetUrl = `${frontendUrl.replace(/\/$/, '')}/reset-password.html?token=${resetToken}`;

    await mailer.on.passwordReset(user, resetUrl, 30);   // awaited, so the link is on its way before we answer; never throws

    res.status(200).json({
      ...genericReply,
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/auth/reset-password/:resetToken
exports.resetPassword = async (req, res, next) => {
  try {
    const password = String(req.body.password || '');
    if (password.length < 8) {
      return jsonError(res, 400, 'Password must be at least 8 characters');
    }

    const resetPasswordToken = crypto.createHash('sha256').update(req.params.resetToken).digest('hex');
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return jsonError(res, 400, 'This reset link has expired or was already used. Links work once, for 30 minutes. Ask for a new one with "Forgot password?".');
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    user.loginAttempts = 0;      // a fresh password also lifts a "too many wrong passwords" wait
    user.lockUntil = null;
    await user.save();
    mailer.on.passwordChanged(user);

    sendToken(user, 200, res, 'Password reset successful');
  } catch (error) {
    next(error);
  }
};
