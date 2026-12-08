import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';
import { authRepository, Prisma, refreshTokenRepository } from '@click-stream/db';
import { AppError } from '../error/index.js';
import { GetUserResponse, LoginInput, SignupInput } from '../types/auth.types.js';
import {
  generateAccessToken,
  generateRefreshToken,
  VerifiedRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

async function signup(payload: SignupInput) {
  const passwordHash = await bcrypt.hash(payload.password, Number(process.env.SALT_ROUNDS));

  const response = await authRepository.create({
    name: payload.name,
    email: payload.email,
    passwordHash,
  });

  const { passwordHash: _passwordHash, createdAt: _createdAt, id: _id, ...safeResponse } = response;

  return safeResponse;
}

async function login(payload: LoginInput) {
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new AppError('Invalid credentials.', StatusCodes.UNAUTHORIZED, 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials.', StatusCodes.UNAUTHORIZED, 'INVALID_CREDENTIALS');
  }

  const accessToken = generateAccessToken(user.id, user.email);

  const refreshToken = generateRefreshToken(user.id);

  const refreshTokenHash = crypto.createHash('sha256').update(refreshToken.token).digest('hex');

  await refreshTokenRepository.create({
    userId: user.id,
    jti: refreshToken.jti,
    tokenHash: refreshTokenHash,
    expiresAt: refreshToken.expiresAt,
  });

  return {
    accessToken,
    refreshToken,
  };
}

async function refreshAccessToken(refreshToken: string) {
  let payload: VerifiedRefreshToken;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError(
        'Refresh token expired.',
        StatusCodes.UNAUTHORIZED,
        'REFRESH_TOKEN_EXPIRED'
      );
    }

    if (err instanceof jwt.JsonWebTokenError) {
      throw new AppError(
        'Invalid refresh token.',
        StatusCodes.UNAUTHORIZED,
        'INVALID_REFRESH_TOKEN'
      );
    }

    throw err;
  }

  const user = await authRepository.findById(payload.sub);
  const refreshTokenRecord = await refreshTokenRepository.findByJti(payload.jti);
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

  if (
    !refreshTokenRecord ||
    refreshTokenRecord.revokedAt ||
    refreshTokenRecord.expiresAt <= new Date() ||
    refreshTokenRecord.tokenHash !== tokenHash ||
    refreshTokenRecord.userId !== payload.sub
  ) {
    throw new AppError('Invalid refresh token.', StatusCodes.UNAUTHORIZED, 'INVALID_REFRESH_TOKEN');
  }

  const newRefreshToken = generateRefreshToken(payload.sub);
  const accessToken = generateAccessToken(payload.sub, user.email);

  await refreshTokenRepository.update(refreshTokenRecord.id, {
    revokedAt: new Date(),
  });

  await refreshTokenRepository.create({
    userId: payload.sub,
    jti: newRefreshToken.jti,
    tokenHash: crypto.createHash('sha256').update(newRefreshToken.token).digest('hex'),
    expiresAt: newRefreshToken.expiresAt,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}

async function logout(token: string) {
  try {
    const payload: VerifiedRefreshToken = verifyRefreshToken(token);
    const refreshTokenRecord = await refreshTokenRepository.findByJti(payload.jti);

    if (!refreshTokenRecord) return;

    await refreshTokenRepository.update(refreshTokenRecord.id, {
      revokedAt: new Date(),
    });
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) return;

    throw err;
  }

  return;
}

async function getUser(userId: string): Promise<GetUserResponse> {
  const user: Prisma.UserModel = await authRepository.findById(userId);

  const { passwordHash: _passwordHash, createdAt: _createdAt, id: _id, ...safeResponse } = user;

  return safeResponse;
}

export { signup, login, refreshAccessToken, logout, getUser };
