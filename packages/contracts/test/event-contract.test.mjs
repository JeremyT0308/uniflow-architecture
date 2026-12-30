import assert from 'node:assert/strict';
import test from 'node:test';
import { isProjectRiskDetectedV1, serializeProjectRiskDetectedV1 } from '../index.js';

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

test('validates and serializes a versioned risk event as JSON', () => {
  const payload = serializeProjectRiskDetectedV1(event);
  assert.equal(isProjectRiskDetectedV1(JSON.parse(payload)), true);
  assert.equal(JSON.parse(payload).eventVersion, 1);
});

test('rejects an event with an unsupported version', () => {
  assert.equal(isProjectRiskDetectedV1({ ...event, eventVersion: 2 }), false);
  assert.throws(() => serializeProjectRiskDetectedV1({ ...event, eventVersion: 2 }));
});
