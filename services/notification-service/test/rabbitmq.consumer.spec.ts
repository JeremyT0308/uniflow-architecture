import assert from 'node:assert/strict';
import test from 'node:test';
import { RabbitMqConsumer, EVENT_DEAD_LETTER_EXCHANGE, PROJECT_RISK_RETRY_QUEUE } from '../src/notifications/rabbitmq.consumer';
import type { ConfigService } from '@nestjs/config';
import type { NotificationProcessorService } from '../src/notifications/notification-processor.service';
import type { ConfirmChannel, ConsumeMessage } from 'amqplib';

const event = {
  eventId: 'f4cf7687-5d1f-475d-99bd-f403d8a4c05b',
  eventType: 'ProjectRiskDetected' as const,
  eventVersion: 1 as const,
  occurredAt: '2026-12-30T12:00:00.000Z',
  projectId: '00000000-0000-4000-8000-000000000001',
  projectName: 'Proyecto de prueba',
  dueDate: '2026-12-31',
  incompleteTasks: 2,
  totalTasks: 3,
};

function harness(process: (value: typeof event) => Promise<unknown>) {
  const published: Array<{ exchange: string; routingKey: string; headers?: Record<string, unknown> }> = [];
  let acked = false;
  const config = { get: () => undefined } as unknown as ConfigService;
  const processor = { process } as unknown as NotificationProcessorService;
  const consumer = new RabbitMqConsumer(config, processor);
  const channel = {
    ack: () => { acked = true; },
    publish: (exchange: string, routingKey: string, _body: Buffer, options?: { headers?: Record<string, unknown> }) => {
      published.push({ exchange, routingKey, headers: options?.headers });
      return true;
    },
    waitForConfirms: async () => undefined,
  } as unknown as ConfirmChannel;
  const message = {
    content: Buffer.from(JSON.stringify(event)),
    properties: { headers: {}, messageId: event.eventId },
  } as ConsumeMessage;
  return { consumer, channel, message, published, wasAcked: () => acked };
}

test('consumer processes and acknowledges a valid event', async () => {
  let processed = 0;
  const context = harness(async () => { processed += 1; });
  await context.consumer.handleDelivery(context.message, context.channel);
  assert.equal(processed, 1);
  assert.equal(context.wasAcked(), true);
});

test('consumer sends an invalid event to the dead-letter queue', async () => {
  const context = harness(async () => undefined);
  const invalid = { ...context.message, content: Buffer.from('{"eventVersion":2}') } as ConsumeMessage;
  await context.consumer.handleDelivery(invalid, context.channel);
  assert.equal(context.published[0].exchange, EVENT_DEAD_LETTER_EXCHANGE);
  assert.equal(context.published[0].routingKey, 'project.risk.detected.v1.dlq');
  assert.equal(context.wasAcked(), true);
});

test('consumer schedules a retry when notification processing fails', async () => {
  const context = harness(async () => { throw new Error('transient Lambda failure'); });
  await context.consumer.handleDelivery(context.message, context.channel);
  assert.equal(context.published[0].routingKey, PROJECT_RISK_RETRY_QUEUE);
  assert.equal(context.published[0].headers?.['x-uniflow-retry-count'], 1);
  assert.equal(context.wasAcked(), true);
});
