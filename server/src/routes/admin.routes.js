import { Router } from 'express';
import {
  getDashboard,
  getUsers,
  updateUserStatus,
  getPendingAuctions,
  approveAuction,
  rejectAuction,
  getAllAuctions,
  adminDeleteAuction,
  toggleFeatured,
  forceEndAuction,
  getReports,
  resolveReport,
  getRevenueAnalytics,
  createAdmin,
  getLogs,
  getAllBids,
  adminUpdateBid,
  adminDeleteBid,
  resetDemoData,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { adminOnly, preventLastAdminDeletion } from '../middleware/admin.middleware.js';

const router = Router();

router.use(authenticate, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);
router.delete('/users/:id', preventLastAdminDeletion, async (req, res, next) => {
  try {
    const { User } = await import('../models/User.model.js');
    const { logAdminAction } = await import('../services/adminLog.service.js');
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      const { ApiError } = await import('../utils/ApiError.js');
      return next(new ApiError(404, 'User not found'));
    }
    await logAdminAction({ adminId: req.user._id, action: 'DELETE_USER', targetType: 'User', targetId: user._id, details: { email: user.email } });
    const { ApiResponse } = await import('../utils/ApiResponse.js');
    return res.json(new ApiResponse(200, {}, 'User deleted'));
  } catch (err) {
    next(err);
  }
});

router.get('/auctions', getAllAuctions);
router.get('/auctions/pending', getPendingAuctions);
router.patch('/auctions/:id/approve', approveAuction);
router.patch('/auctions/:id/reject', rejectAuction);
router.patch('/auctions/:id/featured', toggleFeatured);
router.patch('/auctions/:id/force-end', forceEndAuction);
router.delete('/auctions/:id', adminDeleteAuction);

router.get('/reports', getReports);
router.patch('/reports/:id', resolveReport);

router.get('/bids', getAllBids);
router.patch('/bids/:id', adminUpdateBid);
router.delete('/bids/:id', adminDeleteBid);

router.post('/reset-demo', resetDemoData);

router.get('/analytics/revenue', getRevenueAnalytics);
router.post('/create-admin', createAdmin);
router.get('/logs', getLogs);

export default router;
