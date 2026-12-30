import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Circle, MoreHorizontal, Plus, UsersRound } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { projects } from '../data';

const milestones = [
  { title: 'Investigar necesidades del equipo', due: '12 dic', done: true },
  { title: 'Definir arquitectura inicial', due: '16 dic', done: true },
  { title: 'Completar prototipo funcional', due: '18 dic', done: false },
  { title: 'Preparar presentación final', due: '20 dic', done: false },
];

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const project = projects.find((item) => item.id === projectId) ?? projects[0];
  return (
    <>
      <Link to="/projects" className="back-link"><ArrowLeft size={15} /> Todos los proyectos</Link>
      <div className="detail-hero">
        <div className="detail-title-row"><span className={`project-symbol large ${project.color}`}>{project.name.slice(0, 1)}</span><div><span className="course-tag">{project.course}</span><h1>{project.name}</h1></div><button className="icon-button detail-more" aria-label="Más opciones"><MoreHorizontal size={20} /></button></div>
        <p className="detail-description">{project.description}</p>
        <div className="detail-meta"><span><CalendarDays size={15} /> Entrega {project.dueDate}</span><span><UsersRound size={15} /> {project.initials.length} integrantes</span><span className="detail-status"><span /> En progreso</span></div>
      </div>
      <div className="detail-layout">
        <section className="detail-panel">
          <div className="section-heading"><div><span className="eyebrow">PLAN DE TRABAJO</span><h2>Hitos del proyecto</h2></div><button className="outline-button"><Plus size={15} /> Añadir hito</button></div>
          <div className="milestone-list">{milestones.map((item) => <div className={`milestone-row${item.done ? ' milestone-done' : ''}`} key={item.title}><span className="milestone-check">{item.done ? <Check size={15} /> : <Circle size={16} />}</span><div className="milestone-copy"><strong>{item.title}</strong><small>{item.done ? 'Completado' : 'Pendiente'}</small></div><span className="milestone-date">{item.due}</span></div>)}</div>
        </section>
        <aside className="detail-side-panel"><span className="eyebrow">AVANCE GENERAL</span><div className="detail-progress-number">{project.progress}<small>%</small></div><div className="progress-track"><span className={`progress-fill ${project.color}`} style={{ width: `${project.progress}%` }} /></div><p>Vas por buen camino. Sigue avanzando paso a paso.</p><div className="detail-side-divider" /><span className="eyebrow">EQUIPO</span><div className="team-list">{project.initials.map((person, index) => <div className="team-person" key={person}><span className={`mini-avatar mini-${index}`}>{person}</span><span>{index === 0 ? 'María Rojas' : ['Lucas Castro', 'Ana Vega', 'Sofía Cruz'][index - 1]}</span>{index === 0 && <span className="team-you">Tú</span>}</div>)}</div><button className="copy-link-button"><ArrowUpRight size={15} /> Compartir proyecto</button></aside>
      </div>
      <div className="detail-note"><span className="note-star">✳</span><div><strong>Un proyecto a la vez.</strong><small>Este espacio usa datos de demostración y se conectará al servicio de proyectos en una fase posterior.</small></div></div>
    </>
  );
}
