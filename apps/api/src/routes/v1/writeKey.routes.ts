import express, { Router } from 'express';

import { writeKeyController } from '../../controllers/index.js';
import { rateLimiter } from '../../middleware/index.js';
import catchAsync from '../../utils/catchAsync.js';

const router: Router = express.Router({ mergeParams: true });

router.post('/', rateLimiter.mutationLimiter, catchAsync(writeKeyController.createWriteKey));

router.get('/', rateLimiter.authenticatedLimiter, catchAsync(writeKeyController.listWriteKeys));

router.post(
  '/:writeKeyId/revoke',
  rateLimiter.mutationLimiter,
  catchAsync(writeKeyController.revokeWriteKey)
);

export default router;
