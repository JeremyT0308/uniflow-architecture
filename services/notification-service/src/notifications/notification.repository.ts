import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationEntity } from './entities/notification.entity';

@Injectable()
export class NotificationRepository {
  constructor(@InjectRepository(NotificationEntity) private readonly repository: Repository<NotificationEntity>) {}

  list(): Promise<NotificationEntity[]> {
    return this.repository.find({ order: { createdAt: 'DESC' }, take: 50 });
  }

  async saveOnce(notification: Partial<NotificationEntity>): Promise<NotificationEntity> {
    await this.repository.upsert(notification, ['eventId']);
    return this.repository.findOneByOrFail({ eventId: notification.eventId! });
  }
}
