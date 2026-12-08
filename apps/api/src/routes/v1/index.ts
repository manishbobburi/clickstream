import express, { Router } from 'express';
const router: Router = express.Router();

import eventRouter from './event.routes.js';
import authRouter from './auth.routes.js';
import projectRouter from './project.routes.js';

router.use('/events', eventRouter);

router.use('/auth', authRouter);

router.use('/projects', projectRouter);

export default router;
