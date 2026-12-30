import { CalendarDays, Check, Circle, ListFilter } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import { initialTasks } from '../data';
import type { Task } from '../data';

type Filter = 'Todas' | 'Pendientes' | 'Completadas';

export function TasksPage() {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState<Filter>('Todas');
  const visibleTasks = useMemo(() => tasks.filter((task) => filter === 'Todas' || (filter === 'Pendientes' ? !task.done : task.done)), [filter, tasks]);

  function toggleTask(id: number) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  return (
    <>
      <PageHeading eyebrow="PEQUEÑOS PASOS, GRAN AVANCE" title="Mis tareas" description="Saca las ideas de tu cabeza y dales un lugar para avanzar." action={<span className="task-summary-chip"><Check size={15} /> {tasks.filter((task) => task.done).length} de {tasks.length} listas</span>} />
      <section className="tasks-panel">
        <div className="task-panel-top"><div className="filter-tabs">{(['Todas', 'Pendientes', 'Completadas'] as Filter[]).map((option) => <button key={option} className={`filter-tab${filter === option ? ' selected' : ''}`} onClick={() => setFilter(option)}>{option}{option === 'Pendientes' && <span>{tasks.filter((task) => !task.done).length}</span>}</button>)}</div><button className="icon-button filter-button" aria-label="Filtrar tareas"><ListFilter size={18} /></button></div>
        <div className="task-table-heading"><span>TAREA</span><span>PROYECTO</span><span>FECHA LÍMITE</span><span>PRIORIDAD</span></div>
        <div className="task-table">{visibleTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={() => toggleTask(task.id)} />)}</div>
        {visibleTasks.length === 0 && <div className="empty-state compact-empty"><h3>No hay tareas en esta lista</h3><p>Cambia el filtro para ver otras tareas.</p></div>}
        <div className="task-table-footer"><span>Mostrando {visibleTasks.length} tareas</span><span className="mock-data-label">Datos de demostración</span></div>
      </section>
    </>
  );
}

function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <div className={`task-table-row${task.done ? ' completed-row' : ''}`}>
      <button className={`task-toggle${task.done ? ' checked' : ''}`} onClick={onToggle} aria-label={task.done ? `Marcar ${task.title} pendiente` : `Completar ${task.title}`}>{task.done ? <Check size={13} /> : <Circle size={17} />}</button>
      <div className="table-task-name"><strong>{task.title}</strong><small>Asignada a ti</small></div>
      <span className="table-project"><span className="project-mini-mark">{task.project.slice(0, 1)}</span>{task.project}</span>
      <span className={`table-due${task.due === 'Hoy' ? ' due-today' : ''}`}><CalendarDays size={14} />{task.due}</span>
      <span className={`priority-pill priority-pill-${task.priority.toLowerCase()}`}><i />{task.priority}</span>
    </div>
  );
}
