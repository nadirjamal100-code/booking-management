import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Home as House, Calendar, MessageCircleMore, BarChart3 as ChartColumn, Handshake, Zap, Images, Wallet, BookOpen, Shield, Globe } from 'lucide-react';
import './styles.css';
import { Auth, Welcome, Bookings, Unavailable } from './pages';

const NAV = { Overview: [['Home', House], ['Bookings', Calendar], ['Messages', MessageCircleMore], ['Analytics', ChartColumn]], Main: [['Brands & Work', Handshake], ['DM Automation', Zap], ['Scheduling Posts', Images]], More: [['Wallet & Earnings', Wallet], ['Learn & Earn', BookOpen]] };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const INITIAL = DAYS.map((day, i) => ({ day, on: i < 6, slots: i < 6 ? [['10:00', '13:00']] : [] }));
const load = () => { try { return JSON.parse(localStorage.getItem('hours')) || INITIAL; } catch { return INITIAL; } };
const valid = d => !d.on || (d.slots.length > 0 && [...d.slots].sort().every(([a, b], i, s) => a < b && (!i || s[i - 1][1] <= a)));

function Availability() {
  const go = useNavigate();
  const [saved, setSaved] = useState(load);
  const [days, setDays] = useState(saved);
  const [ratesSaved, setRatesSaved] = useState(() => { try { return JSON.parse(localStorage.getItem('call-rates')) || { video: { on: true, minutes: 30, price: 1500 }, audio: { on: true, minutes: 15, price: 800 } }; } catch { return { video: { on: true, minutes: 30, price: 1500 }, audio: { on: true, minutes: 15, price: 800 } }; } });
  const [rates, setRates] = useState(ratesSaved);
  const [status, setStatus] = useState('');
  const [leaving, setLeaving] = useState(false);
  const saving = status === 'Saving';
  const dirty = JSON.stringify(days) !== JSON.stringify(saved) || JSON.stringify(rates) !== JSON.stringify(ratesSaved);
  const ok = days.every(valid) && Object.values(rates).every(r => !r.on || Number(r.price) >= 100);
  const patch = (i, p) => setDays(days.map((d, j) => j === i ? { ...d, ...p } : d));
  const save = () => {
    setStatus('Saving');
    setTimeout(() => {
      try { localStorage.setItem('hours', JSON.stringify(days)); localStorage.setItem('call-rates', JSON.stringify(rates)); setSaved(days); setRatesSaved(rates); setStatus('Changes saved'); }
      catch { setStatus('Could not save'); }
      setTimeout(() => setStatus(''), 2500);
    }, 700);
  };
  return <main>
    <button className="link" onClick={() => dirty ? setLeaving(true) : go('/bookings')}>&#8592; Bookings</button>
    <header><div><h1>Availability</h1><p>Set when people can book you, and what your calls cost.</p></div>
      <span className="pill"><Globe size={14}/>Asia/Kolkata (IST)</span>
      <button className="primary" disabled={!dirty || !ok || saving} onClick={save}>{saving ? status : 'Save availability'}</button></header>
    <section className="card">
      <h2>Weekly hours</h2><p>Set when you're free. Fans and brands book from these hours.</p>
      <fieldset disabled={saving}>{days.map((d, i) => <div className="day" key={d.day}>
        <label><input type="checkbox" checked={d.on} onChange={e => patch(i, { on: e.target.checked, slots: d.slots.length ? d.slots : [['10:00', '13:00']] })}/>{d.day}</label>
        <div className="slots">{!d.on ? <span>Unavailable</span> : <>
          {d.slots.map((s, k) => <span key={k}>{s.map((t, x) => <input key={x} type="time" aria-label={`${d.day} ${x ? 'end' : 'start'}`} value={t} onChange={e => patch(i, { slots: d.slots.map((q, n) => n === k ? q.map((v, y) => y === x ? e.target.value : v) : q) })}/>)}
            <button className="link" aria-label="Remove hours" onClick={() => patch(i, { slots: d.slots.filter((_, n) => n !== k) })}></button></span>)}
          <button className="link" onClick={() => patch(i, { slots: [...d.slots, ['14:00', '17:00']] })}>+ Add hours</button></>}
          {!valid(d) && <em role="alert">Add hours that end after they start and dont overlap.</em>}</div>
        <button className="link" onClick={() => setDays(days.map(o => ({ ...o, on: d.on, slots: d.slots.map(s => [...s]) })))}>Copy to all</button>
      </div>)}</fieldset>
      <p className="note"><Shield size={14}/>Changes to your hours only apply to new bookings.</p>
    </section>
    <section className="card pricing-card">
      <h2>Call types &amp; pricing</h2><p>Choose what people can book and set your price for each call.</p>
      {[['video', 'Video call', 'One-to-one video'], ['audio', 'Audio call', 'One-to-one voice']].map(([key, name, desc]) => <div className="rate-row" key={key}>
        <label className="rate-toggle"><input type="checkbox" checked={rates[key].on} onChange={e => setRates({ ...rates, [key]: { ...rates[key], on: e.target.checked } })}/><span><b>{name}</b><small>{desc}</small></span></label>
        <label className="rate-control">Duration<select value={rates[key].minutes} onChange={e => setRates({ ...rates, [key]: { ...rates[key], minutes: Number(e.target.value) } })}><option value="15">15 min</option><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option></select></label>
        <label className="rate-control">Price per call<div className="price-input"><span>&#8377;</span><input type="number" min="100" step="50" value={rates[key].price} onChange={e => setRates({ ...rates, [key]: { ...rates[key], price: Number(e.target.value) } })}/></div></label>
      </div>)}
      <p className="note"><Shield size={14}/>Your prices are shown before fans confirm a booking.</p>
    </section>
    <Unavailable/>
    {leaving && <div className="overlay"><div className="card" role="dialog" aria-modal="true"><h2>Unsaved changes</h2><p>Discard your edits to availability?</p>
      <button className="pill" onClick={() => setLeaving(false)}>Keep editing</button> <button className="primary" onClick={() => go('/bookings')}>Discard</button></div></div>}
    {status && !saving && <div className="toast" role="status">{status}</div>}
  </main>;
}

const Layout = () => { const { pathname } = useLocation(); return <div className="app">
  <aside><strong>Creators.app</strong>{Object.entries(NAV).map(([g, items]) => <nav key={g}><small>{g.toUpperCase()}</small>
    {items.map(([n, Icon]) => n === 'Bookings' ? <Link key={n} className={pathname === '/bookings' ? 'active' : ''} to="/bookings"><Icon size={16}/>{n}</Link> : n === 'Home' ? <Link key={n} className={pathname === '/welcome' ? 'active' : ''} to="/welcome"><Icon size={16}/>{n}</Link> : <span key={n}><Icon size={16}/>{n}</span>)}</nav>)}
    <div className="profile-mini"><span className="profile-avatar">KD</span><span><b>Karina Dang</b><small>karinadang.design@gmail.com</small></span><span className="profile-chevron">⌃<br/>⌄</span></div></aside>
  <Routes><Route path="/welcome" element={<Welcome/>}/><Route path="/bookings" element={<Bookings/>}/><Route path="/availability" element={<Availability/>}/></Routes>
</div>; };

createRoot(document.getElementById('root')).render(<BrowserRouter><Routes>{['login', 'phone', 'verify', 'profile'].map(x => <Route key={x} path={'/' + x} element={<Auth key={x} step={x}/>}/>)}<Route path="/" element={<Navigate to="/login" replace/>}/><Route path="*" element={<Layout/>}/></Routes></BrowserRouter>);




