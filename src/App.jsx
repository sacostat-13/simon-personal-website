import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ITEMS, KONAMI, PAGES, UI } from './content.js';
import { OBJ_ART } from './art.js';
import { isFull, loadState, saveState, useMedia } from './state.js';
import { LeftContent, RightContent, SatchelList, pageNumber } from './components/Page.jsx';
import Leaf from './components/Leaf.jsx';
import { lazy, Suspense } from 'react';
const Study3D = lazy(() => import('./components/Study3D.jsx'));

const LINKEDIN = 'https://www.linkedin.com/in/simonacostatorres';
const hashKey = () => decodeURIComponent(location.hash.slice(1));
/* Update the address without relying on hashchange events: some hosts (and
   sandboxed frames) don't deliver them, which left the start button dead. */
const setHash = (k, replace) => {
  if (hashKey() === k) return;
  try { history[replace ? 'replaceState' : 'pushState'](null, '', `#${k}`); }
  catch (e) { try { location.hash = k; } catch (e2) { /* ignore */ } }
};

function Motes() {
  const dots = useMemo(() => Array.from({ length: 18 }, () => ({
    '--x': `${Math.random() * 100}%`, '--s': `${2 + Math.random() * 4}px`, '--d': `${14 + Math.random() * 16}s`,
    '--w': `-${Math.random() * 20}s`, '--dx': `${Math.random() * 80 - 40}px`
  })), []);
  return <div className="motes" aria-hidden="true">{dots.map((s, i) => <i key={i} style={s} />)}</div>;
}

