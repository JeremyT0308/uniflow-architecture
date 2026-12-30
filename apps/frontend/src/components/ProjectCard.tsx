import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDueDate, projectProgress, type Project } from '../api/client';

export function ProjectCard({ project }: { project: Project }) {
  const progress = projectProgress(project);
  const completed = project.tasks.filter((task) => task.completed).length;
  const color = project.status === 'COMPLETED' ? 'blue' : project.status === 'PLANNED' ? 'orange' : 'violet';
  return (
    <Link to={`/projects/${project.id}`} className="project-card">
      <div className="project-card-top">
        <span className={`project-symbol ${color}`}>{project.name.slice(0, 1).toUpperCase()}</span>
        <span className="course-tag">{project.status === 'COMPLETED' ? 'Completado' : project.status === 'PLANNED' ? 'Planificado' : 'En progreso'}</span>
        <ArrowUpRight size={17} className="project-arrow" />
      </div>
      <h3>{project.name}</h3>
      <p className="project-description">{project.description || 'Proyecto académico sin descripción todavía.'}</p>
      <div className="project-progress-label"><span>{completed} de {project.tasks.length} tareas</span><strong>{progress}%</strong></div>
      <div className="progress-track"><span className={`progress-fill ${color}`} style={{ width: `${progress}%` }} /></div>
      <div className="project-card-footer">
        <span className="due-date"><CalendarDays size={14} /> Entrega {formatDueDate(project.dueDate)}</span>
      </div>
    </Link>
  );
}
