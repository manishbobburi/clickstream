import { Router } from 'express';

import { exportController } from '../../controllers/index.js';
import catchAsync from '../../utils/catchAsync.js';

const router: Router = Router({ mergeParams: true });

router.post('/events', catchAsync(exportController.exportEvents));

export default router;
