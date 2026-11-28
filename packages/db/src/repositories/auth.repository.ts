import { prisma } from '../client.js';
import { BaseRepository } from './base.repository.js';

export class AuthRepository extends BaseRepository<any> {
  constructor() {
    super(prisma.user);
  }

  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }
}

export const authRepository = new AuthRepository();
