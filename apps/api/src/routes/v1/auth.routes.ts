import express, { Router } from 'express';
const router: Router = express.Router();
import {
  signup,
  login,
  refreshAccessToken,
  logout,
  getUser,
} from '../../controllers/auth.controller.js';
import { authMiddleware, rateLimiter } from '../../middleware/index.js';
import catchAsync from '../../utils/catchAsync.js';

router.post('/signup', rateLimiter.signupLimiter, catchAsync(signup));

router.post('/login', rateLimiter.loginLimiter, catchAsync(login));

router.post('/refresh', rateLimiter.authenticatedLimiter, catchAsync(refreshAccessToken));

router.post('/logout', catchAsync(logout));

router.get(
  '/me',
  rateLimiter.authenticatedLimiter,
  authMiddleware.authenticate,
  catchAsync(getUser)
);

export default router;
