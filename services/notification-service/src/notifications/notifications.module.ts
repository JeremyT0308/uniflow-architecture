import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationEntity } from './entities/notification.entity';
import { NotificationRepository } from './notification.repository';
import { NotificationProcessorService } from './notification-processor.service';
import { LambdaInvokerService } from './lambda-invoker.service';
import { RabbitMqConsumer } from './rabbitmq.consumer';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationEntity])],
  controllers: [NotificationsController],
  providers: [NotificationRepository, NotificationProcessorService, LambdaInvokerService, RabbitMqConsumer],
})
export class NotificationsModule {}
