import { prisma } from '../client.js';
import { AssetOwnerType, AssetPurpose, AssetStatus } from '../../generated/prisma/enums.js';
import { RepositoryError } from '../errors/index.js';

type CreatePendingAssetInput = {
  ownerType: AssetOwnerType;
  ownerId: string;
  uploadedById: string;
  purpose: AssetPurpose;
  objectKey: string;
  filename: string;
  mimeType: string;
  size: number;
  expiresAt: Date;
};

class AssetRepository {
  async createPendingAsset(input: CreatePendingAssetInput) {
    return prisma.asset.create({
      data: {
        ...input,
        status: AssetStatus.PENDING,
      },
    });
  }

  async findById(id: string) {
    return prisma.asset.findUnique({
      where: { id },
    });
  }

  async attachProjectLogo({
    assetId,
    projectId,
    userId,
  }: {
    assetId: string;
    projectId: string;
    userId: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.findFirst({
        where: {
          id: projectId,
          userId,
        },
        select: {
          id: true,
          logoAssetId: true,
        },
      });

      if (!project) {
        throw new RepositoryError('Project not found or access denied', 'PROJECT_NOT_FOUND');
      }

      const asset = await tx.asset.findFirst({
        where: {
          id: assetId,
          ownerType: AssetOwnerType.PROJECT,
          ownerId: projectId,
          uploadedById: userId,
          purpose: AssetPurpose.PROJECT_LOGO,
          status: AssetStatus.PENDING,
        },
      });

      if (!asset) {
        throw new RepositoryError(
          'Invalid or unavailable project logo asset',
          'INVALID_PROJECT_LOGO_ASSET'
        );
      }

      if (project.logoAssetId) {
        await tx.asset.updateMany({
          where: {
            id: project.logoAssetId,
            status: AssetStatus.ATTACHED,
          },
          data: {
            status: AssetStatus.DELETING,
          },
        });
      }

      await tx.project.update({
        where: { id: projectId },
        data: {
          logoAssetId: assetId,
        },
      });

      await tx.asset.update({
        where: { id: assetId },
        data: {
          status: AssetStatus.ATTACHED,
        },
      });

      return asset;
    });
  }

  async attachUserAvatar({ assetId, userId }: { assetId: string; userId: string }) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          avatarAssetId: true,
        },
      });

      if (!user) {
        throw new RepositoryError('User not found', 'USER_NOT_FOUND');
      }

      const asset = await tx.asset.findFirst({
        where: {
          id: assetId,
          ownerType: AssetOwnerType.USER,
          ownerId: userId,
          uploadedById: userId,
          purpose: AssetPurpose.USER_AVATAR,
          status: AssetStatus.PENDING,
        },
      });

      if (!asset) {
        throw new RepositoryError('Invalid or unavailable avatar asset', 'INVALID_AVATAR_ASSET');
      }

      if (user.avatarAssetId) {
        await tx.asset.updateMany({
          where: {
            id: user.avatarAssetId,
            status: AssetStatus.ATTACHED,
          },
          data: {
            status: AssetStatus.DELETING,
          },
        });
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          avatarAssetId: assetId,
        },
      });

      await tx.asset.update({
        where: { id: assetId },
        data: {
          status: AssetStatus.ATTACHED,
        },
      });

      return asset;
    });
  }

  async findCleanupCandidates(limit = 100) {
    return prisma.asset.findMany({
      where: {
        OR: [
          {
            status: AssetStatus.DELETING,
          },
          {
            status: AssetStatus.PENDING,
            expiresAt: {
              lt: new Date(),
            },
          },
        ],
      },
      orderBy: {
        createdAt: 'asc',
      },
      take: limit,
    });
  }

  async deleteRecord(id: string) {
    return prisma.asset.deleteMany({
      where: {
        id,
        OR: [
          { status: AssetStatus.DELETING },
          {
            status: AssetStatus.PENDING,
            expiresAt: { lt: new Date() },
          },
        ],
      },
    });
  }
}

export const assetRepository = new AssetRepository();
export { AssetOwnerType, AssetPurpose, AssetStatus };
