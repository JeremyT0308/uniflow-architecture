import type { ReactNode } from 'react';
import { BookOpen, CheckSquare2, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Settings2, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navigation = [
  { to: '/dashboard', label: 'Inicio', icon: LayoutDashboard },
  { to: '/projects', label: 'Mis proyectos', icon: BookOpen },
  { to: '/tasks', label: 'Tareas', icon: CheckSquare2 },
];

export function Layout({ children, onLogout }: { children: ReactNode; onLogout: () => void }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/dashboard" aria-label="UniFlow inicio">
          <span className="brand-mark"><Sparkles size={19} strokeWidth={2.2} /></span>
          <span>uni<span className="brand-light">flow</span></span>
        </NavLink>

        <div className="workspace-picker">
          <span className="workspace-avatar">U</span>
          <span className="workspace-copy"><strong>Universidad</strong><small>Mi espacio</small></span>
          <ChevronDown size={16} className="muted-icon" />
        </div>

        <p className="sidebar-label">ESPACIO DE TRABAJO</p>
        <nav className="main-nav" aria-label="Navegación principal">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {label === 'Tareas' && <span className="nav-count">4</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink className="nav-link muted-link" to="/projects"><CircleHelp size={18} /> Ayuda y recursos</NavLink>
          <NavLink className="nav-link muted-link" to="/dashboard"><Settings2 size={18} /> Ajustes</NavLink>
          <div className="sidebar-divider" />
          <div className="profile-row">
            <span className="profile-avatar">MR</span>
            <span className="profile-copy"><strong>María Rojas</strong><small>Estudiante</small></span>
            <button className="icon-button logout-button" onClick={onLogout} aria-label="Cerrar sesión" title="Cerrar sesión"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <div className="topbar">
          <div className="breadcrumb"><span>Mi espacio</span><span className="breadcrumb-separator">/</span><strong>Semestre actual</strong></div>
          <div className="topbar-right"><span className="status-dot" /> <span>Todo al día</span><span className="topbar-avatar">MR</span></div>
        </div>
        <div className="content-area">{children}</div>
      </main>
    </div>
  );
}
