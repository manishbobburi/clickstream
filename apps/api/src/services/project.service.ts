import { projectRepository } from '@click-stream/db';

async function getProjectsByUserId(userId: string) {
  const projects = await projectRepository.findProjects({
    where: {
      userId,
    },
    omit: {
      userId: true,
      logoAssetId: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      logoAsset: {
        select: {
          objectKey: true,
        },
      },
    },
  });

  return projects;
}

async function createProject(payload: {
  name: string;
  description: string | null;
  websiteUrl: string | null;
  userId: string;
}) {
  const project = await projectRepository.create(payload);

  return project;
}

export { getProjectsByUserId, createProject };
