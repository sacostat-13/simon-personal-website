import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BOSS_HP, HEROES, MAGIC, SKILLS, WEAKNESS, canTarget, canUse, newBattle, takeTurn } from './engine.js';
import { createScene } from './scene.js';
import { BATTLE, NAMES } from './text.js';
import './battle.scss';

/* The game on the study's TV: a turn-based fight against Scope Creep.
   engine.js decides what happens, scene.js draws it, and this file runs the
   menus and plays each turn's events one after another. */

const COLORS = { attack: '#bfe3ff', dmg: '#ffffff', crit: '#ffcf4d', weak: '#8fe3ff', heal: '#9bffd0', hurt: '#ff9fb0' };
const IMPACT = { attack: 260, smite: 320, fire: 330, thunder: 200, ice: 260, claw: 280, sweep: 260, avalanche: 700 };

export default function Battle({ lang, still, onExit }) {
  const t = BATTLE[lang];
  const canvasRef = useRef(null), rootRef = useRef(null), scene = useRef(null);
  const [game, setGame] = useState(newBattle);       // the rules' state
  const [view, setView] = useState(game);            // what the screen shows so far
  const [phase, setPhase] = useState('intro');       // intro, menu, busy, over
  const [menu, setMenu] = useState({ at: 'root' });  // root, magic, or target + skill
  const [say, setSay] = useState({ k: 'intro' });    // kept as data so it follows the language
  const [weakFound, setWeakFound] = useState(false);
  const run = useRef(0); // bumping it cancels whatever is still playing
  const busy = useRef(true);
  const hero = game.heroes[game.turn], who = hero.id;

  const wait = ms => new Promise(r => setTimeout(r, ms));

  const start = useCallback(async () => {
    const id = ++run.current, fresh = newBattle();
    busy.current = true;
    scene.current?.clear();
    setGame(fresh); setView(fresh); setMenu({ at: 'root' }); setSay({ k: 'intro' }); setPhase('intro');
    await wait(still ? 900 : 1700);
    if (run.current !== id) return;
    busy.current = false; setSay({ k: 'turn' }); setPhase('menu');
  }, [still]);

  useEffect(() => {
    scene.current = createScene(canvasRef.current, still);
    start();
    return () => { run.current++; scene.current.destroy(); scene.current = null; };
  }, [start, still]);

  useEffect(() => {
    scene.current?.setView({ ...view, turn: phase === 'menu' ? game.turn : -1, over: phase === 'over' ? game.over : null });
  }, [view, phase, game]);

  /* one event on screen: move, land the hit, show the numbers */
  async function play(e, words) {
    const s = scene.current, fx = (...a) => s.play(...a);
    const num = (target, n, color, delay, sign = '') => fx('num', { who: target, text: `${sign}${n}`, color }, delay);
    const commit = () => setView(e.after);
    setSay({ k: 'event', e });
    if (e.t === 'hitBoss') {
      const at = still ? 80 : IMPACT[e.move] + 120;
      fx('step', { who: e.who });
      if (e.move === 'attack') fx('slash', { color: COLORS.attack }, 200); else fx(e.move, { from: e.who }, 120);
      fx('hitBoss', { who: 'boss' }, at);
      num('boss', e.n, e.crit ? COLORS.crit : e.weak ? COLORS.weak : COLORS.dmg, at);
      if (e.crit || e.weak) fx('word', { who: 'boss', text: e.crit ? words.crit : words.weak, color: e.crit ? COLORS.crit : COLORS.weak }, at);
      await wait(at); commit(); if (e.weak) setWeakFound(true);
      await wait(e.move === 'attack' ? 800 : 950);
    } else if (e.t === 'defend') {
      commit(); (e.who === 0 ? e.after.heroes.map((h, i) => i).filter(i => e.after.heroes[i].hp > 0) : [e.who]).forEach(i => fx('guard', { who: i }));
      await wait(850);
    } else if (e.t === 'heal') {
      fx('step', { who: e.who });
      e.list.forEach(({ i, n }) => { fx('heal', { who: i }, 180); num(i, n, COLORS.heal, 300, '+'); });
      await wait(320); commit(); await wait(850);
    } else if (e.t === 'revive') {
      fx('step', { who: e.who }); fx('revive', { who: e.target }, 150);
      await wait(450); commit(); await wait(800);
    } else if (e.t === 'charge') {
      commit(); await wait(1500);
    } else if (e.t === 'bossHit') {
      const at = still ? 80 : IMPACT[e.move];
      fx('lunge');
      if (e.move === 'claw') fx('claw', { who: e.list[0].i }, 180); else fx(e.move, {}, 60);
      e.list.forEach(({ i, n }) => { fx('hitHero', { who: i }, at); num(i, n, COLORS.hurt, at); });
      await wait(at); commit(); await wait(e.move === 'avalanche' ? 1250 : 1150);
    }
  }

  async function act(action) {
    if (busy.current) return;
    busy.current = true;
    const id = run.current, { state, events } = takeTurn(game, action);
    setPhase('busy'); setMenu({ at: 'root' });
    for (const e of events) {
      await play(e, t);
      if (run.current !== id) return;
    }
    setGame(state); setView(state);
    if (state.over) { setPhase('over'); return; }
    busy.current = false; setSay({ k: 'turn' }); setPhase('menu');
  }

  /* the four buttons of the current menu */
  const root = () => setMenu({ at: 'root' });
  let options;
  if (menu.at === 'magic') {
    options = MAGIC[who].map(k => {
      const s = SKILLS[k], enough = hero.mp >= s.cost;
      const ok = canUse(game, k) && (!s.target || game.heroes.some((h, n) => canTarget(game, k, n)));
      return {
        key: k, cls: k, label: t.skills[k][0], cost: s.cost, off: !ok,
        note: !enough ? t.noMp : !ok ? t.noTarget : k === WEAKNESS && weakFound ? t.weakNote : t.skills[k][1],
        go: () => (s.target === 'ally' || s.target === 'fallen' ? setMenu({ at: 'target', skill: k }) : act({ type: 'magic', skill: k }))
      };
    });
  } else if (menu.at === 'target') {
    options = game.heroes.map((h, i) => ({
      key: h.id, cls: h.id, label: NAMES[h.id], note: `${h.hp}/${HEROES[i].hp} ${t.hp}`, off: !canTarget(game, menu.skill, i),
      go: () => act({ type: 'magic', skill: menu.skill, target: i })
    }));
  } else {
    options = [
      { key: 'attack', cls: 'attack', label: t.attack, note: t.attackNote, go: () => act({ type: 'attack' }) },
      { key: 'magic', cls: 'magic', label: t.magic, note: t.magicNote, go: () => setMenu({ at: 'magic' }) },
      { key: 'defend', cls: 'defend', label: t.defend, note: t.defendNote[who], go: () => act({ type: 'defend' }) },
      { key: 'run', cls: 'run', label: t.run, note: t.runNote, always: true, go: onExit }
    ];
  }
  if (menu.at !== 'root') options.push({ key: 'back', cls: 'run', label: t.back, note: '', go: menu.at === 'target' ? () => setMenu({ at: 'magic' }) : root });

  /* put the focus on the first usable button whenever a new menu shows up */
  const menuKey = `${phase}-${menu.at}-${game.turn}-${game.round}`;
  useLayoutEffect(() => {
    if (phase !== 'menu' && phase !== 'over') return;
    rootRef.current?.querySelector('[data-cmd]:not([aria-disabled=true])')?.focus({ preventScroll: true });
  }, [menuKey, phase]);

  /* keyboard: arrows move, 1-4 pick, Escape or Backspace goes back. Caught
     before the book's own shortcuts, which would turn the page. */
  const keys = useRef(null);
  keys.current = e => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.drawer.on,.sheet.on')) return;
    const list = [...rootRef.current.querySelectorAll('[data-cmd]')], at = list.indexOf(document.activeElement);
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 }[e.key];
    if (/^[1-4]$/.test(e.key)) list[e.key - 1]?.click();
    else if (step) { const n = list[at < 0 ? 0 : at + step] || (list.length < 4 && list[at + Math.sign(step)]); n && n.focus({ preventScroll: true }); }
    else if (e.key === 'Escape' || e.key === 'Backspace') { if (phase === 'menu' && menu.at !== 'root') options[options.length - 1].go(); else if (e.key === 'Escape') onExit(); }
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  useEffect(() => {
    const on = e => keys.current(e);
    addEventListener('keydown', on, true);
    return () => removeEventListener('keydown', on, true);
  }, []);

  const line = () => {
    if (say.k === 'intro') return t.intro;
    if (say.k === 'turn') return menu.at === 'magic' ? t.pickSpell(NAMES[who]) : menu.at === 'target' ? t.choose(t.skills[menu.skill][0]) : t.turn(NAMES[who]);
    const e = say.e, w = NAMES[HEROES[e.who]?.id], nm = i => NAMES[HEROES[i].id];
    if (e.t === 'hitBoss') return t.said[e.move](w, e.n) + (e.crit ? t.said.crit : '');
    if (e.t === 'defend') return e.who === 0 ? t.said.cover(w) : t.said.defend(w);
    if (e.t === 'heal') return t.said[e.move](w);
    if (e.t === 'revive') return t.said.revive(w, nm(e.target));
    if (e.t === 'charge') return t.said.charge();
    if (e.t === 'bossHit') {
      if (e.move !== 'claw') return t.said[e.move]();
      return e.covered !== null ? t.said.covered(nm(e.covered), e.list[0].n) : t.said.claw(nm(e.list[0].i), e.list[0].n);
    }
    return '';
  };

  const over = phase === 'over' ? game.over : null;
  return (
    <div className={`battle${still ? ' still' : ''}`} ref={rootRef} role="dialog" aria-label={t.label}>
      <div className="bt-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="bt-boss">
          <b>{t.boss}</b>
          <div className="bt-bar big" role="img" aria-label={`${t.boss}: ${view.boss.hp}/${BOSS_HP} ${t.hp}`}><i style={{ transform: `scaleX(${view.boss.hp / BOSS_HP})` }} /></div>
          <span>{view.boss.hp}/{BOSS_HP}</span>
        </div>
        <p className={`bt-warn${view.boss.charging && !over ? ' on' : ''}`} aria-live="assertive">{view.boss.charging && !over ? t.warn : ''}</p>
        {over && (
          <div className={`bt-over ${over}`}>
            <h3>{t[over]}</h3>
            <p role="status">{over === 'win' ? t.winText(game.round) : t.loseText}</p>
            {over === 'lose' && <p className="tip">{t.loseTip}</p>}
            <div>
              <button data-cmd className="bt-again" onClick={start}>{t.again}</button>
              <button data-cmd className="bt-leave" onClick={onExit}>{t.leave}</button>
            </div>
          </div>
        )}
      </div>
      <div className="bt-hud" inert={!!over}>
        <p className="bt-say" aria-live="polite">{over ? '' : line()}</p>
        <div className="bt-cmds" role="group" aria-label={phase === 'menu' ? line() : t.label}>
          {options.map((o, i) => {
            const off = !o.always && (o.off || phase !== 'menu');
            return (
              <button key={o.key} data-cmd={over ? undefined : ''} className={`bt-cmd ${o.cls}`} aria-disabled={off} style={o.key === 'back' ? { gridArea: '2 / 2' } : null} onClick={() => !off && o.go()}>
                <span className="k" aria-hidden="true">{i + 1}</span>
                <span className="l">{o.label}{o.cost && <em>{o.cost} {t.mp}</em>}</span>
                {o.note && <small>{o.note}</small>}
              </button>
            );
          })}
        </div>
        <ul className="bt-party" aria-label={t.party}>
          {view.heroes.map((h, i) => {
            const max = HEROES[i], dead = h.hp <= 0;
            return (
              <li key={h.id} className={`${phase === 'menu' && i === game.turn ? 'now' : ''}${dead ? ' dead' : ''}`}>
                <b>{NAMES[h.id]}</b>
                <small>{dead ? (h.id === 'simon' && t.downM) || t.down : h.defend ? t.guard : t.roles[h.id]}</small>
                <span className="hp"><span className="bt-bar"><i className={h.hp / max.hp < .3 ? 'low' : ''} style={{ transform: `scaleX(${h.hp / max.hp})` }} /></span>{h.hp}<em> {t.hp}</em></span>
                <span className="mp"><span className="bt-bar blue"><i style={{ transform: `scaleX(${h.mp / max.mp})` }} /></span>{h.mp}<em> {t.mp}</em></span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
