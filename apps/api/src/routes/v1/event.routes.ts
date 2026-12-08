import express, { Router } from 'express';

import { eventController } from '../../controllers/index.js';
import catchAsync from '../../utils/catchAsync.js';

const router: Router = express.Router();

router.post('/', catchAsync(eventController.ingestEvents));

export const projectEventRouter: Router = express.Router({ mergeParams: true });

projectEventRouter.get('/', catchAsync(eventController.getEvents));

projectEventRouter.get('/:eventId', catchAsync(eventController.getEventByEventId));

export default router;
