export type Project = {
  id: string;
  name: string;
  course: string;
  description: string;
  progress: number;
  dueDate: string;
  color: 'violet' | 'blue' | 'orange';
  initials: string[];
};

export type Task = {
  id: number;
  title: string;
  project: string;
  due: string;
  done: boolean;
  priority: 'Alta' | 'Media' | 'Baja';
};

export const projects: Project[] = [
  {
    id: 'plataforma-web',
    name: 'Plataforma web',
    course: 'Arquitectura de Software',
    description: 'Diseño de una plataforma para coordinar los proyectos del semestre.',
    progress: 72,
    dueDate: '18 dic',
    color: 'violet',
    initials: ['MR', 'LC', 'AV'],
  },
  {
    id: 'analisis-datos',
    name: 'Análisis de datos',
    course: 'Inteligencia de Negocios',
    description: 'Exploración de datos y visualizaciones para el caso de estudio.',
    progress: 48,
    dueDate: '21 dic',
    color: 'blue',
    initials: ['MR', 'JP'],
  },
  {
    id: 'prototipo-app',
    name: 'Prototipo de app',
    course: 'Diseño de Interfaces',
    description: 'Prototipo navegable y validación inicial de experiencia de usuario.',
    progress: 26,
    dueDate: '28 dic',
    color: 'orange',
    initials: ['MR', 'SC', 'TM'],
  },
];

export const initialTasks: Task[] = [
  { id: 1, title: 'Revisar diagrama de contenedores', project: 'Plataforma web', due: 'Hoy', done: false, priority: 'Alta' },
  { id: 2, title: 'Preparar fuentes de datos', project: 'Análisis de datos', due: 'Mañana', done: false, priority: 'Media' },
  { id: 3, title: 'Completar flujo de registro', project: 'Prototipo de app', due: '20 dic', done: true, priority: 'Baja' },
  { id: 4, title: 'Revisar comentarios del equipo', project: 'Plataforma web', due: '22 dic', done: false, priority: 'Media' },
  { id: 5, title: 'Definir métricas del informe', project: 'Análisis de datos', due: '24 dic', done: false, priority: 'Alta' },
];
