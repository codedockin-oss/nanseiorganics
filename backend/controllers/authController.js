const crypto = require('crypto');
const User = require('../models/User');
const Cart = require('../models/Cart');
const sendEmail = require('../utils/sendEmail');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function sanitizeName(value = '') {
  return String(value).replace(/[<>]/g, '').trim();
}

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

  if (!firstName) return 'First name is required';
  if (!lastName) return 'Last name is required';
  if (!email) return 'Email is required';
  if (!emailRegex.test(email)) return 'Enter a valid email address';
  if (password.length < 8) return 'Password must be at least 8 characters';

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

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return jsonError(res, 409, 'An account with this email already exists');
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      emailVerified: false,
      phoneVerified: false,
    });

    await Cart.findOneAndUpdate(
      { user: user._id },
      { $setOnInsert: { user: user._id, items: [] } },
      { upsert: true, new: true }
    );

    sendToken(user, 201, res, 'Account created successfully');
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return jsonError(res, 409, 'An account with this email already exists');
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
    if (req.body.phone !== undefined) updates.phone = req.body.phone;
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

    try {
      await sendEmail({
        email: user.email,
        subject: 'Reset your Nansei Organics password',
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.6;color:#172116">
            <h2 style="color:#123220">Reset your password</h2>
            <p>Use the secure link below to create a new password. This link expires in 30 minutes.</p>
            <p><a href="${resetUrl}" style="display:inline-block;background:#123220;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:700">Reset Password</a></p>
            <p>If you did not request this, you can ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      console.warn('[Auth] Password reset email failed:', emailError.message);
    }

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

    sendToken(user, 200, res, 'Password reset successful');
  } catch (error) {
    next(error);
  }
};
