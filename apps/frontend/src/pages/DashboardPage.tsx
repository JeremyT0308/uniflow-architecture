import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Circle, Clock3, Plus, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading } from '../components/PageHeading';
import { ProjectCard } from '../components/ProjectCard';
import { initialTasks, projects } from '../data';

export function DashboardPage() {
  const activeTasks = initialTasks.filter((task) => !task.done).slice(0, 3);
  return (
    <>
      <div className="welcome-banner">
        <div><span className="welcome-kicker"><Sparkles size={14} /> LUNES, 16 DE DICIEMBRE</span><h1>Buen día, María <span>✳</span></h1><p>Un paso a la vez. Tienes buen ritmo para cerrar el semestre.</p></div>
        <div className="banner-note"><span className="banner-note-icon"><Target size={17} /></span><div><strong>Tu foco de hoy</strong><small>Avanza en tu proyecto principal</small></div><ArrowUpRight size={17} /></div>
        <span className="banner-decoration decoration-a" /><span className="banner-decoration decoration-b" />
      </div>

      <PageHeading eyebrow="TU RESUMEN" title="Todo va tomando forma" description="Aquí tienes lo importante para continuar con buen ritmo." action={<Link to="/projects" className="primary-button"><Plus size={17} /> Nuevo proyecto</Link>} />

      <section className="stats-grid" aria-label="Resumen del semestre">
        <article className="stat-card"><div className="stat-top"><span className="stat-icon stat-violet"><BookIcon /></span><span className="stat-trend">+1 este mes</span></div><strong className="stat-value">03</strong><span className="stat-label">Proyectos activos</span><div className="stat-foot">En 3 asignaturas</div></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon stat-blue"><CheckCircle2 size={18} /></span><span className="stat-trend">Buen ritmo</span></div><strong className="stat-value">08<span className="stat-of"> / 12</span></strong><span className="stat-label">Tareas completadas</span><div className="tiny-progress"><span /></div></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon stat-orange"><CalendarDays size={18} /></span><span className="stat-trend trend-neutral">Próximos 7 días</span></div><strong className="stat-value">02</strong><span className="stat-label">Entregas próximas</span><div className="stat-foot">Siguiente: hoy, 18:00</div></article>
      </section>

      <div className="dashboard-grid">
        <section className="section-block projects-section">
          <div className="section-heading"><div><span className="eyebrow">EN MARCHA</span><h2>Tus proyectos</h2></div><Link className="subtle-link" to="/projects">Ver todos <ArrowRight size={15} /></Link></div>
          <div className="project-grid">{projects.slice(0, 2).map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        </section>
        <section className="section-block today-card">
          <div className="section-heading"><div><span className="eyebrow">PARA HOY</span><h2>Un poco cada día</h2></div><span className="today-date">16 DIC</span></div>
          <div className="task-list compact-list">{activeTasks.map((task) => <div className="task-row" key={task.id}><Circle size={18} className="task-circle" /><div className="task-main"><strong>{task.title}</strong><small>{task.project}</small></div><span className={`priority-dot priority-${task.priority.toLowerCase()}`} title={`Prioridad ${task.priority}`} /></div>)}</div>
          <Link to="/tasks" className="all-tasks-link">Ir a mis tareas <ArrowRight size={15} /></Link>
        </section>
      </div>

      <section className="next-step-strip"><span className="next-step-icon"><Clock3 size={17} /></span><div><strong>Tu próxima entrega está a la vuelta de la esquina</strong><small>Plataforma web · 18 dic · quedan 2 días</small></div><Link to="/projects/plataforma-web" aria-label="Ver proyecto" className="round-link"><ArrowUpRight size={17} /></Link></section>
    </>
  );
}

function BookIcon() { return <span className="book-icon"><BookOpenIcon /></span>; }
function BookOpenIcon() { return <span className="book-shape"><span /></span>; }
