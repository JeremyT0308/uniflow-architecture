import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ProjectRiskDetectedV1 } from '@uniflow/contracts';

export type NotificationDraft = {
  eventId: string;
  projectId: string;
  notificationType: 'PROJECT_RISK';
  title: string;
  body: string;
  dueDate: string;
  incompleteTasks: number;
  totalTasks: number;
  generatedAt: string;
};

@Injectable()
export class LambdaInvokerService {
  private readonly logger = new Logger(LambdaInvokerService.name);

  constructor(private readonly config: ConfigService) {}

  async invoke(event: ProjectRiskDetectedV1): Promise<NotificationDraft> {
    const endpoint = this.config.get<string>('LAMBDA_INVOKE_URL')
      ?? 'http://127.0.0.1:9000/2015-03-31/functions/function/invocations';
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(8000),
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`Lambda runtime returned ${response.status}: ${text}`);
    const draft = JSON.parse(text) as NotificationDraft;
    if (draft.eventId !== event.eventId || draft.projectId !== event.projectId || !draft.title || !draft.body) {
      throw new Error('Lambda returned an invalid notification draft');
    }
    this.logger.log(`Serverless handler generated notification for event ${event.eventId}`);
    return draft;
  }
}
