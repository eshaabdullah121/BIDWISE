import { Router } from 'express';
import {
  getProfile,
  getSellerDashboard,
  getWatchlist,
  getActiveBids,
  getNotifications,
  markNotificationsRead,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/profile', getProfile);
router.get('/dashboard/seller', getSellerDashboard);
router.get('/watchlist', getWatchlist);
router.get('/bids', getActiveBids);
router.get('/notifications', getNotifications);
router.patch('/notifications/read', markNotificationsRead);

export default router;
