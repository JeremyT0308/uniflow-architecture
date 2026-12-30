import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskEntity } from './entities/task.entity';

@Injectable()
export class TaskRepository {
  constructor(@InjectRepository(TaskEntity) private readonly repository: Repository<TaskEntity>) {}

  create(data: Partial<TaskEntity>): TaskEntity {
    return this.repository.create(data);
  }

  save(task: TaskEntity): Promise<TaskEntity> {
    return this.repository.save(task);
  }

  findByIdAndProjectId(id: string, projectId: string): Promise<TaskEntity | null> {
    return this.repository.findOne({ where: { id, projectId } });
  }

  async updateIfVersion(
    id: string,
    projectId: string,
    expectedVersion: number,
    changes: Pick<TaskEntity, 'completed' | 'dueDate'>,
  ): Promise<TaskEntity | null> {
    const result = await this.repository.createQueryBuilder()
      .update(TaskEntity)
      .set({
        ...changes,
        version: () => '"version" + 1',
      })
      .where('id = :id AND project_id = :projectId AND version = :expectedVersion', { id, projectId, expectedVersion })
      .execute();

    if (result.affected !== 1) return null;
    return this.findByIdAndProjectId(id, projectId);
  }
}
