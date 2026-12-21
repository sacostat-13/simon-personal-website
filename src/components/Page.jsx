import { useState } from 'react';
import { ART, ITEMS, ORDER, PAGES, UI } from '../content.js';
import { TOTAL, isFull } from '../state.js';
import { Chips, Cycle, Study } from './Widgets.jsx';

const html = h => ({ __html: h });
const LINKEDIN = 'https://www.linkedin.com/in/simonacostatorres';

export const pageNumber = k => (PAGES[k].secret ? ['', '\u2731'] : [ORDER.indexOf(k) * 2 + 1, ORDER.indexOf(k) * 2 + 2]);
const locked = (k, st) => PAGES[k].secret && !isFull(st);

/* stagger the reveal animation of a page's blocks */
const reveal = list => list.filter(Boolean).map((el, i) => ({ ...el, props: { ...el.props, style: { ...(el.props.style || {}), '--i': i } } }));

/* Left page: chapter, title, drawing and lede */
export function LeftContent({ k, st }) {
  const p = PAGES[k], c = p[st.lang];
  return reveal([
    <p key="ch" className="chap">{c.ch}</p>,
    <h2 key="t">{c.t}</h2>,
    p.art && <div key="a" className="vig" aria-hidden="true" dangerouslySetInnerHTML={html(ART[p.art])} />,
    c.lede && !locked(k, st) && <p key="l" className="lede">{c.lede}</p>
  ]);
}

function EndBody({ st, go }) {
  const t = UI[st.lang];
  const missed = ORDER.filter(k => !st.seen.includes(k) && k !== 'contact');
  return (
    <>
      <p className="end">{t.end}</p>
      <p>{t.endText}</p>
      <a className="link" href={LINKEDIN} target="_blank" rel="noopener">{t.linkedin}</a>
      <p className="small">linkedin.com/in/simonacostatorres</p>
      <div className="stat">
        <div><b>{st.seen.filter(k => ORDER.includes(k)).length}/{ORDER.length}</b>{t.pagesRead}</div>
        <div><b>{st.items.length}/{TOTAL}</b>{t.thingsFound}</div>
      </div>
      {missed.length ? (
        <>
          <h4 className="subhead">{t.missed}</h4>
          <div className="missed">{missed.map(k => <button key={k} className="ghost" onClick={() => go(k)}>{PAGES[k][st.lang].t}</button>)}</div>
        </>
      ) : <p dangerouslySetInnerHTML={html(t.allRead)} />}
      {isFull(st) && <p className="lock">{t.secretHint}</p>}
    </>
  );
}

/* Right page: story text, widgets and the choices */
export function RightContent({ k, st, update, canBack, go, back, restart, busy }) {
  const p = PAGES[k], c = p[st.lang], t = UI[st.lang];
  const [picked, setPicked] = useState(null);
  const [rolling, setRolling] = useState(null);

  let choices = (p.go || []).map((g, i) => ({ label: c.c[i], to: g }));
  if (p.end && isFull(st)) choices = [{ label: t.enterSecret, to: 'nook', cls: 'secret' }];

  const choose = (i, to) => {
    if (busy()) return;
    setPicked(i);
    setTimeout(() => go(to), matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 220);
  };
  const fate = () => {
    if (rolling !== null || busy()) return;
    const target = Math.floor(Math.random() * choices.length);
    let n = 0;
    setRolling(0);
    const iv = setInterval(() => setRolling(++n % choices.length), 110);
    setTimeout(() => { clearInterval(iv); setRolling(null); choose(target, choices[target].to); }, 900);
  };

  const body = p.end ? <EndBody st={st} go={go} />
    : locked(k, st) ? <p className="lock">{c.locked}</p>
    : <>
        {p[st.lang].cycle && <Cycle labels={c.cycle[0]} core={c.cycle[1]} />}
        <div dangerouslySetInnerHTML={html(c.body)} style={c.cycle ? { marginTop: 18 } : null} />
        {c.chips && <Chips items={c.chips} lang={st.lang} />}
        {p.secret && <Study st={st} update={update} lang={st.lang} />}
      </>;

  return reveal([
    <div key="txt" className="txt">{body}</div>,
    choices.length > 0 && (
      <div key="ch" className="choices">
        <h4>{t.whatDo}</h4>
        {choices.map((ch, i) => (
          <button key={ch.to} data-choice className={`choice ${ch.cls || ''}${picked === i ? ' picked' : ''}${rolling === i ? ' rolled' : ''}`} onClick={() => choose(i, ch.to)}>
            <span className="k">{i + 1}</span><span>{ch.label}</span><span className="seen">{st.seen.includes(ch.to) ? t.read : ''}</span>
          </button>
        ))}
      </div>
    ),
    <div key="row" className="row">
      {canBack && <button className="ghost" onClick={back}>{t.prev}</button>}
      {choices.length > 1 && <button className={`ghost${rolling !== null ? ' rolling' : ''}`} onClick={fate}><span className="die" aria-hidden="true">{'\u2684'}</span> {t.fate}</button>}
      {p.end && <button className="ghost" onClick={restart}>{t.restart}</button>}
    </div>
  ]);
}

export function SatchelList({ st }) {
  const t = UI[st.lang];
  return (
    <ul className="items">
      {Object.entries(ITEMS).map(([k, v]) => {
        const has = st.items.includes(k), [nm, d] = v[st.lang];
        return (
          <li key={k} className={has ? '' : 'no'}>
            <span className="ic">{has ? v.g : '?'}</span>
            <span><b>{has ? nm : t.notFound}</b><small>{has ? d : t.keepReading}</small></span>
          </li>
        );
      })}
    </ul>
  );
}
