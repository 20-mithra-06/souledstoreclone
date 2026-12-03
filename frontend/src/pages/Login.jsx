import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { supabaseConfigured } from '../services/supabase.js';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(form.email, form.password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <h1 className="section-title">Sign in</h1>
      {!supabaseConfigured && <p className="text-amber-300 text-sm mt-4">Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env to enable sign-in.</p>}
      <form onSubmit={submit} className="mt-8 space-y-4">
        <input type="email" required placeholder="Email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" required placeholder="Password" className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="text-red-300 text-sm">{error}</p>}
        <button disabled={busy} className="btn-solid w-full disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="text-ash text-sm mt-6">New here? <Link to="/register" className="text-white underline">Create an account</Link></p>
    </div>
  );
}
