import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Circle, Clock3, Plus, Sparkles, Target } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDueDate, projectProgress, type Notification, type Project } from '../api/client';
import { PageHeading } from '../components/PageHeading';
import { ProjectCard } from '../components/ProjectCard';

export function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.listProjects(), api.listNotifications()])
      .then(([projectData, notificationData]) => {
        setProjects(projectData);
        setNotifications(notificationData);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'No se pudo cargar el resumen.'))
      .finally(() => setLoading(false));
  }, []);

  const tasks = useMemo(() => projects.flatMap((project) => project.tasks.map((task) => ({ ...task, projectName: project.name }))), [projects]);
  const openTasks = tasks.filter((task) => !task.completed);
  const completedCount = tasks.filter((task) => task.completed).length;
  const upcoming = projects
    .filter((project) => project.dueDate && project.dueDate.slice(0, 10) >= new Date().toISOString().slice(0, 10))
    .sort((left, right) => (left.dueDate ?? '').localeCompare(right.dueDate ?? ''));
  const riskNotification = notifications.find((notification) => notification.notificationType === 'PROJECT_RISK');

  return (
    <>
      <div className="welcome-banner">
        <div><span className="welcome-kicker"><Sparkles size={14} /> TU SEMESTRE, EN SINTONÍA</span><h1>Buen día <span>✳</span></h1><p>Un paso a la vez. Revisa tus proyectos y sigue con buen ritmo.</p></div>
        <div className="banner-note"><span className="banner-note-icon"><Target size={17} /></span><div><strong>Tu foco de hoy</strong><small>{openTasks.length ? `${openTasks.length} tareas pendientes` : 'Crea tu primer proyecto'}</small></div><ArrowUpRight size={17} /></div>
        <span className="banner-decoration decoration-a" /><span className="banner-decoration decoration-b" />
      </div>

      <PageHeading eyebrow="TU RESUMEN" title="Todo va tomando forma" description="Este resumen se actualiza desde tus proyectos y tareas." action={<Link to="/projects" className="primary-button"><Plus size={17} /> Nuevo proyecto</Link>} />
      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="stats-grid" aria-label="Resumen del semestre">
        <article className="stat-card"><div className="stat-top"><span className="stat-icon stat-violet"><BookIcon /></span><span className="stat-trend">Desde la API</span></div><strong className="stat-value">{String(projects.length).padStart(2, '0')}</strong><span className="stat-label">Proyectos activos</span><div className="stat-foot">{projects.filter((project) => project.status !== 'COMPLETED').length} en progreso</div></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon stat-blue"><CheckCircle2 size={18} /></span><span className="stat-trend">Tareas</span></div><strong className="stat-value">{String(completedCount).padStart(2, '0')}<span className="stat-of"> / {tasks.length}</span></strong><span className="stat-label">Tareas completadas</span><div className="tiny-progress"><span style={{ width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%` }} /></div></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon stat-orange"><CalendarDays size={18} /></span><span className="stat-trend trend-neutral">Próximas</span></div><strong className="stat-value">{String(upcoming.length).padStart(2, '0')}</strong><span className="stat-label">Entregas con fecha</span><div className="stat-foot">Siguiente: {upcoming[0] ? formatDueDate(upcoming[0].dueDate) : 'sin fecha'}</div></article>
      </section>

      <div className="dashboard-grid">
        <section className="section-block projects-section">
          <div className="section-heading"><div><span className="eyebrow">EN MARCHA</span><h2>Tus proyectos</h2></div><Link className="subtle-link" to="/projects">Ver todos <ArrowRight size={15} /></Link></div>
          {loading ? <div className="empty-state"><h3>Cargando proyectos…</h3></div> : projects.length ? <div className="project-grid">{projects.slice(0, 2).map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <div className="empty-state"><h3>Aún no tienes proyectos</h3><p>Crea el primero para empezar a organizar tareas.</p></div>}
        </section>
        <section className="section-block today-card">
          <div className="section-heading"><div><span className="eyebrow">PENDIENTES</span><h2>Un poco cada día</h2></div><span className="today-date">{openTasks.length} TAREAS</span></div>
          <div className="task-list compact-list">{openTasks.slice(0, 3).map((task) => <div className="task-row" key={task.id}><Circle size={18} className="task-circle" /><div className="task-main"><strong>{task.title}</strong><small>{task.projectName}</small></div><span className="priority-dot priority-media" title="Pendiente" /></div>)}</div>
          {!openTasks.length && <div className="empty-state compact-empty"><h3>No hay tareas pendientes</h3><p>Agrega tareas desde el detalle de un proyecto.</p></div>}
          <Link to="/tasks" className="all-tasks-link">Ir a mis tareas <ArrowRight size={15} /></Link>
        </section>
      </div>

      {riskNotification && <Link to={`/projects/${riskNotification.projectId}`} className="risk-notification-strip"><span className="risk-notification-mark">!</span><span><strong>{riskNotification.title}</strong><small>{riskNotification.body}</small></span><ArrowUpRight size={16} /></Link>}
      {upcoming[0] && <section className="next-step-strip"><span className="next-step-icon"><Clock3 size={17} /></span><div><strong>Tu próxima entrega tiene fecha</strong><small>{upcoming[0].name} · {formatDueDate(upcoming[0].dueDate)} · avance {projectProgress(upcoming[0])}%</small></div><Link to={`/projects/${upcoming[0].id}`} aria-label="Ver proyecto" className="round-link"><ArrowUpRight size={17} /></Link></section>}
    </>
  );
}

function BookIcon() { return <span className="book-icon"><BookOpenIcon /></span>; }
function BookOpenIcon() { return <span className="book-shape"><span /></span>; }
