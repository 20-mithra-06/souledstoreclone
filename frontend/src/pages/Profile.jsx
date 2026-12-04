import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '' };
const FIELDS = [
  ['fullName', 'Full name'], ['phone', 'Phone'], ['line1', 'Address line 1'], ['line2', 'Address line 2 (optional)'],
  ['city', 'City'], ['state', 'State'], ['postalCode', 'PIN code'],
];

export default function Profile() {
  const { user, profile, signOut } = useAuth();
  const [form, setForm] = useState({ full_name: '', phone: '' });
  const [msg, setMsg] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [addr, setAddr] = useState(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) setForm({ full_name: profile.full_name || '', phone: profile.phone || '' });
  }, [profile]);

  const loadAddresses = () =>
    api('/addresses').then((r) => setAddresses(r.data)).catch((e) => setError(e.message));

  useEffect(() => { loadAddresses(); }, []);

  async function saveProfile(e) {
    e.preventDefault();
    try {
      await api('/me', { method: 'PATCH', body: form });
      setMsg('Saved.');
    } catch (err) {
      setMsg(err.message);
    }
  }

  async function addAddress(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/addresses', { method: 'POST', body: addr });
      setAddr(EMPTY);
      loadAddresses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeAddress(id) {
    setError('');
    try {
      await api(`/addresses/${id}`, { method: 'DELETE' });
      loadAddresses();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 space-y-12">
      <section className="space-y-6">
        <h1 className="section-title">Profile</h1>
        <p className="text-ash text-sm">{user?.email}</p>
        <form onSubmit={saveProfile} className="space-y-4">
          <input className="field" placeholder="Full name" value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input className="field" placeholder="Phone" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <button className="btn-solid w-full">Save</button>
          {msg && <p className="text-sm text-ash">{msg}</p>}
        </form>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-xl uppercase">Saved addresses</h2>
        {error && <p className="text-red-300 text-sm">{error}</p>}
        {addresses.length === 0 && <p className="text-ash text-sm">No saved addresses yet.</p>}
        <ul className="space-y-3">
          {addresses.map((a) => (
            <li key={a.id} className="glass p-4 flex justify-between gap-4 text-sm">
              <div>
                <p>{a.full_name} · {a.phone}</p>
                <p className="text-ash">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.postal_code}</p>
              </div>
              <button onClick={() => removeAddress(a.id)} className="text-ash hover:text-white text-xs underline h-fit">Remove</button>
            </li>
          ))}
        </ul>

        <form onSubmit={addAddress} className="glass p-6 grid md:grid-cols-2 gap-3">
          {FIELDS.map(([k, label]) => (
            <input key={k} required={k !== 'line2'} className={`field ${k === 'line1' || k === 'line2' ? 'md:col-span-2' : ''}`}
              placeholder={label} value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} />
          ))}
          <button className="btn-solid md:col-span-2">Add address</button>
        </form>
      </section>

      <button onClick={signOut} className="btn-outline w-full">Sign out</button>
    </div>
  );
}