import { useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { api } from './api/client';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TasksPage } from './pages/TasksPage';

function ProtectedLayout({ onLogout }: { onLogout: () => void }) {
  const isAuthenticated = Boolean(localStorage.getItem('uniflow.session'));
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Layout onLogout={onLogout}><Outlet /></Layout>;
}

export default function App() {
  const [session, setSession] = useState(() => Boolean(localStorage.getItem('uniflow.session')));

  async function signIn(email: string, password: string) {
    const result = await api.login(email, password);
    localStorage.setItem('uniflow.session', result.sessionId);
    setSession(true);
  }

  function signOut() {
    localStorage.removeItem('uniflow.session');
    setSession(false);
  }

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={signIn} />} />
      <Route element={<ProtectedLayout onLogout={signOut} />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
        <Route path="/tasks" element={<TasksPage />} />
      </Route>
      <Route path="*" element={<Navigate to={session ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
