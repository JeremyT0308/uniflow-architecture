import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import type { ProjectRiskDetectedV1 } from '@uniflow/contracts';
import { ProjectEntity } from './entities/project.entity';

@Injectable()
export class RiskDetectionService {
  private readonly dueWindowDays: number;

  constructor(config: ConfigService) {
    this.dueWindowDays = Number(config.get('RISK_DUE_WINDOW_DAYS', 3));
  }

  detect(project: ProjectEntity, now = new Date()): ProjectRiskDetectedV1 | undefined {
    if (!project.dueDate || !project.tasks?.length) return undefined;
    const due = new Date(`${project.dueDate.slice(0, 10)}T00:00:00.000Z`);
    const today = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
    const daysUntilDue = Math.floor((due.getTime() - today.getTime()) / 86_400_000);
    if (daysUntilDue < 0 || daysUntilDue > this.dueWindowDays) return undefined;

    const incompleteTasks = project.tasks.filter((task) => !task.completed).length;
    const totalTasks = project.tasks.length;
    if (incompleteTasks === 0 || incompleteTasks / totalTasks < 0.5) return undefined;

    return {
      eventId: randomUUID(),
      eventType: 'ProjectRiskDetected',
      eventVersion: 1,
      occurredAt: now.toISOString(),
      projectId: project.id,
      projectName: project.name,
      dueDate: project.dueDate.slice(0, 10),
      incompleteTasks,
      totalTasks,
    };
  }
}
