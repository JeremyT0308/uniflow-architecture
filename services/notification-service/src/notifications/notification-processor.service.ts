import { Injectable } from '@nestjs/common';
import type { ProjectRiskDetectedV1 } from '@uniflow/contracts';
import { NotificationRepository } from './notification.repository';
import { LambdaInvokerService } from './lambda-invoker.service';

@Injectable()
export class NotificationProcessorService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly lambda: LambdaInvokerService,
  ) {}

  async process(event: ProjectRiskDetectedV1, correlationId = event.eventId) {
    const draft = await this.lambda.invoke(event, correlationId);
    return this.notifications.saveOnce({
      eventId: draft.eventId,
      projectId: draft.projectId,
      notificationType: draft.notificationType,
      title: draft.title,
      body: draft.body,
      dueDate: draft.dueDate,
      incompleteTasks: draft.incompleteTasks,
      totalTasks: draft.totalTasks,
      generatedAt: new Date(draft.generatedAt),
    });
  }
}
