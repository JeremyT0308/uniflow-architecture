export type Task = {
  id: string;
  projectId: string;
  title: string;
  completed: boolean;
  dueDate: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  dueDate: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  tasks: Task[];
};

export type Notification = {
  id: string;
  eventId: string;
  projectId: string;
  notificationType: string;
  title: string;
  body: string;
  dueDate: string;
  incompleteTasks: number;
  totalTasks: number;
  generatedAt: string;
  createdAt: string;
};

export type ProjectInput = { name: string; description?: string; dueDate?: string };
export type TaskInput = { title: string; dueDate?: string };

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const sessionId = localStorage.getItem('uniflow.session');
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (sessionId) headers.set('authorization', `Bearer ${sessionId}`);

  const response = await fetch(`${apiBase}${path}`, { ...init, headers });
  const payload = await response.json().catch(() => undefined) as { message?: string | string[] } | T | undefined;
  if (!response.ok) {
    const message = payload && typeof payload === 'object' && 'message' in payload
      ? (Array.isArray(payload.message) ? payload.message.join(', ') : payload.message)
      : `Request failed (${response.status})`;
    throw new Error(message || `Request failed (${response.status})`);
  }
  return payload as T;
}

export const api = {
  login(email: string, password: string): Promise<{ sessionId: string; user: { email: string } }> {
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  listProjects(): Promise<Project[]> {
    return request('/projects');
  },
  getProject(id: string): Promise<Project> {
    return request(`/projects/${id}`);
  },
  createProject(input: ProjectInput): Promise<Project> {
    return request('/projects', { method: 'POST', body: JSON.stringify(input) });
  },
  updateProject(id: string, input: Partial<ProjectInput> & { status?: string }): Promise<Project> {
    return request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(input) });
  },
  createTask(projectId: string, input: TaskInput): Promise<Task> {
    return request(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(input) });
  },
  updateTask(projectId: string, taskId: string, expectedVersion: number, completed: boolean): Promise<Task> {
    return request(`/projects/${projectId}/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ expectedVersion, completed }) });
  },
  listNotifications(): Promise<Notification[]> {
    return request('/notifications');
  },
};

export function projectProgress(project: Project): number {
  if (project.tasks.length === 0) return 0;
  return Math.round((project.tasks.filter((task) => task.completed).length / project.tasks.length) * 100);
}

export function formatDueDate(value: string | null): string {
  if (!value) return 'Sin fecha';
  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
}
