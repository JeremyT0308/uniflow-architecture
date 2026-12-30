import { Plus, Search } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api, type Project } from '../api/client';
import { PageHeading } from '../components/PageHeading';
import { ProjectCard } from '../components/ProjectCard';

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listProjects()
      .then(setProjects)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los proyectos.'))
      .finally(() => setLoading(false));
  }, []);

  const visible = projects.filter((project) => `${project.name} ${project.description}`.toLowerCase().includes(query.toLowerCase()));

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError('');
    try {
      const project = await api.createProject({
        name: String(form.get('name') ?? '').trim(),
        description: String(form.get('description') ?? '').trim(),
        dueDate: String(form.get('dueDate') ?? '') || undefined,
      });
      setProjects((current) => [project, ...current]);
      setShowCreate(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo crear el proyecto.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeading eyebrow="TU TRABAJO EN EQUIPO" title="Mis proyectos" description="Cada idea empieza con un primer paso. Aquí puedes seguirlos todos." action={<button className="primary-button" type="button" onClick={() => setShowCreate((open) => !open)}><Plus size={17} /> Crear proyecto</button>} />
      <div className="projects-toolbar"><div className="search-field"><Search size={17} /><input aria-label="Buscar proyecto" placeholder="Buscar un proyecto..." value={query} onChange={(event) => setQuery(event.target.value)} /></div><span className="results-count">{visible.length} proyectos</span></div>
      {showCreate && <form className="create-project-form" onSubmit={createProject}>
        <div className="create-form-heading"><div><span className="eyebrow">NUEVO ESPACIO</span><h2>Crear proyecto</h2></div><button type="button" className="icon-button" aria-label="Cerrar formulario" onClick={() => setShowCreate(false)}>×</button></div>
        <label>Nombre<input name="name" minLength={2} maxLength={140} placeholder="Ej. Plataforma académica" required /></label>
        <label>Descripción<textarea name="description" maxLength={3000} placeholder="¿Qué van a construir?" rows={3} /></label>
        <label>Fecha de entrega<input name="dueDate" type="date" /></label>
        <button className="primary-button" disabled={saving}>{saving ? 'Guardando…' : 'Crear proyecto'}</button>
      </form>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && <div className="empty-state"><h3>Cargando proyectos…</h3></div>}
      <div className="project-grid project-grid-wide">{visible.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
      {!loading && visible.length === 0 && <div className="empty-state"><span className="empty-icon">⌕</span><h3>{query ? 'No encontramos ese proyecto' : 'Tu primer proyecto empieza aquí'}</h3><p>{query ? 'Prueba con otro nombre o asignatura.' : 'Crea un espacio para tus ideas y tareas.'}</p></div>}
    </>
  );
}
