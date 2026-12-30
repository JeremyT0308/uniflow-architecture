import { Controller, Get } from '@nestjs/common';
import { NotificationRepository } from './notification.repository';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationRepository) {}

  @Get()
  listNotifications() {
    return this.notifications.list();
  }
}
