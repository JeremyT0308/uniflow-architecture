const PROJECT_RISK_EVENT_TYPE = 'ProjectRiskDetected';
const PROJECT_RISK_EVENT_VERSION = 1;

function isProjectRiskDetectedV1(value) {
  if (!value || typeof value !== 'object') return false;
  return value.eventType === PROJECT_RISK_EVENT_TYPE
    && value.eventVersion === PROJECT_RISK_EVENT_VERSION
    && typeof value.eventId === 'string'
    && typeof value.projectId === 'string'
    && typeof value.projectName === 'string'
    && typeof value.dueDate === 'string'
    && !Number.isNaN(Date.parse(value.dueDate))
    && typeof value.occurredAt === 'string'
    && !Number.isNaN(Date.parse(value.occurredAt))
    && Number.isInteger(value.incompleteTasks)
    && value.incompleteTasks >= 0
    && Number.isInteger(value.totalTasks)
    && value.totalTasks >= value.incompleteTasks;
}

function serializeProjectRiskDetectedV1(value) {
  if (!isProjectRiskDetectedV1(value)) {
    throw new TypeError('Invalid ProjectRiskDetected v1 event');
  }
  return JSON.stringify(value);
}

module.exports = {
  PROJECT_RISK_EVENT_TYPE,
  PROJECT_RISK_EVENT_VERSION,
  isProjectRiskDetectedV1,
  serializeProjectRiskDetectedV1,
};
