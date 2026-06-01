import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  setTokenCookies,
  clearTokenCookies,
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'buyer' } = req.body;

  if (role === 'admin') throw new ApiError(403, 'Cannot self-register as admin');

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already registered');

  const user = await User.create({ name, email, password, role, activeRole: role });

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, refreshToken);

  return res.status(201).json(
    new ApiResponse(201, {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        activeRole: user.activeRole,
        avatar: user.avatar,
        isBanned: user.isBanned,
      },
    }, 'Registration successful')
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user) throw new ApiError(401, 'Invalid email or password');
  if (user.isBanned) throw new ApiError(403, 'Your account has been banned');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, refreshToken);

  return res.json(
    new ApiResponse(200, {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        activeRole: user.activeRole,
        avatar: user.avatar,
        isBanned: user.isBanned,
        watchlist: user.watchlist,
      },
    }, 'Login successful')
  );
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('watchlist', '_id title slug status currentBid endTime images');
  return res.json(new ApiResponse(200, { user }));
});

export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { refreshToken: '' });
  clearTokenCookies(res);
  return res.json(new ApiResponse(200, {}, 'Logged out successfully'));
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, 'Refresh token required');

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.userId).select('+refreshToken');
  if (!user || user.refreshToken !== token) throw new ApiError(401, 'Invalid refresh token');

  const accessToken = generateAccessToken(user._id, user.role);
  const newRefreshToken = generateRefreshToken(user._id);
  user.refreshToken = newRefreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, newRefreshToken);
  return res.json(new ApiResponse(200, {}, 'Token refreshed'));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, avatar, activeRole } = req.body;
  const updates = {};

  if (name) updates.name = name;
  if (avatar !== undefined) updates.avatar = avatar;

  if (email && email !== req.user.email) {
    const exists = await User.findOne({ email });
    if (exists) throw new ApiError(409, 'Email already in use');
    updates.email = email;
  }

  if (activeRole) {
    if (req.user.role === 'admin' && activeRole !== 'admin') {
      throw new ApiError(400, 'Admins cannot switch roles');
    }
    if (activeRole === 'admin' && req.user.role !== 'admin') {
      throw new ApiError(403, 'Cannot switch to admin role');
    }
    if (!['buyer', 'seller'].includes(activeRole) && req.user.role !== 'admin') {
      throw new ApiError(400, 'Invalid role');
    }
    updates.activeRole = activeRole;
    if (req.user.role !== 'admin') {
      updates.role = activeRole;
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  return res.json(new ApiResponse(200, { user }, 'Profile updated'));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(400, 'Current password is incorrect');

  user.password = newPassword;
  await user.save();

  clearTokenCookies(res);
  return res.json(new ApiResponse(200, {}, 'Password changed. Please log in again.'));
});
