import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationEntity } from './notifications/entities/notification.entity';
import { NotificationsModule } from './notifications/notifications.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '../../.env' }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.get<string>('NOTIFICATION_DATABASE_URL')
          ?? 'postgres://uniflow_notifications:notifications_local_only@127.0.0.1:5432/uniflow',
        schema: 'notifications',
        entities: [NotificationEntity],
        synchronize: config.get<string>('TYPEORM_SYNCHRONIZE', 'true') === 'true',
        retryAttempts: 10,
        retryDelay: 1000,
      }),
    }),
    NotificationsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
