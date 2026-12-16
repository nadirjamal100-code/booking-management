import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export const useStore = (key, init) => {
  const [v, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? init; } catch { return init; } });
  return [v, n => { set(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch {} }];
};
const clean = value => {
  const text = String(value ?? '');
  return text.replace(/[^\x00-\x7F]+/g, ' ').replace(/\bRs/g, String.fromCharCode(8377)).replace(/(\d) x (\d)/g, '$1 ' + String.fromCharCode(0x2013) + ' $2').replace(/\s{2,}/g, ' ' + String.fromCharCode(0x2022) + ' ').replace(/\s+/g, ' ').trim();
};
export const Modal = ({ title, close, children, className = '' }) => <div className={`overlay ${className}`} onClick={close} onKeyDown={e => e.key === 'Escape' && close()}>
  <div className="card" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}><button autoFocus className="link x" onClick={close}>x</button><h2>{title}</h2>{children}</div></div>;

const STEPS = {
  login: ['Welcome to Creators.app', 'Please sign in or sign up below.', [['Email', 'email', 'you@email.com']], 'Continue with Email', '/verify'],
  phone: ['Welcome to Creators.app', 'Please sign in or sign up below.', [['Mobile number', 'tel', '98765 43210', '[0-9 ]{10,12}']], 'Continue', '/verify'],
  verify: ['Enter verification code', 'We sent you a 6-digit code.', [['Code', 'text', '000000', '[0-9]{6}']], 'Verify', '/profile'],
  profile: ['Complete your profile', 'This is how fans will see you.', [['First Name', 'text', 'First name'], ['Last Name', 'text', 'Last name'], ['Username', 'text', 'Choose a username', '[a-z0-9_.]{3,}']], 'Continue', '/welcome'],
};
export function Auth({ step }) {
  const go = useNavigate();
  const [title, sub, fields, cta, next] = STEPS[step];
  const [identity, setIdentity] = useStore('auth-identity', '');
  const [profile, setProfile] = useStore('profile', { first: '', last: '', username: '' });
  const [resent, setResent] = useState(false);
  const handleSubmit = e => {
    e.preventDefault(); const form = new FormData(e.currentTarget);
    if (step === 'login' || step === 'phone') setIdentity(String(form.get(fields[0][0]) || '').trim().toLowerCase());
    if (step === 'profile') setProfile({ first: String(form.get('First Name') || '').trim(), last: String(form.get('Last Name') || '').trim(), username: String(form.get('Username') || '').trim().toLowerCase() });
    go(next);
  };
  return <div className="auth-shell">
    <aside className="auth-brand">
      <Link className="brand-logo" to="/login"><span className="brand-mark">c</span>Creators<span className="brand-app">.app</span></Link>
      <div className="auth-promo"><span className="eyebrow">YOUR CREATOR BUSINESS, IN ONE PLACE</span><h2>Make every<br/>connection count.</h2><p>Bring your community closer. Get booked for the work you love.</p>
        <div className="promo-card"><div className="promo-phone"><span className="phone-camera"/><strong>Bookings</strong><div className="phone-lines"><i/><i/><i/></div><b>&#8377;1,500 <small>per call</small></b><span className="phone-button">Book a call</span></div><div className="promo-note"><span className="live-dot"/> Your time. Your terms.</div></div>
      </div><span className="brand-footer">Made for creators, everywhere.</span>
    </aside>
    <main className="auth-main"><div className="auth-mobile-logo"><span className="brand-mark">c</span>Creators<span className="brand-app">.app</span></div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-kicker">{step === 'login' || step === 'phone' ? 'WELCOME BACK' : `STEP ${step === 'verify' ? '2' : '3'} OF 3`}</div>
        <h1>{title}</h1><p className="auth-sub">{step === 'verify' ? <>Enter the code sent to <b>{identity}</b>.</> : sub}</p>
        {fields.map(([l, type, ph, pattern]) => <label className="field" key={l}>{l}<input required name={l} type={type} placeholder={ph} pattern={l === 'Username' ? '[a-zA-Z0-9_.\\x2d]{3,30}' : pattern} inputMode={type === 'email' ? 'email' : type === 'tel' ? 'tel' : 'text'} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete={type === 'email' ? 'email' : type === 'tel' ? 'tel' : step === 'verify' ? 'one-time-code' : 'off'} defaultValue={step === 'profile' ? profile[l === 'First Name' ? 'first' : l === 'Last Name' ? 'last' : 'username'] : undefined}/></label>)}
        {step === 'verify' && <button className="resend" type="button" onClick={() => setResent(true)}>{resent ? 'A new code is on its way' : 'Resend code'}</button>}
        <button className="primary auth-submit">{cta}<span aria-hidden="true"></span></button>
        {step === 'login' && <Link className="auth-switch" to="/phone">Use mobile number instead <span></span></Link>}{step === 'phone' && <Link className="auth-switch" to="/login">Use email instead <span></span></Link>}
        <p className="auth-terms">By continuing, you agree to our <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.</p>
      </form>
    </main>
  </div>;
}

