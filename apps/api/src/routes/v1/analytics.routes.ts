import express, { Router } from 'express';

import { analyticsController } from '../../controllers/index.js';
import catchAsync from '../../utils/catchAsync.js';

const router: Router = express.Router({ mergeParams: true });

router.get('/overview', catchAsync(analyticsController.getOverview));

router.get('/timeseries', catchAsync(analyticsController.getTimeseries));

router.get('/event-timeseries', catchAsync(analyticsController.getEventsTimeseries));

router.get('/breakdown', catchAsync(analyticsController.getBreakdown));

router.get('/top-events', catchAsync(analyticsController.getTopEvents));

router.get('/top-pages', catchAsync(analyticsController.getTopPages));

export default router;
