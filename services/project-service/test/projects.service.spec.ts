import assert from 'node:assert/strict';
import test from 'node:test';
import { ProjectsService } from '../src/projects/projects.service';
import { ProjectEntity } from '../src/projects/entities/project.entity';
import { TaskEntity } from '../src/projects/entities/task.entity';
import type { ProjectRepository } from '../src/projects/project.repository';
import type { TaskRepository } from '../src/projects/task.repository';
import type { RiskDetectionService } from '../src/projects/risk-detection.service';
import type { RabbitMqPublisher } from '../src/projects/rabbitmq.publisher';

function setup() {
  const project: ProjectEntity = {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Demo',
    description: '',
    dueDate: null,
    status: 'IN_PROGRESS',
    createdAt: new Date(),
    updatedAt: new Date(),
    tasks: [],
  };
  const storedTasks: TaskEntity[] = [];
  const projectRepository = {
    create: (data: Partial<ProjectEntity>) => Object.assign(new ProjectEntity(), project, data),
    save: async (value: ProjectEntity) => value,
    findAll: async () => [project],
    findById: async () => project,
  } as unknown as ProjectRepository;
  const taskRepository = {
    create: (data: Partial<TaskEntity>) => Object.assign(new TaskEntity(), data, { id: '00000000-0000-4000-8000-000000000002' }),
    save: async (value: TaskEntity) => {
      const index = storedTasks.findIndex((item) => item.id === value.id);
      if (index < 0) storedTasks.push(value);
      else storedTasks[index] = value;
      return value;
    },
    findByIdAndProjectId: async (id: string, projectId: string) => storedTasks.find((item) => item.id === id && item.projectId === projectId) ?? null,
  } as unknown as TaskRepository;
  const publisher = { publishProjectRisk: async () => undefined } as unknown as RabbitMqPublisher;
  const riskDetection = { detect: () => undefined } as unknown as RiskDetectionService;
  const service = new ProjectsService(projectRepository, taskRepository, riskDetection, publisher);
  return { service, project, storedTasks };
}

test('creates a project with initial status and no tasks', async () => {
  const { service } = setup();
  const project = await service.createProject({ name: 'Arquitectura', description: 'Entrega de fase 2' });
  assert.equal(project.name, 'Arquitectura');
  assert.equal(project.status, 'IN_PROGRESS');
  assert.deepEqual(project.tasks, []);
});

test('creates a task and persists its completion change', async () => {
  const { service, storedTasks } = setup();
  const task = await service.createTask('00000000-0000-4000-8000-000000000001', { title: 'Probar el flujo' });
  assert.equal(task.completed, false);
  const completed = await service.updateTask('00000000-0000-4000-8000-000000000001', task.id, { completed: true });
  assert.equal(completed.completed, true);
  assert.equal(storedTasks[0].completed, true);
});
