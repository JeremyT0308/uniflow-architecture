import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';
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
  private readonly awsLambda: LambdaClient;

  constructor(private readonly config: ConfigService) {
    this.awsLambda = new LambdaClient({ region: this.config.get<string>('AWS_REGION') });
  }

  async invoke(event: ProjectRiskDetectedV1, correlationId = event.eventId): Promise<NotificationDraft> {
    const localEndpoint = this.config.get<string>('LAMBDA_INVOKE_URL');
    let text: string;
    if (localEndpoint) {
      const response = await fetch(localEndpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(8000),
      });
      text = await response.text();
      if (!response.ok) throw new Error(`Lambda runtime returned ${response.status}`);
    } else {
      const functionName = this.config.get<string>('LAMBDA_FUNCTION_NAME');
      if (!functionName) throw new Error('Set LAMBDA_INVOKE_URL for local RIE or LAMBDA_FUNCTION_NAME for AWS.');
      const result = await this.awsLambda.send(new InvokeCommand({
        FunctionName: functionName,
        InvocationType: 'RequestResponse',
        Payload: Buffer.from(JSON.stringify(event)),
      }));
      if (result.FunctionError) throw new Error(`AWS Lambda returned function error ${result.FunctionError}`);
      text = Buffer.from(result.Payload ?? []).toString('utf8');
    }

    const draft = JSON.parse(text) as NotificationDraft;
    if (draft.eventId !== event.eventId || draft.projectId !== event.projectId || !draft.title || !draft.body) {
      throw new Error('Lambda returned an invalid notification draft');
    }
    this.logger.log(`Serverless handler generated notification for event ${event.eventId} (correlation ${correlationId})`);
    return draft;
  }
}
