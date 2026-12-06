import express, { Router } from 'express';
const router: Router = express.Router();

import { projectController } from '../../controllers/index.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import catchAsync from '../../utils/catchAsync.js';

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

export default router;
