import assert from 'node:assert/strict';
import test from 'node:test';
import { handler } from '../handler.js';

const event = {
  eventId: 'f4cf7687-5d1f-475d-99bd-f403d8a4c05b',
  eventType: 'ProjectRiskDetected',
  eventVersion: 1,
  occurredAt: '2026-12-30T12:00:00.000Z',
  projectId: 'project-1',
  projectName: 'UniFlow demo',
  dueDate: '2026-12-31',
  incompleteTasks: 2,
  totalTasks: 3,
};

test('Lambda handler returns a persistible project-risk notification', async () => {
  const notification = await handler(event);
  assert.equal(notification.eventId, event.eventId);
  assert.equal(notification.projectId, event.projectId);
  assert.equal(notification.notificationType, 'PROJECT_RISK');
  assert.match(notification.body, /2 de 3 tareas pendientes/);
  assert.ok(!Number.isNaN(Date.parse(notification.generatedAt)));
});

test('Lambda handler rejects unsupported event contracts', async () => {
  await assert.rejects(handler({ ...event, eventVersion: 2 }), /Invalid ProjectRiskDetected/);
});
