import { CalendarDays, Check, Circle, ListFilter } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDueDate, type Project, type Task } from '../api/client';
import { PageHeading } from '../components/PageHeading';

type Filter = 'Todas' | 'Pendientes' | 'Completadas';
type TaskWithProject = Task & { projectName: string };

export function TasksPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState<Filter>('Todas');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listProjects()
      .then(setProjects)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las tareas.'))
      .finally(() => setLoading(false));
  }, []);

  const tasks = useMemo<TaskWithProject[]>(() => projects.flatMap((project) => project.tasks.map((task) => ({ ...task, projectName: project.name }))), [projects]);
  const visibleTasks = tasks.filter((task) => filter === 'Todas' || (filter === 'Pendientes' ? !task.completed : task.completed));

  async function toggleTask(task: TaskWithProject) {
    try {
      const updated = await api.updateTask(task.projectId, task.id, task.version, !task.completed);
      setProjects((current) => current.map((project) => project.id === task.projectId
        ? { ...project, tasks: project.tasks.map((item) => item.id === updated.id ? updated : item) }
        : project));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar la tarea.');
      api.listProjects().then(setProjects).catch(() => undefined);
    }
  }

  return (
    <>
      <PageHeading eyebrow="PEQUEÑOS PASOS, GRAN AVANCE" title="Mis tareas" description="Saca las ideas de tu cabeza y dales un lugar para avanzar." action={<span className="task-summary-chip"><Check size={15} /> {tasks.filter((task) => task.completed).length} de {tasks.length} listas</span>} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="tasks-panel">
        <div className="task-panel-top"><div className="filter-tabs">{(['Todas', 'Pendientes', 'Completadas'] as Filter[]).map((option) => <button key={option} className={`filter-tab${filter === option ? ' selected' : ''}`} onClick={() => setFilter(option)}>{option}{option === 'Pendientes' && <span>{tasks.filter((task) => !task.completed).length}</span>}</button>)}</div><span className="muted-icon" aria-label="Filtro local"><ListFilter size={18} /></span></div>
        <div className="task-table-heading"><span>TAREA</span><span>PROYECTO</span><span>FECHA LÍMITE</span><span>ESTADO</span></div>
        <div className="task-table">{visibleTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={() => toggleTask(task)} />)}</div>
        {!loading && visibleTasks.length === 0 && <div className="empty-state compact-empty"><h3>{tasks.length ? 'No hay tareas en esta lista' : 'Todavía no hay tareas'}</h3><p>{tasks.length ? 'Cambia el filtro para ver otras tareas.' : 'Abre un proyecto para agregar la primera.'}</p>{!tasks.length && <Link to="/projects" className="subtle-link">Ver proyectos</Link>}</div>}
        {loading && <div className="empty-state compact-empty"><h3>Cargando tareas…</h3></div>}
        <div className="task-table-footer"><span>Mostrando {visibleTasks.length} tareas</span><span className="mock-data-label">Sin datos de demostración</span></div>
      </section>
    </>
  );
}

function TaskRow({ task, onToggle }: { task: TaskWithProject; onToggle: () => void }) {
  return (
    <div className={`task-table-row${task.completed ? ' completed-row' : ''}`}>
      <button className={`task-toggle${task.completed ? ' checked' : ''}`} onClick={onToggle} aria-label={task.completed ? `Marcar ${task.title} pendiente` : `Completar ${task.title}`}>{task.completed ? <Check size={13} /> : <Circle size={17} />}</button>
      <div className="table-task-name"><strong>{task.title}</strong><small>Guardada en PostgreSQL</small></div>
      <span className="table-project"><span className="project-mini-mark">{task.projectName.slice(0, 1).toUpperCase()}</span>{task.projectName}</span>
      <span className="table-due"><CalendarDays size={14} />{formatDueDate(task.dueDate)}</span>
      <span className={`priority-pill ${task.completed ? 'priority-pill-baja' : 'priority-pill-media'}`}><i />{task.completed ? 'Completada' : 'Pendiente'}</span>
    </div>
  );
}
