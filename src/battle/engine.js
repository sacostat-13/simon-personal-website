/* Rules of the boss battle that plays on the study's TV. No drawing and no
   timers in here: every turn returns the next state plus the list of events
   that happened, and Battle.jsx plays those events on screen. */

export const BOSS_HP = 1000;
export const HEROES = [
  { id: 'simon', hp: 420, mp: 48, crit: .12 },
  { id: 'gaby', hp: 310, mp: 72, crit: .1 },
  { id: 'maya', hp: 260, mp: 72, crit: .18 }
];

/* Every ordinary hit on the boss lands between 60 and 120; criticals take the
   top end. Only Meteor Swarm, unlocked mid-fight, goes past that. */
const CRIT = [105, 120];
const ATTACK = [60, 90];
/* The boss is weak to one element at a time. Hitting it there does more damage,
   and makes the weakness jump to another element. */
export const ELEMENTS = ['fire', 'thunder', 'ice'];
const WEAK = [90, 104];
export const SKILLS = {
  smite: { cost: 12, dmg: [75, 100], crit: .2 },
  hands: { cost: 12, heal: 110, target: 'ally' },
  heal: { cost: 12, heal: 170, target: 'ally' },
  blessing: { cost: 20, heal: 90, target: 'party' },
  revive: { cost: 20, target: 'fallen' },
  fire: { cost: 12, dmg: [70, 90], crit: .25 },
  thunder: { cost: 12, dmg: [60, 85], crit: .45 },
  ice: { cost: 12, dmg: [66, 88], crit: .3 },
  // unlocked during the fight, see UNLOCKS
  wings: { cost: 0 },
  wounds: { cost: 14, dmg: [95, 112], crit: .3 },
  meteor: { cost: 30, dmg: [170, 220], crit: 0 }
};
/* What each hero has to do, and how many times, to earn their special power:
   Simon defends the party, Gaby attacks, Maya hits the boss's weakness. */
export const UNLOCK_AT = 2;
export const UNLOCKS = { simon: 'wings', gaby: 'wounds', maya: 'meteor' };
export const MAGIC = { simon: ['smite', 'hands', 'wings'], gaby: ['heal', 'blessing', 'revive', 'wounds'], maya: ['fire', 'thunder', 'ice', 'meteor'] };
const MP_BACK = 10; // attacking or defending recovers a little MP

const BOSS = { claw: [125, 165], sweep: [85, 110], avalanche: [230, 275] };
const BOSS_PLAN = ['claw', 'charge', 'avalanche', 'sweep'];
const ENRAGED_AT = .5; // below this the boss also claws while it charges

const between = ([a, b], rng) => Math.round(a + rng() * (b - a));

export function newBattle(rng = Math.random) {
  return {
    boss: { hp: BOSS_HP, charging: false, weak: ELEMENTS[Math.floor(rng() * ELEMENTS.length)] },
    heroes: HEROES.map(h => ({ id: h.id, hp: h.hp, mp: h.mp, defend: false, wings: false, deeds: 0 })),
    turn: 0, round: 1, plan: 0, over: null
  };
}

export const unlocked = (hero, skill) => UNLOCKS[hero.id] !== skill || hero.deeds >= UNLOCK_AT;

