import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectEntity } from './entities/project.entity';

@Injectable()
export class ProjectRepository {
  constructor(@InjectRepository(ProjectEntity) private readonly repository: Repository<ProjectEntity>) {}

  create(data: Partial<ProjectEntity>): ProjectEntity {
    return this.repository.create(data);
  }

  save(project: ProjectEntity): Promise<ProjectEntity> {
    return this.repository.save(project);
  }

  findAll(): Promise<ProjectEntity[]> {
    return this.repository.find({ relations: { tasks: true }, order: { createdAt: 'DESC' } });
  }

  findById(id: string): Promise<ProjectEntity | null> {
    return this.repository.findOne({ where: { id }, relations: { tasks: true } });
  }
}
