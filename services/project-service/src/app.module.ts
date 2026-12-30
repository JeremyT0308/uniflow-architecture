import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectEntity } from './projects/entities/project.entity';
import { TaskEntity } from './projects/entities/task.entity';
import { ProjectsModule } from './projects/projects.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '../../.env' }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.get<string>('PROJECT_DATABASE_URL')
          ?? 'postgres://uniflow_projects:projects_local_only@127.0.0.1:5432/uniflow',
        schema: 'projects',
        entities: [ProjectEntity, TaskEntity],
        synchronize: config.get<string>('TYPEORM_SYNCHRONIZE', 'true') === 'true',
        retryAttempts: 10,
        retryDelay: 1000,
      }),
    }),
    ProjectsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
