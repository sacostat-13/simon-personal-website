/* Rules of the boss battle that plays on the study's TV. No drawing and no
   timers in here: every turn returns the next state plus the list of events
   that happened, and Battle.jsx plays those events on screen. */

export const BOSS_HP = 1000;
export const HEROES = [
  { id: 'simon', hp: 420, mp: 48, crit: .12 },
  { id: 'gaby', hp: 310, mp: 72, crit: .1 },
  { id: 'maya', hp: 260, mp: 72, crit: .18 }
];

/* Every hit on the boss lands between 60 and 120; criticals take the top end. */
const CRIT = [105, 120];
const ATTACK = [60, 90];
export const WEAKNESS = 'ice';
export const SKILLS = {
  smite: { cost: 12, dmg: [75, 100], crit: .2 },
  hands: { cost: 12, heal: 110, target: 'ally' },
  heal: { cost: 12, heal: 170, target: 'ally' },
  blessing: { cost: 20, heal: 90, target: 'party' },
  revive: { cost: 20, target: 'fallen' },
  fire: { cost: 12, dmg: [72, 95], crit: .25 },
  thunder: { cost: 12, dmg: [60, 90], crit: .45 },
  ice: { cost: 12, dmg: [88, 104], crit: .3 }
};
export const MAGIC = { simon: ['smite', 'hands'], gaby: ['heal', 'blessing', 'revive'], maya: ['fire', 'thunder', 'ice'] };
const MP_BACK = 10; // attacking or defending recovers a little MP

const BOSS = { claw: [125, 165], sweep: [85, 110], avalanche: [230, 275] };
const BOSS_PLAN = ['claw', 'charge', 'avalanche', 'sweep'];
const ENRAGED_AT = .5; // below this the boss also claws while it charges

const between = ([a, b], rng) => Math.round(a + rng() * (b - a));

export function newBattle() {
  return {
    boss: { hp: BOSS_HP, charging: false },
    heroes: HEROES.map(h => ({ id: h.id, hp: h.hp, mp: h.mp, defend: false })),
    turn: 0, round: 1, plan: 0, over: null
  };
}

export const maxOf = i => HEROES[i];

/* Can this hero use this skill right now? */
export function canUse(state, skill) {
  const s = SKILLS[skill];
  if (state.heroes[state.turn].mp < s.cost) return false;
  return s.target !== 'fallen' || state.heroes.some(h => h.hp <= 0);
}
export const canTarget = (state, skill, i) =>
  (SKILLS[skill].target === 'fallen' ? state.heroes[i].hp <= 0 : state.heroes[i].hp > 0 && state.heroes[i].hp < HEROES[i].hp);

/* action: { type: 'attack' | 'defend' } or { type: 'magic', skill, target } */
export function takeTurn(prev, action, rng = Math.random) {
  const st = structuredClone(prev), events = [], who = st.turn, me = st.heroes[who];
  const emit = e => events.push({ ...e, after: structuredClone({ boss: st.boss, heroes: st.heroes }) });
  const recover = () => { me.mp = Math.min(HEROES[who].mp, me.mp + MP_BACK); };
  const strike = (range, critChance, extra) => {
    const crit = rng() < critChance, n = between(crit ? CRIT : range, rng);
    st.boss.hp = Math.max(0, st.boss.hp - n);
    emit({ t: 'hitBoss', who, n, crit, ...extra });
  };
  const heal = (i, n) => {
    const got = Math.min(n, HEROES[i].hp - st.heroes[i].hp);
    st.heroes[i].hp += got;
    return { i, n: got };
  };

  if (action.type === 'attack') { recover(); strike(ATTACK, HEROES[who].crit, { move: 'attack' }); }
  else if (action.type === 'defend') { recover(); me.defend = true; emit({ t: 'defend', who }); }
  else {
    const s = SKILLS[action.skill];
    me.mp -= s.cost;
    if (s.dmg) strike(s.dmg, s.crit, { move: action.skill, weak: action.skill === WEAKNESS });
    else if (s.target === 'fallen') {
      const h = st.heroes[action.target];
      h.hp = Math.round(HEROES[action.target].hp / 2);
      emit({ t: 'revive', who, target: action.target });
    } else {
      const to = s.target === 'party' ? st.heroes.map((h, i) => i).filter(i => st.heroes[i].hp > 0) : [action.target];
      emit({ t: 'heal', who, move: action.skill, list: to.map(i => heal(i, s.heal)) });
    }
  }

  if (st.boss.hp <= 0) { st.over = 'win'; emit({ t: 'win' }); return { state: st, events }; }

  let next = who + 1;
  while (next < st.heroes.length && st.heroes[next].hp <= 0) next++;
  if (next < st.heroes.length) { st.turn = next; return { state: st, events }; }

  bossTurn(st, emit, rng);
  if (st.heroes.every(h => h.hp <= 0)) { st.over = 'lose'; emit({ t: 'lose' }); return { state: st, events }; }
  st.round++;
  st.heroes.forEach(h => { h.defend = false; });
  st.turn = st.heroes.findIndex(h => h.hp > 0);
  return { state: st, events };
}

function bossTurn(st, emit, rng) {
  const move = BOSS_PLAN[st.plan % BOSS_PLAN.length]; st.plan++;
  const alive = () => st.heroes.map((h, i) => i).filter(i => st.heroes[i].hp > 0);
  // Simon's guard covers everyone, not only himself
  const cover = st.heroes[0].hp > 0 && st.heroes[0].defend;
  const hurt = (i, range) => {
    const h = st.heroes[i];
    const n = Math.round(between(range, rng) * (h.defend ? .5 : 1) * (cover && i !== 0 ? .5 : 1));
    h.hp = Math.max(0, h.hp - n);
    return { i, n, ko: h.hp <= 0, guarded: h.defend || cover };
  };
  const claw = () => {
    const pool = alive(), aimed = pool[Math.floor(rng() * pool.length)];
    const target = cover ? 0 : aimed;
    emit({ t: 'bossHit', move: 'claw', covered: cover && aimed !== 0 ? aimed : null, list: [hurt(target, BOSS.claw)] });
  };
  if (move === 'claw') claw();
  else if (move === 'charge') {
    if (st.boss.hp < BOSS_HP * ENRAGED_AT) claw();
    if (!alive().length) return;
    st.boss.charging = true; emit({ t: 'charge' });
  } else {
    st.boss.charging = false;
    const list = alive().map(i => hurt(i, BOSS[move]));
    emit({ t: 'bossHit', move, list });
  }
}
