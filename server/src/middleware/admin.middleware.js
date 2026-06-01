import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    throw new ApiError(403, 'Admin access required');
  }
  next();
};

export const preventLastAdminDeletion = asyncHandler(async (req, res, next) => {
  const targetId = req.params.id || req.params.userId;
  const targetUser = await User.findById(targetId);

  if (!targetUser) throw new ApiError(404, 'User not found');
  if (targetUser.role !== 'admin') return next();

  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount <= 1) {
    throw new ApiError(400, 'Cannot remove the last admin account');
  }
  next();
});

export const ownershipOrAdmin = (Model) =>
  asyncHandler(async (req, res, next) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new ApiError(404, 'Resource not found');

    const ownerId = doc.seller?.toString() || doc.user?.toString();
    const isOwner = ownerId === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      throw new ApiError(403, 'Not authorized to perform this action');
    }
    req.doc = doc;
    next();
  });