/* Can this hero use this skill right now? */
export function canUse(state, skill) {
  const s = SKILLS[skill], me = state.heroes[state.turn];
  if (me.mp < s.cost || !unlocked(me, skill)) return false;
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
  const deed = () => { // one step closer to this hero's special power
    if (++me.deeds === UNLOCK_AT && st.boss.hp > 0) emit({ t: 'unlock', who, skill: UNLOCKS[me.id] });
  };
  const heal = (i, n) => {
    const got = Math.min(n, HEROES[i].hp - st.heroes[i].hp);
    st.heroes[i].hp += got;
    return { i, n: got };
  };

  // once unlocked, Simon's Defend is Wings of Chaos (unless he asks for the plain one)
  if (action.type === 'defend' && !action.plain && me.id === 'simon' && unlocked(me, 'wings')) action = { type: 'magic', skill: 'wings' };

  if (action.type === 'attack') { recover(); strike(ATTACK, HEROES[who].crit, { move: 'attack' }); if (me.id === 'gaby') deed(); }
  else if (action.type === 'defend') { recover(); me.defend = true; emit({ t: 'defend', who }); if (me.id === 'simon') deed(); }
  else {
    const s = SKILLS[action.skill];
    me.mp -= s.cost;
    if (action.skill === 'wings') { recover(); me.defend = me.wings = true; emit({ t: 'wings', who }); }
    else if (s.dmg) {
      const weak = action.skill === st.boss.weak;
      strike(weak ? WEAK : s.dmg, s.crit, { move: action.skill, weak });
      if (weak && st.boss.hp > 0) {
        const others = ELEMENTS.filter(e => e !== action.skill);
        st.boss.weak = others[Math.floor(rng() * others.length)];
        emit({ t: 'shift', to: st.boss.weak });
        deed();
      }
    }
    else if (s.target === 'fallen') {
      const h = st.heroes[action.target];
      h.hp = Math.round(HEROES[action.target].hp / 2);
      emit({ t: 'revive', who, target: action.target });
    } else {
      const to = s.target === 'party' ? st.heroes.map((h, i) => i).filter(i => st.heroes[i].hp > 0) : [action.target];
      emit({ t: 'heal', who, move: action.skill, list: to.map(i => heal(i, s.heal)) });
    }
  }

  if (st.boss.hp <= 0) { st.over = 'win'; return { state: st, events }; }

  let next = who + 1;
  while (next < st.heroes.length && st.heroes[next].hp <= 0) next++;
  if (next < st.heroes.length) { st.turn = next; return { state: st, events }; }

  bossTurn(st, emit, rng);
  if (st.heroes.every(h => h.hp <= 0)) { st.over = 'lose'; return { state: st, events }; }
  st.round++;
  st.heroes.forEach(h => { h.defend = h.wings = false; });
  st.turn = st.heroes.findIndex(h => h.hp > 0);
  return { state: st, events };
}

function bossTurn(st, emit, rng) {
  const move = BOSS_PLAN[st.plan % BOSS_PLAN.length]; st.plan++;
  const alive = () => st.heroes.map((h, i) => i).filter(i => st.heroes[i].hp > 0);
  // Simon's guard covers everyone, not only himself
  const cover = st.heroes[0].hp > 0 && st.heroes[0].defend;
  // Wings of Chaos: Simon takes what everyone would have taken, halved by his
  // guard. An ally who defends as well makes their share lighter.
  const pull = (targets, move) => {
    const n = targets.reduce((sum, i) => sum + Math.round(between(BOSS[move], rng) * .5 * (i !== 0 && st.heroes[i].defend ? .5 : 1)), 0);
    const h = st.heroes[0];
    h.hp = Math.max(0, h.hp - n);
    emit({ t: 'bossHit', move, wings: true, covered: null, list: [{ i: 0, n, ko: h.hp <= 0, guarded: true }] });
  };
  const wings = st.heroes[0].hp > 0 && st.heroes[0].wings;
  const hurt = (i, range) => {
    const h = st.heroes[i];
    const n = Math.round(between(range, rng) * (h.defend ? .5 : 1) * (cover && i !== 0 ? .5 : 1));
    h.hp = Math.max(0, h.hp - n);
    return { i, n, ko: h.hp <= 0, guarded: h.defend || cover };
  };
  const claw = () => {
    if (wings) { pull([0], 'claw'); return; }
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
    if (wings) { pull(alive(), move); return; }
    const list = alive().map(i => hurt(i, BOSS[move]));
    emit({ t: 'bossHit', move, list });
  }
}
