import { body, param } from 'express-validator';
import { handleValidationErrors } from './auth.validator.js';

export const validatePlaceBid = [
  param('auctionId').isMongoId().withMessage('Invalid auction ID'),
  body('amount').isFloat({ min: 0 }).withMessage('Bid amount must be a positive number'),
  handleValidationErrors,
];

export const validateAuctionIdParam = [
  param('auctionId').isMongoId().withMessage('Invalid auction ID'),
  handleValidationErrors,
];
