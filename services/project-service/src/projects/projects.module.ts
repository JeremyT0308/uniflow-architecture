import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectEntity } from './entities/project.entity';
import { TaskEntity } from './entities/task.entity';
import { ProjectRepository } from './project.repository';
import { TaskRepository } from './task.repository';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { RabbitMqPublisher } from './rabbitmq.publisher';
import { RiskDetectionService } from './risk-detection.service';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectEntity, TaskEntity])],
  controllers: [ProjectsController],
  providers: [ProjectRepository, TaskRepository, ProjectsService, RabbitMqPublisher, RiskDetectionService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
