import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { user, profile, signOut } = useAuth();
  const [form, setForm] = useState({ full_name: '', phone: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (profile) setForm({ full_name: profile.full_name || '', phone: profile.phone || '' });
  }, [profile]);

  async function save(e) {
    e.preventDefault();
    try {
      await api('/me', { method: 'PATCH', body: form });
      setMsg('Saved.');
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <h1 className="section-title">Profile</h1>
      <p className="text-ash text-sm">{user?.email}</p>
      <form onSubmit={save} className="space-y-4">
        <input className="field" placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
        <input className="field" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <button className="btn-solid w-full">Save</button>
        {msg && <p className="text-sm text-ash">{msg}</p>}
      </form>
      <button onClick={signOut} className="btn-outline w-full">Sign out</button>
    </div>
  );
}
