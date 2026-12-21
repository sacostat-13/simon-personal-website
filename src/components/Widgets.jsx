import { useEffect, useState } from 'react';
import { STUDY, UI } from '../content.js';
import { OBJ_ART } from '../art.js';

/* The delivery ring on chapter 3: one step lights up at a time. */
export function Cycle({ labels, core }) {
  const [on, setOn] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setOn(i => (i + 1) % labels.length), 1100);
    return () => clearInterval(t);
  }, [labels.length]);
  return (
    <div className="cycle" aria-label={labels.join(', ').replace(/&amp;/g, '&')}>
      <div className="ring" />
      {labels.map((x, i) => (
        <b key={i} className={i === on ? 'on' : ''} style={{ '--a': `${i * 60}deg` }} dangerouslySetInnerHTML={{ __html: x }} />
      ))}
      <div className="core" dangerouslySetInnerHTML={{ __html: core }} />
    </div>
  );
}

/* The toolbelt: tap a tool to see where it was earned. */
export function Chips({ items, lang }) {
  const [sel, setSel] = useState(null);
  return (
    <>
      <div className="chips">
        {items.map(([n], i) => (
          <button key={i} className="chip" aria-pressed={sel === i} onClick={() => setSel(i)} dangerouslySetInnerHTML={{ __html: n }} />
        ))}
      </div>
      <p className="chipnote" aria-live="polite">{sel === null ? UI[lang].pickTool : items[sel][1].replace(/&amp;/g, '&')}</p>
    </>
  );
}

/* The secret study: every object in the room is clickable. */
export function Study({ st, update, lang }) {
  const t = UI[lang];
  const [sel, setSel] = useState(null);
  const [wig, setWig] = useState({ id: null, n: 0 });
  const seen = st.study || [];

  const pick = o => {
    const lampOff = o.id === 'lamp' ? !st.lampOff : st.lampOff;
    update(s => ({ ...s, lampOff, study: s.study.includes(o.id) ? s.study : [...s.study, o.id] }));
    setSel(o.id);
    setWig(w => ({ id: o.id, n: w.n + 1 }));
  };

  const obj = (o, children, style) => (
    <button
      key={o.id === wig.id ? `${o.id}-${wig.n}` : o.id}
      className={`obj ${o.kind}${seen.includes(o.id) ? ' seen' : ''}${o.id === wig.id ? ' wiggle' : ''}`}
      aria-pressed={sel === o.id}
      aria-label={o[lang][0]}
      style={style}
      onClick={() => pick(o)}
    >{children}</button>
  );
  const one = k => STUDY.find(o => o.kind === k);
  const art = k => <span className="pic" dangerouslySetInnerHTML={{ __html: OBJ_ART[k] }} />;

  const s = STUDY.find(o => o.id === sel);
  const text = s ? (s.id === 'lamp' && st.lampOff ? s[lang][2] : s[lang][1]) : null;
  const all = seen.length >= STUDY.length;

  return (
    <>
      <div className={`study${st.lampOff ? ' dark' : ''}`}>
        <div className="shelf">
          {STUDY.filter(o => o.kind === 'book').map(o => (
            obj(o, <span>{o[lang][0]}</span>, { '--c': o.c, '--h': `${o.h}px` })
          ))}
        </div>
        <div className="room">
          {obj(one('tv'), art('tv'))}
          <div className="carts">
            {STUDY.filter(o => o.kind === 'game').map(o => obj(o, o.tag, { '--c': o.c }))}
          </div>
          {obj(one('dragon'), art('dragon'))}
          {obj(one('gamebook'), art('gamebook'))}
          {obj(one('lamp'), art('lamp'))}
        </div>
        <div className="desk" />
      </div>
      <p className="scount">{t.studyCount} {seen.length}/{STUDY.length}</p>
      <div className="hobby swap" key={`${sel}-${wig.n}`} aria-live="polite">
        {s ? <><b>{s[lang][0]}</b>{text}{all && <em>{t.studyAll}</em>}</> : t.studyHint}
      </div>
    </>
  );
}
