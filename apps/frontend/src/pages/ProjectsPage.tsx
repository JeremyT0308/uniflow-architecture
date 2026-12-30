import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import { ProjectCard } from '../components/ProjectCard';
import { projects } from '../data';

export function ProjectsPage() {
  const [query, setQuery] = useState('');
  const visible = projects.filter((project) => `${project.name} ${project.course}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHeading eyebrow="TU TRABAJO EN EQUIPO" title="Mis proyectos" description="Cada idea empieza con un primer paso. Aquí puedes seguirlos todos." action={<button className="primary-button" type="button"><Plus size={17} /> Crear proyecto</button>} />
      <div className="projects-toolbar"><div className="search-field"><Search size={17} /><input aria-label="Buscar proyecto" placeholder="Buscar un proyecto..." value={query} onChange={(event) => setQuery(event.target.value)} /></div><span className="results-count">{visible.length} proyectos</span></div>
      <div className="project-grid project-grid-wide">{visible.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
      {visible.length === 0 && <div className="empty-state"><span className="empty-icon">⌕</span><h3>No encontramos ese proyecto</h3><p>Prueba con otro nombre o asignatura.</p></div>}
    </>
  );
}
