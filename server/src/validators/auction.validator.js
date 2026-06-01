import { body, param, query } from 'express-validator';
import { handleValidationErrors } from './auth.validator.js';

const CATEGORIES = [
  'electronics', 'furniture', 'antiques', 'tech', 'fashion',
  'vehicles', 'collectibles', 'books', 'home', 'gaming', 'others',
];

export const validateCreateAuction = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3, max: 120 }).withMessage('Title must be 3-120 characters'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 5000 }).withMessage('Description too long'),
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('condition').isIn(['new', 'used', 'refurbished']).withMessage('Condition must be new, used, or refurbished'),
  body('startingPrice').isFloat({ min: 0 }).withMessage('Starting price must be a positive number'),
  body('bidIncrement').optional().isFloat({ min: 1 }).withMessage('Bid increment must be at least 1'),
  body('startTime').optional().isISO8601().withMessage('Valid start time is required'),
  body('endTime')
    .isISO8601().withMessage('Valid end time is required')
    .custom((endTime) => {
      if (new Date(endTime) <= new Date()) {
        throw new Error('End time must be in the future');
      }
      return true;
    }),
  body('buyNowPrice').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Buy now price must be a positive number'),
  body('reservePrice').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Reserve price must be a positive number'),
  body('location').optional().trim().isLength({ max: 100 }).withMessage('Location too long'),
  handleValidationErrors,
];

export const validateUpdateAuction = [
  body('title').optional().trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3-120 characters'),
  body('description').optional().trim().isLength({ max: 5000 }).withMessage('Description too long'),
  body('category').optional().isIn(CATEGORIES).withMessage(`Invalid category`),
  body('condition').optional().isIn(['new', 'used', 'refurbished']).withMessage('Invalid condition'),
  body('buyNowPrice').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Buy now price must be positive'),
  body('location').optional().trim().isLength({ max: 100 }),
  handleValidationErrors,
];

export const validateAuctionId = [
  param('id').isMongoId().withMessage('Invalid auction ID'),
  handleValidationErrors,
];
