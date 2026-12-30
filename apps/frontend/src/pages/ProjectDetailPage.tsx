import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Circle, MoreHorizontal, Plus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, formatDueDate, projectProgress, type Notification, type Project } from '../api/client';

export function ProjectDetailPage() {
  const { projectId = '' } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getProject(projectId), api.listNotifications()])
      .then(([projectData, notificationData]) => {
        setProject(projectData);
        setNotifications(notificationData.filter((notification) => notification.projectId === projectId));
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'No se pudo cargar el proyecto.'))
      .finally(() => setLoading(false));
  }, [projectId]);

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!project) return;
    setAdding(true);
    setError('');
    try {
      const task = await api.createTask(project.id, { title: title.trim(), dueDate: dueDate || undefined });
      setProject({ ...project, tasks: [...project.tasks, task] });
      setTitle('');
      setDueDate('');
      window.setTimeout(() => {
        api.listNotifications().then((items) => setNotifications(items.filter((item) => item.projectId === project.id))).catch(() => undefined);
      }, 1200);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo crear la tarea.');
    } finally {
      setAdding(false);
    }
  }

  async function toggleTask(taskId: string, completed: boolean) {
    if (!project) return;
    try {
      const currentTask = project.tasks.find((task) => task.id === taskId);
      if (!currentTask) return;
      const updated = await api.updateTask(project.id, taskId, currentTask.version, !completed);
      setProject({ ...project, tasks: project.tasks.map((task) => task.id === taskId ? updated : task) });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar la tarea.');
      api.getProject(project.id).then(setProject).catch(() => undefined);
    }
  }

  if (loading) return <div className="empty-state"><h3>Cargando proyecto…</h3></div>;
  if (!project) return <div className="empty-state"><h3>No se encontró el proyecto</h3><p>{error}</p><Link className="subtle-link" to="/projects">Volver a proyectos</Link></div>;

  const progress = projectProgress(project);
  const latestRisk = notifications[0];
  const color = project.status === 'COMPLETED' ? 'blue' : 'violet';

  return (
    <>
      <Link to="/projects" className="back-link"><ArrowLeft size={15} /> Todos los proyectos</Link>
      <div className="detail-hero">
        <div className="detail-title-row"><span className={`project-symbol large ${color}`}>{project.name.slice(0, 1).toUpperCase()}</span><div><span className="course-tag">{project.status === 'COMPLETED' ? 'Completado' : 'Proyecto académico'}</span><h1>{project.name}</h1></div><button className="icon-button detail-more" aria-label="Más opciones"><MoreHorizontal size={20} /></button></div>
        <p className="detail-description">{project.description || 'Este proyecto todavía no tiene descripción.'}</p>
        <div className="detail-meta"><span><CalendarDays size={15} /> Entrega {formatDueDate(project.dueDate)}</span><span>{project.tasks.length} tareas</span><span className="detail-status"><span /> {project.status === 'COMPLETED' ? 'Completado' : 'En progreso'}</span></div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {latestRisk && <div className="risk-notification-strip"><span className="risk-notification-mark">!</span><span><strong>{latestRisk.title}</strong><small>{latestRisk.body}</small></span></div>}
      <div className="detail-layout">
        <section className="detail-panel">
          <div className="section-heading"><div><span className="eyebrow">PLAN DE TRABAJO</span><h2>Tareas del proyecto</h2></div><span className="today-date">{project.tasks.length} TAREAS</span></div>
          <div className="milestone-list">{project.tasks.map((task) => <div className={`milestone-row${task.completed ? ' milestone-done' : ''}`} key={task.id}><button className={`milestone-check button-check${task.completed ? ' done' : ''}`} onClick={() => toggleTask(task.id, task.completed)} aria-label={task.completed ? `Reabrir ${task.title}` : `Completar ${task.title}`}>{task.completed ? <Check size={15} /> : <Circle size={16} />}</button><div className="milestone-copy"><strong>{task.title}</strong><small>{task.completed ? 'Completada' : 'Pendiente'}{task.dueDate ? ` · vence ${formatDueDate(task.dueDate)}` : ''}</small></div></div>)}</div>
          {!project.tasks.length && <div className="empty-state compact-empty"><h3>Aún no hay tareas</h3><p>Agrega la primera para convertir el plan en pasos concretos.</p></div>}
          <form className="add-task-form" onSubmit={addTask}><input aria-label="Nombre de la tarea" value={title} onChange={(event) => setTitle(event.target.value)} minLength={2} maxLength={180} placeholder="Añadir una tarea..." required /><input aria-label="Fecha de entrega de la tarea" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /><button className="primary-button" disabled={adding}><Plus size={15} /> {adding ? 'Guardando…' : 'Añadir'}</button></form>
        </section>
        <aside className="detail-side-panel"><span className="eyebrow">AVANCE GENERAL</span><div className="detail-progress-number">{progress}<small>%</small></div><div className="progress-track"><span className={`progress-fill ${color}`} style={{ width: `${progress}%` }} /></div><p>{project.tasks.filter((task) => task.completed).length} de {project.tasks.length} tareas completadas.</p><div className="detail-side-divider" /><span className="eyebrow">DATOS DEL PROYECTO</span><div className="project-facts"><span>Estado<strong>{project.status}</strong></span><span>Creado<strong>{formatDueDate(project.createdAt)}</strong></span><span>Entrega<strong>{formatDueDate(project.dueDate)}</strong></span></div><Link to="/projects" className="copy-link-button"><ArrowUpRight size={15} /> Volver a proyectos</Link></aside>
      </div>
      <div className="detail-note"><span className="note-star">✳</span><div><strong>El avance se guarda en PostgreSQL.</strong><small>Si vence dentro de tres días y la mitad o más de las tareas sigue pendiente, se emite una alerta.</small></div></div>
    </>
  );
}
