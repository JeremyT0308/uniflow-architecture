import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isProjectRiskDetectedV1 } from '@uniflow/contracts';
import { connect, type ChannelModel, type ConfirmChannel, type ConsumeMessage } from 'amqplib';
import { NotificationProcessorService } from './notification-processor.service';

export const EVENT_EXCHANGE = 'uniflow.events';
export const EVENT_DEAD_LETTER_EXCHANGE = 'uniflow.events.dlx';
export const PROJECT_RISK_ROUTING_KEY = 'project.risk.detected.v1';
export const PROJECT_RISK_QUEUE = 'project-risk-notifications';
export const PROJECT_RISK_RETRY_QUEUE = 'project-risk-notifications.retry';
export const PROJECT_RISK_DLQ = 'project-risk-notifications.dlq';
const MAX_RETRIES = 3;

@Injectable()
export class RabbitMqConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMqConsumer.name);
  private connection?: ChannelModel;
  private channel?: ConfirmChannel;
  private consumerTag?: string;

  constructor(
    private readonly config: ConfigService,
    private readonly processor: NotificationProcessorService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.connectAndConsume();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.channel && this.consumerTag) await this.channel.cancel(this.consumerTag).catch(() => undefined);
    await this.channel?.close().catch(() => undefined);
    await this.connection?.close().catch(() => undefined);
  }

  async handleDelivery(message: ConsumeMessage, channel: ConfirmChannel): Promise<void> {
    let payload: unknown;
    try {
      payload = JSON.parse(message.content.toString('utf8')) as unknown;
    } catch {
      await this.deadLetter(message, channel, 'invalid-json');
      return;
    }

    if (!isProjectRiskDetectedV1(payload)) {
      await this.deadLetter(message, channel, 'invalid-event-contract');
      return;
    }

    const retries = Number(message.properties.headers?.['x-uniflow-retry-count'] ?? 0);
    try {
      const correlationId = message.properties.correlationId ?? payload.eventId;
      await this.processor.process(payload, correlationId);
      channel.ack(message);
      this.logger.log(`Processed risk event ${payload.eventId} (correlation ${correlationId})`);
    } catch (error) {
      if (retries < MAX_RETRIES) {
        channel.publish('', PROJECT_RISK_RETRY_QUEUE, message.content, {
          persistent: true,
          contentType: 'application/json',
          messageId: message.properties.messageId,
          correlationId: message.properties.correlationId,
          headers: { ...message.properties.headers, 'x-uniflow-retry-count': retries + 1 },
        });
        await channel.waitForConfirms();
        channel.ack(message);
        this.logger.warn(`Scheduled retry ${retries + 1}/${MAX_RETRIES} for risk event`);
      } else {
        await this.deadLetter(message, channel, 'processing-retries-exhausted');
        this.logger.error('Risk event reached the retry limit', error instanceof Error ? error.stack : undefined);
      }
    }
  }

  private async deadLetter(message: ConsumeMessage, channel: ConfirmChannel, reason: string): Promise<void> {
    channel.publish(EVENT_DEAD_LETTER_EXCHANGE, `${PROJECT_RISK_ROUTING_KEY}.dlq`, message.content, {
      persistent: true,
      contentType: 'application/json',
      correlationId: message.properties.correlationId,
      headers: { ...message.properties.headers, 'x-uniflow-dead-letter-reason': reason },
    });
    await channel.waitForConfirms();
    channel.ack(message);
  }

  private async connectAndConsume(): Promise<void> {
    const url = this.config.get<string>('RABBITMQ_URL')
      ?? 'amqp://uniflow:uniflow_rabbit_local_only@127.0.0.1:5672';
    let lastError: unknown;
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      try {
        this.connection = await connect(url);
        this.channel = await this.connection.createConfirmChannel();
        await this.configureTopology(this.channel);
        await this.channel.prefetch(1);
        const result = await this.channel.consume(PROJECT_RISK_QUEUE, (message) => {
          if (message) void this.handleDelivery(message, this.channel!).catch((error: unknown) => {
            this.logger.error('Unexpected consumer failure', error instanceof Error ? error.stack : undefined);
          });
        }, { noAck: false });
        this.consumerTag = result.consumerTag;
        this.logger.log(`Consuming ${PROJECT_RISK_QUEUE}`);
        return;
      } catch (error) {
        lastError = error;
        this.logger.warn(`RabbitMQ consumer connection attempt ${attempt}/10 failed`);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Could not start RabbitMQ consumer');
  }

  private async configureTopology(channel: ConfirmChannel): Promise<void> {
    await channel.assertExchange(EVENT_EXCHANGE, 'topic', { durable: true });
    await channel.assertExchange(EVENT_DEAD_LETTER_EXCHANGE, 'direct', { durable: true });
    await channel.assertQueue(PROJECT_RISK_QUEUE, { durable: true });
    await channel.bindQueue(PROJECT_RISK_QUEUE, EVENT_EXCHANGE, PROJECT_RISK_ROUTING_KEY);
    await channel.assertQueue(PROJECT_RISK_RETRY_QUEUE, {
      durable: true,
      arguments: {
        'x-message-ttl': 5000,
        'x-dead-letter-exchange': EVENT_EXCHANGE,
        'x-dead-letter-routing-key': PROJECT_RISK_ROUTING_KEY,
      },
    });
    await channel.assertQueue(PROJECT_RISK_DLQ, { durable: true });
    await channel.bindQueue(PROJECT_RISK_DLQ, EVENT_DEAD_LETTER_EXCHANGE, `${PROJECT_RISK_ROUTING_KEY}.dlq`);
  }
}
