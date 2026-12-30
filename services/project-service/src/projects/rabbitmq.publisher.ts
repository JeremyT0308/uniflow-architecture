import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { serializeProjectRiskDetectedV1, type ProjectRiskDetectedV1 } from '@uniflow/contracts';
import { currentRequestId } from '@uniflow/observability';
import { connect, type ConfirmChannel, type ChannelModel } from 'amqplib';

export const EVENT_EXCHANGE = 'uniflow.events';
export const PROJECT_RISK_ROUTING_KEY = 'project.risk.detected.v1';

@Injectable()
export class RabbitMqPublisher implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMqPublisher.name);
  private connection?: ChannelModel;
  private channel?: ConfirmChannel;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    await this.connectWithRetry();
  }

  async onModuleDestroy(): Promise<void> {
    await this.channel?.close().catch(() => undefined);
    await this.connection?.close().catch(() => undefined);
  }

  async publishProjectRisk(event: ProjectRiskDetectedV1): Promise<void> {
    if (!this.channel) await this.connectWithRetry();
    const body = Buffer.from(serializeProjectRiskDetectedV1(event));
    this.channel!.publish(EVENT_EXCHANGE, PROJECT_RISK_ROUTING_KEY, body, {
      persistent: true,
      contentType: 'application/json',
      type: event.eventType,
      messageId: event.eventId,
      correlationId: currentRequestId() ?? event.eventId,
      headers: { 'event-version': event.eventVersion },
    });
    await this.channel!.waitForConfirms();
    this.logger.log(`Published ${event.eventType} event ${event.eventId}`);
  }

  private async connectWithRetry(): Promise<void> {
    const url = this.config.get<string>('RABBITMQ_URL')
      ?? 'amqp://uniflow:uniflow_rabbit_local_only@127.0.0.1:5672';
    let lastError: unknown;
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      try {
        this.connection = await connect(url);
        this.channel = await this.connection.createConfirmChannel();
        await this.channel.assertExchange(EVENT_EXCHANGE, 'topic', { durable: true });
        return;
      } catch (error) {
        lastError = error;
        this.logger.warn(`RabbitMQ connection attempt ${attempt}/10 failed`);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Could not connect to RabbitMQ');
  }
}
