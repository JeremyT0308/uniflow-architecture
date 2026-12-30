import assert from 'node:assert/strict';
import test from 'node:test';
import { RiskDetectionService } from '../src/projects/risk-detection.service';
import { ProjectEntity } from '../src/projects/entities/project.entity';
import { TaskEntity } from '../src/projects/entities/task.entity';
import type { ConfigService } from '@nestjs/config';

const config = { get: (_key: string, fallback: number) => fallback } as unknown as ConfigService;

function project(dueDate: string, tasks: Array<Partial<TaskEntity>>) {
  return Object.assign(new ProjectEntity(), {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Proyecto de prueba',
    dueDate,
    tasks: tasks.map((task) => Object.assign(new TaskEntity(), task)),
  });
}

test('detects risk within three days when at least half the tasks are incomplete', () => {
  const detector = new RiskDetectionService(config);
  const result = detector.detect(project('2026-12-31', [{ completed: false }, { completed: false }, { completed: true }]), new Date('2026-12-30T12:00:00.000Z'));
  assert.equal(result?.eventType, 'ProjectRiskDetected');
  assert.equal(result?.incompleteTasks, 2);
  assert.equal(result?.totalTasks, 3);
});

test('does not detect risk outside the window or when most tasks are complete', () => {
  const detector = new RiskDetectionService(config);
  const now = new Date('2026-12-30T12:00:00.000Z');
  assert.equal(detector.detect(project('2027-01-04', [{ completed: false }]), now), undefined);
  assert.equal(detector.detect(project('2026-12-31', [{ completed: false }, { completed: true }, { completed: true }]), now), undefined);
});
