import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    try {
      await signUp(form.fullName, form.email, form.password);
      setDone(true);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  if (done) return <div className="max-w-md mx-auto px-4 py-20 text-center"><h1 className="section-title">Welcome</h1></div>;

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <h1 className="section-title">Create account</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <input required placeholder="Full name" className="field" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <input type="email" required placeholder="Email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" required placeholder="Password (8+ characters)" className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="text-red-300 text-sm">{error}</p>}
        <button className="btn-solid w-full">Create account</button>
      </form>
      <p className="text-ash text-sm mt-6">Already a member? <Link to="/login" className="text-white underline">Sign in</Link></p>
    </div>
  );
}
