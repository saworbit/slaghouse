// Cosmetic-layer checks for slaghouse.html (the pol* methods in src/game.js, #230). Load harness.js first.
// The seeded campaigns prove the layer changes nothing in play. PL.check() proves each effect still shows: it wraps
// polMark and cfx.emit, stages one cause at a time beside the player in ARENA 01, and looks for that effect's own
// marks and particles:
//   - a hit (polHit): an impact star and a white copy of the foe
//   - a kill (polKill): a shock ring, a white star and a spray of flecks
//   - a wind-up (polFoes): a glint and a red ring off the foe's head
//   - a blast near a floor (polBoom): two rings, grit, embers, and a ring of dust on the floor under it
//   - a foe under 35% health (polFoes): blood off a grunt
//   - a fifth chained kill, a weapon swap and a long fall (polUpdate): rings and twinkles round you, a glint off
//     the muzzle, wind lines
// Each line fails if the call that makes it is removed. It returns { fails, notes }.
window.PL = (() => {
  const PL = {};
  PL.check = () => {
    const fails = [], notes = [];
    const g = T.setup(0);
    for (const k of g.pickups || []) k.taken = true;                      // no medkit glints among the marks
    g.puddles.length = 0;                                                // and no fire embers among the particles
    const pb = g.player.body;
    T.tp(Math.floor(pb.center.x / TS), Math.floor((pb.bottom - 2) / TS)); pb.setVelocity(0, 0); T.run(200);
    let marks = [], bits = [];
    const polMark = g.polMark, emit = g.cfx.emit;
    g.polMark = function (k, x, y, a, col, s, dur, delay) { marks.push({ k, x, y, col, s, dur }); return polMark.call(this, k, x, y, a, col, s, dur, delay); };
    g.cfx.emit = function (x, y, o) { bits.push({ x, y, n: o.n, col: o.cols[0] }); return emit.call(this, x, y, o); };
    const clear = () => { marks = []; bits = []; };
    const mark = (k, col, s) => marks.filter(m => m.k === k && (col === undefined || m.col === col) && (s === undefined || m.s === s)).length;
    const bit = col => bits.filter(b => b.col === col).reduce((n, b) => n + b.n, 0);
    const want = (ok, what) => { if (!ok) fails.push(`${what} (marks ${JSON.stringify(marks.map(m => [m.k, m.col.toString(16), m.s]))}, particles ${JSON.stringify(bits.map(b => [b.n, b.col.toString(16)]))})`); else notes.push(what.split(':')[0] + ': shown'); };
    g.standStill = () => {};
    const foe = () => {                                                  // a grunt 4 tiles off on the player's floor that neither moves nor acts
      const e = g.spawnEnemy('grunt', Math.floor(pb.center.x / TS) + 4, Math.floor((pb.bottom - 2) / TS));
      e.def = Object.assign(Object.create(e.def), { update: 'standStill' });
      T.run(1200); clear();
      return e;
    };
    try {
      let e = foe();
      if (!e.alive || !g.cameras.main.worldView.contains(e.x, e.y)) return { fails: ['fixture: the grunt is not standing in view of the player'], notes };

      g.damageEnemy(e, 5, 1, 0, 'bullet');
      want(mark(0, g.polCol.star[0]) === 1 && g.polPops.some(p => p.on && p.e === e), 'a hit: want one impact star and a white copy of the foe');
      T.run(200); clear();

      e.ai = 'windup'; T.run(34);
      want(mark(4, 0xffffff, 4) === 1 && mark(1, 0xff5a3a) === 1, 'a wind-up: want a glint and a red ring off its head');
      e.ai = 'idle'; T.run(400); clear();

      e.hp = e.def.hp * 0.3; T.run(700);
      want(bit(0xc01818) >= 1, 'a foe under 35% health: want blood off it');
      clear();

      const ex = e.body.center.x, ey = e.body.center.y;                   // the killing hit draws polHit's star and ring as well
      g.damageEnemy(e, 9999, 1, 0, 'bullet');
      want(!e.alive && mark(1, g.polCol.ring[0], Math.max(e.def.fw, e.def.fh) * 0.7 + 5) === 1 && mark(0, 0xffffff, 2.2) === 1 && bit(0xffffff) >= 9 + 4, 'a kill: want a shock ring, a white star and a spray of flecks');
      T.run(600); clear();

      g.boomFx(ex, ey);
      want(mark(1, 0xffffff) === 1 && mark(1, 0xffa040) === 1 && mark(3, 0x8a8f98) === 1 && bit(0x5a544e) >= 1 && bit(0xffe080) >= 1 && bit(0x8a8f98) >= 1,
        'a blast near a floor: want two rings, grit, embers and a ring of dust on the floor under it');
      T.run(1500); clear();

      g.combo = 4; T.run(34); clear();
      g.combo = 5; g.comboUntil = g.time.now + 5000; T.run(34);
      want(mark(1, 0xffe46a) === 1 && mark(1, 0xffffff) === 1 && mark(4, 0xffe46a) === 5, 'a fifth chained kill: want two rings and five twinkles round you');
      T.run(600); clear();

      g.weapon = g.weaponSlots.find(w => w !== g.weapon) ?? (g.weapon + 1) % WEAPONS.length; T.run(34);
      want(mark(4, 0xffffff, 4) === 1, 'a weapon swap: want a glint off the muzzle');
      T.run(400); clear();

      pb.reset(pb.center.x, pb.center.y - 8 * TS); pb.setVelocity(0, 460); T.run(50);
      want(mark(2, 0xc8d8e8) >= 1, 'a long fall: want wind lines');
    } finally { g.polMark = polMark; g.cfx.emit = emit; }
    return { fails: [...fails, ...T.errs], notes };
  };
  return PL;
})();
