import { Router } from 'express';
import {
  getAuctions,
  getAuction,
  createAuction,
  updateAuction,
  deleteAuction,
  getMyAuctions,
  toggleWatch,
  buyNow,
} from '../controllers/auction.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { handleUpload } from '../middleware/upload.middleware.js';
import {
  validateCreateAuction,
  validateUpdateAuction,
  validateAuctionId,
} from '../validators/auction.validator.js';

const router = Router();

router.get('/my', authenticate, getMyAuctions);
router.get('/', optionalAuth, getAuctions);
router.post('/', authenticate, handleUpload, validateCreateAuction, createAuction);
router.get('/:id', optionalAuth, validateAuctionId, getAuction);
router.patch('/:id', authenticate, handleUpload, validateAuctionId, validateUpdateAuction, updateAuction);
router.delete('/:id', authenticate, validateAuctionId, deleteAuction);
router.patch('/:id/watch', authenticate, validateAuctionId, toggleWatch);
router.post('/:id/buynow', authenticate, validateAuctionId, buyNow);

export default router;
