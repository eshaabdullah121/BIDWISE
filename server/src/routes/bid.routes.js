import { Router } from 'express';
import { placeBid, getBidHistory } from '../controllers/bid.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { bidLimiter } from '../middleware/rateLimiter.js';
import { validatePlaceBid, validateAuctionIdParam } from '../validators/bid.validator.js';

const router = Router();

router.post('/:auctionId', authenticate, bidLimiter, validatePlaceBid, placeBid);
router.get('/:auctionId/history', validateAuctionIdParam, getBidHistory);

export default router;
