async function handler(event) {
  if (!event || event.eventType !== 'ProjectRiskDetected' || event.eventVersion !== 1
      || typeof event.eventId !== 'string' || typeof event.projectId !== 'string'
      || typeof event.projectName !== 'string' || typeof event.dueDate !== 'string'
      || !Number.isInteger(event.incompleteTasks) || !Number.isInteger(event.totalTasks)) {
    throw new TypeError('Invalid ProjectRiskDetected v1 input');
  }

  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    event: 'notification_draft_generated',
    eventId: event.eventId,
    projectId: event.projectId,
  }));

  return {
    eventId: event.eventId,
    projectId: event.projectId,
    notificationType: 'PROJECT_RISK',
    title: `Proyecto en riesgo: ${event.projectName}`,
    body: `Vence el ${event.dueDate} y tiene ${event.incompleteTasks} de ${event.totalTasks} tareas pendientes.`,
    dueDate: event.dueDate,
    incompleteTasks: event.incompleteTasks,
    totalTasks: event.totalTasks,
    generatedAt: new Date().toISOString(),
  };
}

module.exports = { handler };
