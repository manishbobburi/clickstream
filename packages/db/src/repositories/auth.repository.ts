import { prisma } from '../client.js';
import { BaseRepository } from './base.repository.js';

export class AuthRepository extends BaseRepository<any> {
  constructor() {
    super(prisma.user);
  }
}

export const authRepository = new AuthRepository();
