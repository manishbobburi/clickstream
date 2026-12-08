import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { SignupSchema } from '@click-stream/shared';
import { authService } from '../services/index.js';
import successResponse from '../utils/common/success-response.js';
import { serverConfig } from '../config/index.js';
import type { LoginInput } from '../types/auth.types.js';
import { AppError } from '../error/index.js';

async function signup(req: Request, res: Response) {
  const result = SignupSchema.safeParse(req.body);

  if (!result.success) {
    throw new AppError(
      'Invalid request payload',
      StatusCodes.BAD_REQUEST,
      'INVALID_PAYLOAD',
      result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
    );
  }

  const record = await authService.signup(result.data);

  return res.status(StatusCodes.CREATED).json(successResponse(record));
}

async function login(req: Request, res: Response) {
  const payload: LoginInput = {
    email: req.body.email,
    password: req.body.password,
  };

  const { accessToken, refreshToken } = await authService.login(payload);

  res.cookie('refreshToken', refreshToken.token, {
    httpOnly: true,
    secure: serverConfig.isProd,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth/refresh',
  });

  return res.status(StatusCodes.OK).json(successResponse({ accessToken }));
}

async function refreshAccessToken(req: Request, res: Response) {
  const token = req.cookies.refreshToken;

  if (!token) {
    throw new AppError(
      'Refresh token missing.',
      StatusCodes.UNAUTHORIZED,
      'REFRESH_TOKEN_NOT_FOUND'
    );
  }

  const { accessToken, refreshToken } = await authService.refreshAccessToken(token);

  res.cookie('refreshToken', refreshToken.token, {
    httpOnly: true,
    secure: serverConfig.isProd,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth/refresh',
  });

  return res.status(StatusCodes.OK).json(successResponse({ accessToken }));
}

async function logout(req: Request, res: Response) {
  const token = req.cookies.refreshToken;

  if (token) {
    await authService.logout(token);
  }

  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: serverConfig.isProd,
    sameSite: 'strict',
    path: '/api/v1/auth/refresh',
  });

  return res.status(StatusCodes.NO_CONTENT).end();
}

async function getUser(req: Request, res: Response) {
  const user = req.user!;
  const userId = user.sub;

  const record = await authService.getUser(userId);

  return res.status(StatusCodes.OK).json(successResponse(record));
}

export { signup, login, refreshAccessToken, logout, getUser };
