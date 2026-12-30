import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpenCheck, Check, Sparkles } from 'lucide-react';

export function LoginPage({ onLogin }: { onLogin: (email: string, password: string) => Promise<void> }) {
  const [email, setEmail] = useState('maria@uni.edu');
  const [password, setPassword] = useState('uniflow-demo');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onLogin(email.trim(), password);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No fue posible iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-brand"><span className="brand-mark"><Sparkles size={19} /></span><span>uni<span className="brand-light">flow</span></span></div>
        <div className="story-copy">
          <span className="story-pill"><span className="story-pill-dot" /> TU SEMESTRE, EN SINTONÍA</span>
          <h1>Las buenas ideas<br />merecen <em>fluir.</em></h1>
          <p>Un espacio tranquilo para organizar tus proyectos, avanzar con tu equipo y llegar a cada entrega con claridad.</p>
          <div className="story-checks"><span><Check size={15} /> Tus proyectos en un solo lugar</span><span><Check size={15} /> Avances que sí puedes ver</span></div>
        </div>
        <div className="story-footer">HECHO PARA APRENDER, CREAR Y LLEGAR MÁS LEJOS <span>✳</span></div>
        <span className="story-orb orb-one" /><span className="story-orb orb-two" />
      </section>
      <section className="login-form-side">
        <div className="login-card-wrap">
          <div className="login-card-icon"><BookOpenCheck size={22} /></div>
          <p className="eyebrow">BIENVENIDA DE NUEVO</p>
          <h2>Entra a tu espacio</h2>
          <p className="login-intro">Sigue justo donde lo dejaste.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Correo universitario</label>
            <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@universidad.edu" autoComplete="username" required />
            <div className="password-label"><label htmlFor="password">Contraseña</label><button type="button" className="text-button">¿La olvidaste?</button></div>
            <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary-button login-submit" type="submit" disabled={submitting}>{submitting ? 'Conectando…' : 'Entrar a UniFlow'} {!submitting && <ArrowRight size={17} />}</button>
          </form>
          <div className="login-footnote"><span className="security-mark">✦</span> Sesión académica provisional · sin usuarios persistidos</div>
        </div>
        <div className="login-bottom">¿Primera vez aquí? <button className="text-button">Pide acceso a tu equipo</button></div>
      </section>
    </main>
  );
}
