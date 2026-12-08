import express, { Router } from 'express';

import { projectController } from '../../controllers/index.js';
import { projectMiddleware, rateLimiter } from '../../middleware/index.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import catchAsync from '../../utils/catchAsync.js';
import analyticsRouter from './analytics.routes.js';
import { projectEventRouter } from './event.routes.js';
import exportRouter from './export.routes.js';
import writeKeyRouter from './writeKey.routes.js';

const router: Router = express.Router();

router.get('/', authenticate, catchAsync(projectController.getProjectsByUserId));

router.post('/', authenticate, catchAsync(projectController.createProject));

router.post(
  '/:projectId/assets',
  authenticate,
  catchAsync(projectController.initializeProjectAsset)
);

router.post(
  '/:projectId/assets/:assetId/confirm',
  authenticate,
  catchAsync(projectController.confirmProjectAsset)
);

router.use(
  '/:projectId/analytics',
  authenticate,
  rateLimiter.authenticatedLimiter,
  catchAsync(projectMiddleware.requireProjectAccess),
  analyticsRouter
);

router.use(
  '/:projectId/events',
  authenticate,
  rateLimiter.authenticatedLimiter,
  catchAsync(projectMiddleware.requireProjectAccess),
  projectEventRouter
);

router.use(
  '/:projectId/write-keys',
  authenticate,
  catchAsync(projectMiddleware.requireProjectAccess),
  writeKeyRouter
);

router.use(
  '/:projectId/export',
  authenticate,
  rateLimiter.authenticatedLimiter,
  catchAsync(projectMiddleware.requireProjectAccess),
  exportRouter
);

export default router;
