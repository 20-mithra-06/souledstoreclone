import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Shirt, Upload } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const OCCASIONS = ['Everyday', 'Work', 'Date night', 'Friend’s birthday', 'Wedding', 'Festival', 'Weekend'];
const STYLES = ['Minimal', 'Streetwear', 'Classic', 'Ethnic', 'Luxury', 'Sporty'];
const COLOURS = ['Black', 'White', 'Navy', 'Olive', 'Camel', 'Maroon', 'Pastel'];

// Glass-effect panel used across the studio, matching the reference "Your AI Stylist" look.
function Glass({ children, className = '' }) {
  return <div className={`glass rounded-3xl p-6 ${className}`}>{children}</div>;
}

function Chips({ options, value, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} onClick={() => onToggle(o)}
          className={`px-4 py-2 rounded-full text-xs border transition ${value.includes(o) ? 'bg-white text-black border-white' : 'border-white/25 text-bone hover:border-white/60'}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

function toggle(list, item) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export default function AIStudio() {
  const { user } = useAuth();
  const [tab, setTab] = useState('stylist');

  const tabs = [
    ['stylist', 'Personal Stylist'],
    ['outfits', 'Outfit Generator'],
    ['tryon', 'Virtual Try-On'],
    ['chat', 'Fashion Chatbot'],
  ];

  return (
    <div className="relative min-h-[80vh] overflow-hidden">
      {/* Soft background glow behind the glass panels */}
      <div className="pointer-events-none absolute -top-24 left-1/3 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 relative">
        <header className="text-center mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-ash">AI Dressing Studio</p>
          <h1 className="section-title mt-3">Your AI Stylist</h1>
          <p className="text-ash mt-3">Pick an occasion, choose your style, and get looks built from real SoulStore pieces.</p>
        </header>

        <nav className="flex flex-wrap justify-center gap-2 mb-10">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`px-5 py-2 rounded-full text-sm transition ${tab === k ? 'bg-white text-black' : 'glass text-bone'}`}>{label}</button>
          ))}
        </nav>

        {!user && (
          <Glass className="mb-8 text-center">
            <p>Sign in to save your looks and chats. <Link to="/login" className="underline">Sign in</Link></p>
          </Glass>
        )}

        {tab === 'stylist' && <Stylist />}
        {tab === 'outfits' && <Outfits />}
        {tab === 'tryon' && <TryOn />}
        {tab === 'chat' && <Chatbot />}
      </div>
    </div>
  );
}

function Stylist() {
  const [occasion, setOccasion] = useState('Everyday');
  const [styles, setStyles] = useState([]);
  const [colors, setColors] = useState([]);
  const [gender, setGender] = useState('');
  const [budget, setBudget] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true); setError(''); setAnswer('');
    try {
      const res = await api('/ai/stylist', { method: 'POST', body: { occasion, styles, colors, gender, budget: budget || undefined } });
      setAnswer(res.data.answer);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  return (
    <div className="grid md:grid-cols-[1fr_1.2fr] gap-6">
      <Glass className="space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ash mb-3">Occasion</p>
          <Chips options={OCCASIONS} value={[occasion]} onToggle={setOccasion} />
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ash mb-3">Style</p>
          <Chips options={STYLES} value={styles} onToggle={(s) => setStyles(toggle(styles, s))} />
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ash mb-3">Colours</p>
          <Chips options={COLOURS} value={colors} onToggle={(c) => setColors(toggle(colors, c))} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <select className="field" value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="">Any</option><option value="men">Men</option><option value="women">Women</option>
          </select>
          <input className="field" type="number" placeholder="Budget (₹)" value={budget} onChange={(e) => setBudget(e.target.value)} />
        </div>
        <button onClick={run} disabled={loading} className="btn-solid w-full rounded-full disabled:opacity-50">
          <Sparkles size={14} className="mr-2" /> {loading ? 'Styling…' : 'Style me'}
        </button>
      </Glass>

      <Glass className="min-h-[320px]">
        <p className="font-mono text-xs uppercase tracking-widest text-ash mb-4">Look suggestion</p>
        {error && <p className="text-red-300 text-sm">{error}</p>}
        {!answer && !error && !loading && <p className="text-ash">Your look will appear here.</p>}
        {loading && <p className="text-ash animate-pulse">Choosing pieces from the catalogue…</p>}
        {answer && <p className="whitespace-pre-line leading-relaxed">{answer}</p>}
      </Glass>
    </div>
  );
}

function Outfits() {
  const [occasion, setOccasion] = useState('Casual');
  const [gender, setGender] = useState('men');
  const [palette, setPalette] = useState([]);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true); setError(''); setAnswer('');
    try {
      const res = await api('/ai/outfits', { method: 'POST', body: { occasion, gender, palette } });
      setAnswer(res.data.answer);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  return (
    <div className="grid md:grid-cols-[1fr_1.2fr] gap-6">
      <Glass className="space-y-6">
        <input className="field" value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="Occasion" />
        <div className="flex gap-2">
          {['men', 'women'].map((g) => (
            <button key={g} onClick={() => setGender(g)} className={`flex-1 py-2 rounded-full text-sm ${gender === g ? 'bg-white text-black' : 'border border-white/25'}`}>{g}</button>
          ))}
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ash mb-3">Palette</p>
          <Chips options={COLOURS} value={palette} onToggle={(c) => setPalette(toggle(palette, c))} />
        </div>
        <button onClick={run} disabled={loading} className="btn-solid w-full rounded-full disabled:opacity-50"><Shirt size={14} className="mr-2" />{loading ? 'Generating…' : 'Generate outfits'}</button>
      </Glass>
      <Glass className="min-h-[320px]">
        {error && <p className="text-red-300 text-sm">{error}</p>}
        {!answer && !error && !loading && <p className="text-ash">Three outfits will appear here: top, bottom, footwear and accessories.</p>}
        {answer && <p className="whitespace-pre-line leading-relaxed">{answer}</p>}
      </Glass>
    </div>
  );
}

// Virtual try-on: only calls the external provider. If it isn't configured, the backend says so.
function TryOn() {
  const [person, setPerson] = useState(null);
  const [garment, setGarment] = useState(null);
  const [category, setCategory] = useState('upper_body');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const readFile = (setter) => (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return setError('Please use an image under 5 MB.');
    const reader = new FileReader();
    reader.onload = () => setter(reader.result);
    reader.readAsDataURL(f);
  };

  async function run() {
    setLoading(true); setError(''); setResult('');
    try {
      const res = await api('/ai/try-on', { method: 'POST', body: { personImage: person, garmentImage: garment, category } });
      setResult(res.data.resultImage);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  const Drop = ({ label, value, onChange }) => (
    <label className="glass rounded-3xl aspect-[3/4] flex flex-col items-center justify-center cursor-pointer overflow-hidden">
      {value ? <img src={value} alt={label} className="w-full h-full object-cover" /> : (
        <><Upload size={24} className="text-ash" /><span className="text-sm text-ash mt-3">{label}</span></>
      )}
      <input type="file" accept="image/*" className="hidden" onChange={onChange} />
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Drop label="Upload your photo" value={person} onChange={readFile(setPerson)} />
        <Drop label="Upload a garment photo" value={garment} onChange={readFile(setGarment)} />
        <Glass className="flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-ash mb-3">Garment type</p>
            <div className="grid grid-cols-2 gap-2">
              {[['upper_body', 'Upper body'], ['lower_body', 'Lower body'], ['full_body', 'Full body'], ['dress', 'Dress']].map(([v, l]) => (
                <button key={v} onClick={() => setCategory(v)} className={`py-2 rounded-full text-xs ${category === v ? 'bg-white text-black' : 'border border-white/25'}`}>{l}</button>
              ))}
            </div>
            <p className="text-xs text-ash mt-4">For best results, use a front-facing photo and a garment photo without a model.</p>
          </div>
          <button onClick={run} disabled={!person || !garment || loading} className="btn-solid rounded-full mt-6 disabled:opacity-40">{loading ? 'Generating…' : 'Try it on'}</button>
        </Glass>
      </div>
      {error && <Glass><p className="text-red-300 text-sm">{error}</p></Glass>}
      {result && <Glass><img src={result} alt="Virtual try-on result" className="max-h-[520px] mx-auto rounded-2xl" /></Glass>}
    </div>
  );
}

function Chatbot() {
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hi, I’m your SoulStore fashion assistant. What are you dressing for?' }]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setError('');
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setBusy(true);
    try {
      const res = await api('/ai/chat', { method: 'POST', body: { message: text, conversationId } });
      setConversationId(res.data.conversationId);
      setMessages((m) => [...m, { role: 'assistant', content: res.data.answer }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Glass className="max-w-2xl mx-auto flex flex-col h-[560px]">
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'ml-auto bg-white text-black' : 'bg-white/10'}`}>{m.content}</div>
        ))}
        {busy && <p className="text-ash text-sm animate-pulse">Thinking…</p>}
        {error && <p className="text-red-300 text-sm">{error}</p>}
      </div>
      <form onSubmit={send} className="mt-4 flex items-center gap-2 bg-white/10 rounded-full pl-5 pr-1 py-1">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Style me for a friend’s birthday…" className="flex-1 bg-transparent text-sm focus:outline-none" />
        <button className="bg-white text-black rounded-full p-2" aria-label="Send"><Send size={16} /></button>
      </form>
    </Glass>
  );
}
