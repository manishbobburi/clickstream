import { projectRepository } from '@click-stream/db';

async function getProjectsByUserId(userId: string) {
  const projects = await projectRepository.findProjects({
    where: {
      userId,
    },
    omit: {
      userId: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return projects;
}

export { getProjectsByUserId };