export default function App() {
  const [st, setSt] = useState(loadState);
  const stRef = useRef(st);
  const [cur, setCur] = useState(null);
  const curRef = useRef(null);
  const [flip, setFlip] = useState(null);
  const [phase, setPhase] = useState('closed'); // closed → opening → open
  const phaseRef = useRef('closed');
  const [drawer, setDrawer] = useState(false);
  const [summary, setSummary] = useState(false);
  const [toast, setToast] = useState(null);
  const [coverH, setCoverH] = useState(null);
  const [revealOn, setRevealOn] = useState(true);
  const trail = useRef([]);
  const pending = useRef(null);
  const busyRef = useRef(false);
  const toastQ = useRef([]);
  const toastBusy = useRef(false);
  const bookRef = useRef(null);
  const lastFocus = useRef(null);
  const mobile = useMedia('(max-width:820px)');
  const still = useMedia('(prefers-reduced-motion:reduce)');
  const t = UI[st.lang];

  const update = useCallback(fn => {
    const next = fn(stRef.current);
    stRef.current = next; saveState(next); setSt(next);
  }, []);

  /* toasts, one after another */
  const nextToast = useCallback(() => {
    const x = toastQ.current.shift();
    if (!x) { toastBusy.current = false; return; }
    toastBusy.current = true;
    setTimeout(() => {
      setToast({ ...x, on: true });
      setTimeout(() => { setToast(v => v && { ...v, on: false }); setTimeout(nextToast, 450); }, x.big ? 3200 : 2100);
    }, 600);
  }, []);
  const queueToast = useCallback(x => { toastQ.current.push(x); if (!toastBusy.current) nextToast(); }, [nextToast]);

  /* pick up what the page holds */
  const collect = useCallback(k => {
    const p = PAGES[k], s = stRef.current, lang = s.lang;
    const next = { ...s, seen: s.seen.includes(k) ? s.seen : [...s.seen, k], items: [...s.items] };
    if (!(p.secret && !isFull(s))) {
      [p.item, p.item2].filter(Boolean).forEach(it => {
        if (!next.items.includes(it)) {
          next.items.push(it);
          queueToast({ g: ITEMS[it].g, html: `${UI[lang].found} <strong>${ITEMS[it][lang][0]}</strong>` });
        }
      });
    }
    if (!isFull(s) && isFull(next) && !s.unlocked) { next.unlocked = true; queueToast({ g: '\u2731', html: UI[lang].unlocked, big: true }); }
    update(() => next);
  }, [queueToast, update]);

  const show = useCallback((k, dir) => {
    if (!PAGES[k]) k = 'begin';
    if (busyRef.current || k === curRef.current) return;
    const prev = curRef.current;
    collect(k);
    curRef.current = k;
    setCur(k);
    const spread = x => x === 'nook' && isFull(stRef.current);
    // every new page opens at its top (an instant jump: a smooth scroll gets
    // cancelled on phones while the page turns and changes height)
    if (prev && window.scrollY > 0) window.scrollTo(0, 0);
    if (prev && !still && !spread(k) && !spread(prev)) { busyRef.current = true; setRevealOn(false); setFlip({ prev, dir: dir || 'fwd' }); }
    else setRevealOn(true);
  }, [collect, still]);

  const landed = useCallback(() => {
    setFlip(null);
    busyRef.current = false;
    const h = hashKey();
    if (PAGES[h] && h !== curRef.current) show(h, 'fwd');
  }, [show]);

  const go = useCallback(k => {
    if (busyRef.current) return;
    trail.current.push(curRef.current);
    setHash(k); show(k, 'fwd');
  }, [show]);
  const back = useCallback(() => {
    if (busyRef.current || !trail.current.length) return;
    const k = trail.current.pop();
    setHash(k); show(k, 'back');
  }, []);
  const restart = useCallback(() => { trail.current = []; go('begin'); }, [go]);

  /* opening the cover */
  const openBook = useCallback(k => {
    if (phaseRef.current !== 'closed') return;
    k = PAGES[k] ? k : 'begin';
    if (still) { phaseRef.current = 'open'; setPhase('open'); show(k); return; }
    if (mobile && bookRef.current) setCoverH(bookRef.current.offsetHeight);
    phaseRef.current = 'opening'; setPhase('opening');
    show(k);
    setTimeout(() => { phaseRef.current = 'open'; setPhase('open'); }, 1300);
  }, [mobile, show, still]);

  /* The whole cover opens the book, not only its button, so a click that
     lands a few pixels off (the cover tilts on hover) still works. */
  const startReading = () => {
    if (phaseRef.current !== 'closed') return;
    setHash('begin', true);
    openBook('begin');
  };

  /* routing on the hash */
  useEffect(() => {
    const start = hashKey();
    if (PAGES[start]) { phaseRef.current = 'open'; setPhase('open'); show(start); }
    const onHash = () => {
      const k = hashKey() || 'begin';
      if (phaseRef.current === 'closed') { pending.current = null; openBook(k); return; }
      if (k === curRef.current) return;
      let dir = pending.current;
      if (!dir) {
        const tr = trail.current;
        if (tr.length && tr[tr.length - 1] === k) { tr.pop(); dir = 'back'; } else { tr.push(curRef.current); dir = 'fwd'; }
      }
      pending.current = null;
      show(k, dir);
    };
    addEventListener('popstate', onHash);
    addEventListener('hashchange', onHash);
    return () => { removeEventListener('popstate', onHash); removeEventListener('hashchange', onHash); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* keyboard: 1–4 choose, Backspace goes back, Escape closes the satchel */
  useEffect(() => {
    const onKey = e => {
      if (drawer || summary) { if (e.key === 'Escape') { setDrawer(false); setSummary(false); } return; }
      if (phaseRef.current === 'closed' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-4]$/.test(e.key)) document.querySelectorAll('#R [data-choice]')[e.key - 1]?.click();
      else if (e.key === 'Backspace' || e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [drawer, summary, back]);

  /* Konami code (up up down down left right left right B A) skips straight to
     the secret study. From the second key on, the code typed so far shows at
     the bottom of the screen. Listens in the capture phase so the arrows don't
     also turn pages while the code is being typed. */
  const [kona, setKona] = useState({ n: 0, state: 'idle' });
  const konaRef = useRef(0);
  const konaTimer = useRef(null);
  useEffect(() => {
    const seq = KONAMI.map(k => k.key);
    const onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
      if (document.querySelector('.battle')) { konaRef.current = 0; return; } // the arrows move the battle menu
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      let n = konaRef.current;
      if (key === seq[n]) n += 1;
      else if (key === 'ArrowUp') n = n === 2 ? 2 : 1; // a fresh start (or still two ups)
      else n = 0;
      const was = konaRef.current;
      konaRef.current = n;
      clearTimeout(konaTimer.current);
      if (n >= 2) { e.preventDefault(); e.stopPropagation(); }
      if (n === seq.length) {
        konaRef.current = 0;
        setKona({ n, state: 'done' });
        const s = stRef.current;
        update(x => ({ ...x, items: Object.keys(ITEMS), unlocked: true }));
        queueToast({ g: '\u2731', html: UI[s.lang].cheat, big: true });
        setDrawer(false); setSummary(false);
        setTimeout(() => {
          if (phaseRef.current === 'closed') { setHash('nook', true); openBook('nook'); }
          else if (curRef.current !== 'nook') go('nook');
        }, still ? 0 : 900);
        konaTimer.current = setTimeout(() => setKona({ n: 0, state: 'idle' }), 1800);
      } else if (n === 0 && was >= 2) {
        setKona({ n: was, state: 'miss' });
        konaTimer.current = setTimeout(() => setKona({ n: 0, state: 'idle' }), 700);
      } else {
        setKona({ n, state: n >= 2 ? 'typing' : 'idle' });
        if (n >= 2) konaTimer.current = setTimeout(() => { konaRef.current = 0; setKona({ n: 0, state: 'idle' }); }, 4000);
      }
    };
    addEventListener('keydown', onKey, true);
    return () => removeEventListener('keydown', onKey, true);
  }, [go, openBook, queueToast, still, update]);

  useEffect(() => {
    document.documentElement.lang = st.lang;
    document.title = (cur && cur !== 'begin' ? `${PAGES[cur][st.lang].t} \u00b7 ` : '') + t.title;
  }, [cur, st.lang, t.title]);

  useEffect(() => {
    if (drawer) { lastFocus.current = document.activeElement; document.getElementById('drawer')?.focus(); }
    else lastFocus.current?.focus?.();
  }, [drawer]);

  const enterSecret = () => {
    setDrawer(false);
    if (phaseRef.current === 'closed') { phaseRef.current = 'open'; setPhase('open'); setHash('nook'); show('nook'); }
    else go('nook');
  };

  /* which page sits where while a leaf is turning */
  const fwd = flip?.dir !== 'back';
  const shown = cur || (!mobile ? 'begin' : null);
  const leftKey = flip && !mobile && fwd ? flip.prev : shown;
  const rightKey = flip && !mobile && !fwd ? flip.prev : shown;
  const busy = () => busyRef.current;
  const rightProps = { st, update, canBack: trail.current.length > 0, go, back, restart, busy };
  const anim = phase !== 'closed' && revealOn;

  const leftPage = (k, extra = '') => k && (
    <section className={`pg L ${extra}${anim ? ' reveal' : ''}`} key={`L-${k}-${st.lang}`} data-n={pageNumber(k)[0]} aria-hidden="true"><LeftContent k={k} st={st} /></section>
  );
  const rightPage = (k, extra = '', id) => k && (
    <section className={`pg R ${extra}${anim ? ' reveal' : ''}`} id={id} key={`R-${k}-${st.lang}`} data-n={pageNumber(k)[1]}>
      {mobile && <div className="head"><LeftContent k={k} st={st} /></div>}
      <RightContent k={k} {...rightProps} />
    </section>
  );

  let leaf = null;
  if (flip) {
    const fc = mobile || fwd ? 'R' : 'L', bc = mobile ? 'R' : fwd ? 'L' : 'R';
    const front = mobile ? <><div className="head"><LeftContent k={flip.prev} st={st} /></div><RightContent k={flip.prev} {...rightProps} /></>
      : fwd ? <RightContent k={flip.prev} {...rightProps} /> : <LeftContent k={flip.prev} st={st} />;
    const backFace = mobile ? null : fwd ? <LeftContent k={cur} st={st} /> : <RightContent k={cur} {...rightProps} />;
    leaf = <Leaf key={`${flip.prev}-${cur}`} dir={flip.dir} mobile={mobile} front={front} back={backFace} frontClass={fc} backClass={bc} onDone={landed} />;
  }
  const spreadOpen = cur === 'nook' && isFull(st) && phase !== 'closed';

  return (
    <>
      <Motes />
      <header>
        <a className="brand" href="#begin" aria-label="Simon Acosta Torres">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 7c5-2 9-1 13 2 4-3 8-4 13-2v19c-5-2-9-1-13 2-4-3-8-4-13-2z" fill="#ff5a6e" /><path d="M16 9v19" stroke="#2b1f6b" strokeWidth="2" /></svg>
          <span>Simon Acosta Torres</span>
        </a>
        <div className="tools">
          <div className="lang" role="group" aria-label="Language / Idioma">
            {['en', 'es'].map(l => (
              <button key={l} aria-pressed={st.lang === l} onClick={() => !busyRef.current && update(s => ({ ...s, lang: l }))}>{l.toUpperCase()}</button>
            ))}
          </div>
          <button className="pill tldr" aria-haspopup="dialog" onClick={() => setSummary(true)}>{t.tldr}</button>
          <button className="pill" aria-haspopup="dialog" aria-controls="drawer" onClick={() => setDrawer(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
            {t.satchel} <b>{st.items.length}</b>
          </button>
        </div>
      </header>
      <div className="prog" aria-hidden="true"><span style={{ width: `${st.seen.filter(k => !PAGES[k].secret).length / (Object.keys(PAGES).length - 1) * 100}%` }} /></div>

      <main>
        <div ref={bookRef} className={`book${phase === 'closed' ? ' closed' : ''}${phase === 'opening' ? ' opening' : ''}`}>
          {spreadOpen ? (
            <section className="pg spread" id="R" key="spread">
              <Suspense fallback={<div className="spread-wait">{'\u2731'}</div>}>
                <Study3D st={st} update={update} lang={st.lang} onLeave={() => (trail.current.length ? back() : go('contact'))} still={still} />
              </Suspense>
            </section>
          ) : <>
            {leftPage(leftKey) || <section className="pg L" aria-hidden="true" />}
            {(phase === 'closed' && mobile) ? <section className="pg R" id="R" /> : rightPage(rightKey, '', 'R')}
          </>}
          {leaf}
          {phase !== 'open' && (
            <div className="cover" style={coverH ? { height: coverH } : null}>
              <div className="face front" onClick={e => { if (!e.target.closest('.hurry')) startReading(); }}>
                <div>
                  <small>{t.coverSmall}</small>
                  <h1>{t.coverTitle}</h1>
                  <p>{t.coverText}</p>
                  <ul className="facts-row">{t.facts.map(f => <li key={f}>{f}</li>)}</ul>
                </div>
                <div className="cover-actions">
                <button type="button" className="open-btn">
                  {t.open} <span className="arrow" aria-hidden="true">{'\u2192'}</span>
                </button>
                <button type="button" className="hurry" onClick={() => setSummary(true)}>{t.hurry}</button>
                </div>
                <p className="ai-badge"><span aria-hidden="true">{'\u2726'}</span> {t.aiBadge[0]} <small>{t.aiBadge[1]}</small></p>
                <div className="art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: OBJ_ART.cover }} />
              </div>
              <div className="face back" aria-hidden="true"><span>{t.endpaper}</span></div>
            </div>
          )}
        </div>
      </main>
      <footer>{t.footer} · <button className="linkish" onClick={() => setSummary(true)}>{t.tldr}</button> · <a href={LINKEDIN} rel="noopener" target="_blank">LinkedIn</a></footer>

      <div className={`scrim${drawer ? ' on' : ''}`} onClick={() => setDrawer(false)} />
      <aside className={`drawer${drawer ? ' on' : ''}`} id="drawer" role="dialog" aria-modal="true" aria-labelledby="dT" tabIndex={-1} inert={!drawer}>
        <button className="x" aria-label={t.close} onClick={() => setDrawer(false)}>×</button>
        <h3 id="dT">{t.satchelTitle}</h3>
        <p>{isFull(st) ? t.satchelDone : t.satchelText}</p>
        <SatchelList st={st} />
        {isFull(st) && <button className="secret-btn" onClick={enterSecret}>{'\u2731'} {t.enterSecret}</button>}
      </aside>
      <div className={`scrim${summary ? ' on' : ''}`} onClick={() => setSummary(false)} />
      <div className={`sheet${summary ? ' on' : ''}`} role="dialog" aria-modal="true" aria-labelledby="sT" inert={!summary}>
        <button className="x" aria-label={t.summary.close} onClick={() => setSummary(false)}>×</button>
        <h3 id="sT">{t.summary.title}</h3>
        <p className="sheet-lead">{t.summary.lead}</p>
        <dl>{t.summary.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="sheet-actions">
          <a className="open-btn dark" href={LINKEDIN} target="_blank" rel="noopener">{t.summary.contact}</a>
          <button className="ghost" onClick={() => { setSummary(false); startReading(); }}>{t.summary.start}</button>
        </div>
      </div>
      <div className={`konami ${kona.state}`} aria-hidden="true">
        {KONAMI.slice(0, kona.n).map((k, i) => <kbd key={i}>{k.g}</kbd>)}
      </div>
      <div className={`toast${toast?.on ? ' on' : ''}`} role="status">
        <i>{toast?.g}</i><span dangerouslySetInnerHTML={{ __html: toast?.html || '' }} />
      </div>
    </>
  );
}