export const Welcome = () => <main className="welcome-page"><section className="hero"><div className="hero-copy"><small>BOOKINGS     1:1 CALLS</small><h1>Get paid for your time,<br/>and let brands come to you.</h1>
  <p>Fans book paid video or voice calls with you. Set your schedule, choose your prices, and make every call count.</p><Link className="pill" to="/availability">Set up bookings <span></span></Link></div><div className="hero-art"><div className="hero-phone"><span className="hero-notch"/><small>CREATOR PROFILE</small><b>Priya Sharma</b><span className="hero-avatar">PS</span><i>1:1 video call</i><strong>&#8377;1,500 <small>/ 30 min</small></strong><span className="hero-cta">Choose a time</span></div><span className="floating-tag"> Your time, your terms</span></div></section>
  <div className="welcome-intro"><div><small>HOW IT WORKS</small><h2>Turn your time into opportunity.</h2></div><p>Build a booking experience that works around you. You stay in control at every step.</p></div>
  <section className="welcome-features"><article><span className="feature-number">01</span><h3>Set your hours &amp; prices</h3><p>Choose when you're available and what each call is worth.</p><Link to="/availability">Manage availability <span></span></Link></article><article><span className="feature-number">02</span><h3>Let fans book a call</h3><p>Fans pick a time that works and pay securely when they book.</p><span className="feature-label">Video &amp; voice calls</span></article><article><span className="feature-number">03</span><h3>Get paid for your time</h3><p>Accept requests, meet your community, and track your bookings.</p><Link to="/bookings">View bookings <span></span></Link></article></section>
  <section className="welcome-bottom"><div><h2>Ready to open your calendar?</h2><p>Your next great conversation starts here.</p></div><Link className="pill" to="/availability">Set up bookings <span></span></Link></section></main>;

const CALLS = [
  { id: 1, status: 'pending', name: 'Priya Sharma', type: 'Video     30 min', sub: '@priya.wellness     First-time booking', due: 'Respond in 22h', when: 'Thu, Oct 8     4:00 x 4:30 PM', price: 'Rs1,500', clash: '1 other request for this time     the first one you accept gets the slot' },
  { id: 2, status: 'pending', name: 'Rohan Mehta', type: 'Voice     15 min', sub: '@rohan.lifts     Booked 2 calls before', due: 'Respond in 40h', when: 'Fri, Oct 9     11:00 x 11:15 AM', price: 'Rs800' },
  { id: 3, status: 'upcoming', name: 'Kabir Singh', day: 'TODAY', date: 5, when: '4:00 x 4:30 PM     Video     30 min', price: 'Rs1,500' },
  { id: 4, status: 'upcoming', name: 'Ananya Rao', day: 'WED', date: 7, when: '6:00 x 6:15 PM     Voice     15 min', price: 'Rs800' },
  { id: 5, status: 'upcoming', name: 'Meera Iyer', day: 'SAT', date: 10, when: '12:00 x 12:30 PM     Video     30 min', price: 'Rs1,500' }];
