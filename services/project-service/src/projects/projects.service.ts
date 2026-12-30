import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ProjectEntity } from './entities/project.entity';
import { ProjectRepository } from './project.repository';
import { TaskRepository } from './task.repository';
import { RabbitMqPublisher } from './rabbitmq.publisher';
import { RiskDetectionService } from './risk-detection.service';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly tasks: TaskRepository,
    private readonly riskDetection: RiskDetectionService,
    private readonly publisher: RabbitMqPublisher,
  ) {}

  async createProject(dto: CreateProjectDto): Promise<ProjectEntity> {
    const project = this.projects.create({
      name: dto.name,
      description: dto.description ?? '',
      dueDate: dto.dueDate ?? null,
      status: 'IN_PROGRESS',
    });
    const saved = await this.projects.save(project);
    return { ...saved, tasks: [] };
  }

  listProjects(): Promise<ProjectEntity[]> {
    return this.projects.findAll();
  }

  async getProject(id: string): Promise<ProjectEntity> {
    const project = await this.projects.findById(id);
    if (!project) throw new NotFoundException(`Project ${id} was not found`);
    return project;
  }

  async updateProject(id: string, dto: UpdateProjectDto): Promise<ProjectEntity> {
    const project = await this.getProject(id);
    Object.assign(project, dto);
    await this.projects.save(project);
    await this.publishRiskIfDetected(project);
    return project;
  }

  async createTask(projectId: string, dto: CreateTaskDto) {
    const project = await this.getProject(projectId);
    const task = this.tasks.create({
      projectId,
      title: dto.title,
      dueDate: dto.dueDate ?? null,
      completed: false,
    });
    const saved = await this.tasks.save(task);
    project.tasks = [...(project.tasks ?? []), saved];
    await this.publishRiskIfDetected(project);
    return saved;
  }

  async updateTask(projectId: string, taskId: string, dto: UpdateTaskDto) {
    const project = await this.getProject(projectId);
    const task = await this.tasks.findByIdAndProjectId(taskId, projectId);
    if (!task) throw new NotFoundException(`Task ${taskId} was not found in project ${projectId}`);
    Object.assign(task, dto);
    const saved = await this.tasks.save(task);
    project.tasks = (project.tasks ?? []).map((item) => item.id === saved.id ? saved : item);
    await this.publishRiskIfDetected(project);
    return saved;
  }

  private async publishRiskIfDetected(project: ProjectEntity): Promise<void> {
    const event = this.riskDetection.detect(project);
    if (event) await this.publisher.publishProjectRisk(event);
  }
}
