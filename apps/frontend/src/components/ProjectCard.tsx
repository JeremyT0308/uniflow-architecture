import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../data';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={`/projects/${project.id}`} className="project-card">
      <div className="project-card-top">
        <span className={`project-symbol ${project.color}`}>{project.name.slice(0, 1)}</span>
        <span className="course-tag">{project.course}</span>
        <ArrowUpRight size={17} className="project-arrow" />
      </div>
      <h3>{project.name}</h3>
      <p className="project-description">{project.description}</p>
      <div className="project-progress-label"><span>Progreso</span><strong>{project.progress}%</strong></div>
      <div className="progress-track"><span className={`progress-fill ${project.color}`} style={{ width: `${project.progress}%` }} /></div>
      <div className="project-card-footer">
        <div className="avatar-stack">{project.initials.map((initial, index) => <span key={initial} className={`mini-avatar mini-${index}`}>{initial}</span>)}</div>
        <span className="due-date"><CalendarDays size={14} /> Entrega {project.dueDate}</span>
      </div>
    </Link>
  );
}