const REASONS = ["I'm not available then", 'Not something I offer', 'Fully booked this week', 'Other'];
export function Bookings() {
  const [calls, setCalls] = useStore('calls-v4', CALLS);
  const [open, setOpen] = useState(null);
  const [mode, setMode] = useState('');
  const [undo, setUndo] = useState(null);
  const [q, setQ] = useState('');
  const set = (id, status) => { setUndo(calls); setCalls(calls.map(c => c.id === id ? { ...c, status } : c)); setOpen(null); setMode(''); };
  const next = calls.find(c => c.status === 'upcoming');
  return <main className="bk"><header><div><h1>Bookings</h1><p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div><Link className="pill" to="/availability">Manage availability &amp; Pricing</Link></header>
    <div className="stats">{['live streams', 'video calls', 'audio calls', 'bookings'].map(t => <div key={t}><div><span>Total {t}</span><b>1,000</b></div><p>+12 from last week</p></div>)}</div>
    <div className="cols"><div><input className="search" type="search" placeholder="Search calls" aria-label="Search calls" value={q} onChange={e => setQ(e.target.value)}/>
    {[['pending', 'Needs your response'], ['upcoming', 'Upcoming'], ['declined', 'Declined     refunded'], ['cancelled', 'Cancelled']].map(([s, title]) => {
      const list = calls.filter(c => c.status === s && c.name.toLowerCase().includes(q.toLowerCase()));
      return <section className="group" key={s}><h2>{clean(title)}<span className="badge">{list.length}</span></h2>{!list.length && <p>No calls here.</p>}
        {list.map(c => s === 'pending' ? <article className="req" key={c.id}>
          <div className="line"><b>{c.name} <span className="chip">{clean(c.type)}</span></b><b>{clean(c.price)}</b></div><p>{clean(c.sub)}</p>
          <div className="line"><span>{clean(c.when)}</span><span className="chip warn">{c.due}</span></div>{c.clash && <span className="chip">{clean(c.clash)}</span>}
          <div className="line"><button className="link" onClick={() => setOpen(c)}>View details</button><span><button className="pill" onClick={() => { setOpen(c); setMode('decline'); }}>Decline</button> <button className="primary" onClick={() => set(c.id, 'upcoming')}>Accept</button></span></div></article>
          : <div className="row" key={c.id}>{c.date && <span className="date"><small>{c.day}</small><b>{c.date}</b></span>}<div><b>{c.name}</b><p>{clean(c.when)}     {clean(c.price)}</p></div>{c.id === 3 && <span className="chip success">Starts in 8 min</span>}<button className={c.id === 3 ? 'primary' : 'pill'} onClick={() => c.id === 3 ? setMode('join') : setOpen(c)}>{c.id === 3 ? 'Join' : 'Details'}</button></div>)}
        {s === 'upcoming' && list.length > 0 && <button className="link" onClick={() => setMode('all')}>Cancel all upcoming calls</button>}</section>;
    })}
    </div>{next && <div className="next"><small>Next call</small><b>{next.name}</b><p>{clean(next.when)}</p><button onClick={() => setMode('join')}>Join call</button><p>Check your camera and mic in the lobby.</p></div>}</div>
    {open && !mode && <Modal title={open.name} close={() => setOpen(null)} className="booking-details"><p>{clean(open.when)}</p><p>{clean(open.price)} paid</p>{open.type && <p>{clean(open.type)}     {clean(open.sub)}</p>}
      {open.status === 'pending' && <div className="actions"><button className="pill" onClick={() => setMode('decline')}>Decline</button><button className="primary" onClick={() => set(open.id, 'upcoming')}>Accept request</button></div>}
      {open.status === 'upcoming' && <div className="actions"><button className="primary danger" onClick={() => setMode('cancel')}>Cancel this call</button></div>}</Modal>}
    {mode === 'decline' && <Modal title={`Decline ${open.name.split(' ')[0]}'s request?`} close={() => setMode('')}>
      <form onSubmit={e => { e.preventDefault(); set(open.id, 'declined'); }}>{REASONS.map(r => <label key={r}><input type="radio" name="r" required/>{r}</label>)}
        <label className="field">Message (optional)<textarea maxLength="300"/></label><button className="primary danger">Decline request</button></form></Modal>}
    {mode === 'cancel' && <Modal title="Cancel this call?" close={() => setMode('')}><p>{open?.name} will be notified and their payment will be refunded.</p><button className="primary danger" onClick={() => set(open.id, 'cancelled')}>Cancel call</button></Modal>}
    {mode === 'all' && <Modal title="Cancel all upcoming calls?" close={() => setMode('')}><p>Every upcoming call will be cancelled.</p><button className="primary danger" onClick={() => { setUndo(calls); setCalls(calls.map(c => c.status === 'upcoming' ? { ...c, status: 'cancelled' } : c)); setMode(''); }}>Cancel calls</button></Modal>}
    {mode === 'join' && <Modal title="Your call is coming up" close={() => setMode('')}><p>This demo has no video service, so no call can start.</p></Modal>}
    {undo && <div className="toast" role="status">Bookings updated <button className="link" onClick={() => { setCalls(undo); setUndo(null); }}>Undo</button></div>}
  </main>;
}

export function Unavailable() {
  const [list, setList] = useStore('off', [{ from: '2026-10-15', to: '2026-10-18', why: 'Travelling' }]);
  const [adding, setAdding] = useState(false);
  const [from, setFrom] = useState('');
  return <section className="card group"><h2>Unavailable days</h2><p>No one can book you on these days.</p>
    {list.map((d, i) => <div className="row" key={i}><div><b>{d.why || 'Unavailable'}</b><p>{d.from} to {d.to}</p></div><button className="link" aria-label="Remove" onClick={() => setList(list.filter((_, j) => j !== i))}>x</button></div>)}
    <button className="pill" onClick={() => setAdding(true)}>Add unavailable days</button>
    {adding && <Modal title="Add unavailable days" close={() => setAdding(false)}><form onSubmit={e => { e.preventDefault(); setList([...list, Object.fromEntries(new FormData(e.target))]); setAdding(false); }}>
      <label className="field">From<input required type="date" name="from" onChange={e => setFrom(e.target.value)}/></label><label className="field">To<input required type="date" name="to" min={from}/></label>
      <label className="field">Reason<input name="why"/></label><button className="primary">Save</button></form></Modal>}</section>;
}
















