import { Router } from 'express';
import {
  register,
  login,
  getMe,
  logout,
  refreshToken,
  updateProfile,
  changePassword,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  validateRegister,
  validateLogin,
  validateUpdateProfile,
  validateChangePassword,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);
router.get('/me', authenticate, getMe);
router.post('/logout', authenticate, logout);
router.post('/refresh', refreshToken);
router.patch('/profile', authenticate, validateUpdateProfile, updateProfile);
router.patch('/password', authenticate, validateChangePassword, changePassword);

export default router;
