export type ProjectRiskDetectedV1 = {
  eventId: string;
  eventType: 'ProjectRiskDetected';
  eventVersion: 1;
  occurredAt: string;
  projectId: string;
  projectName: string;
  dueDate: string;
  incompleteTasks: number;
  totalTasks: number;
};

export declare const PROJECT_RISK_EVENT_TYPE: 'ProjectRiskDetected';
export declare const PROJECT_RISK_EVENT_VERSION: 1;
export declare function isProjectRiskDetectedV1(value: unknown): value is ProjectRiskDetectedV1;
export declare function serializeProjectRiskDetectedV1(value: ProjectRiskDetectedV1): string;
