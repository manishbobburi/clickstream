import { Prisma, prisma } from '../client.js';
import { BaseRepository } from './base.repository.js';

export class ProjectRepository extends BaseRepository<any> {
  constructor() {
    super(prisma.project);
  }

  async findProjects(args?: Prisma.ProjectFindManyArgs) {
    return await prisma.project.findMany(args);
  }
}

export const projectRepository = new ProjectRepository();
