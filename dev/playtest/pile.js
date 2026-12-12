// Pile checks for slaghouse.html (TUNE.PILE in src/config.js, DRY_COLS for kills that spill no red). Load harness.js first.
// PI.check() stages each rule in ARENA 01:
//   - chunk: a chunk of meat lasts PILE.chunk times its old 7 to 10 seconds; a shell casing lasts as before
//   - bodies: twelve clean kills leave twelve corpses that are not fading; with PILE.bodies at 3, no more than four
//   - oil: a machine that dies leaves one oil slick PILE.oil px wide or less for PILE.oilT seconds; you are not slowed
//     in it, and you are in tar; fire lights it; with PILE.oil at 0 there is none
//   - drums: every arena has PILE.drums more drums than its six, each in an open cell over a floor, 6 tiles or more
//     from the others, and ARENA 01 stands all nine up
//   - dry kills: a kill by fire, current, cold or acid throws none of the game's red, and a bullet kill does
// Each line fails if its rule is taken out. Not checked: that a corpse past the cap fades oldest first, a chunk of
// metal's life, and the oil of a machine that dies in the air. It returns { fails, notes }.
window.PI = (() => {
  const PI = {};
  PI.check = () => {
    const fails = [], notes = [], P = TUNE.PILE, keep = Object.assign({}, P);
    const g = T.setup(0);
    const pb = g.player.body, px = Math.floor(pb.center.x / TS), py = Math.floor((pb.bottom - 2) / TS);
    const want = (ok, what) => { if (!ok) fails.push(what); else notes.push(what.split(':')[0] + ': ok'); };
    g.standStill = () => {};
    const foe = (kind, cx) => { const e = g.spawnEnemy(kind, cx, py); e.def = Object.assign(Object.create(e.def), { update: 'standStill' }); T.run(1200); return e; };
    const clearBodies = () => { for (const rd of g.ragdolls.slice()) g.removeRag(rd); };
    try {
      T.tp(24, py); pb.setVelocity(0, 0); T.run(200);                    // clear floor from column 30 to the block at 38

      const meat = g.spawnGib('g_chunk', pb.center.x, pb.center.y - 30, 0, 0), shell = g.spawnGib('g_chunk', pb.center.x, pb.center.y - 30, 0, 0, 'shell');
      want(meat.ttl >= 7 * P.chunk && meat.ttl <= 10 * P.chunk && P.chunk > 1 && shell.ttl <= 3.5, `chunk: want meat to last ${7 * P.chunk} to ${10 * P.chunk} s and a casing 3.5 s at most, got ${meat.ttl.toFixed(1)} and ${shell.ttl.toFixed(1)}`);
      meat.disableBody(true, true); shell.disableBody(true, true);

      const pileUp = cap => { P.bodies = cap; clearBodies(); for (let i = 0; i < 12; i++) { const e = foe('grunt', 31 + (i % 6)); g.damageEnemy(e, e.hp + 1, 1, 0, 'nail'); T.run(100); } const n = g.ragdolls.filter(r => !r.fade).length; clearBodies(); return n; };
      const few = pileUp(3), many = pileUp(keep.bodies);
      P.bodies = keep.bodies;
      want(few <= 4 && many === 12 && keep.bodies > 10, `bodies: want twelve corpses to stay at PILE.bodies ${keep.bodies} and four at most at 3, got ${many} and ${few}`);
      T.run(500);

      const mech = Object.keys(ENEMY).find(k => ENEMY[k].mech && !ENEMY[k].tiny && !ENEMY[k].boss && !ENEMY[k].flier && !ENEMY[k].death);
      const wreck = () => { g.tars.length = 0; g.puddles.length = 0; const e = foe(mech, 33); g.damageEnemy(e, 9999, 1, 0, 'bullet'); T.run(100); return g.tars.slice(); };
      P.oil = 0; const none = wreck().length;
      P.oil = keep.oil; const slick = wreck(), S = slick[0];
      want(none === 0 && slick.length === 1 && S.oil && S.w <= P.oil && S.t <= P.oilT, `oil: want no slick at PILE.oil 0 and one of ${P.oil} px or less for ${P.oilT} s from a dead ${mech}, got ${none} and ${JSON.stringify(slick.map(q => [q.w | 0, q.oil, +q.t.toFixed(1)]))}`);
      if (S) {
        g.tarT = 0; pb.reset(S.x, S.y - 12); T.run(300); const inOil = g.tarT;
        S.oil = false; T.run(300); const inTar = g.tarT; S.oil = true;
        want(inOil === 0 && inTar > 0, `oil: want no slowing in oil and slowing in tar, got ${inOil} and ${inTar}`);
        T.tp(24, py); T.run(100);
        g.spawnFirePatch(S.x - 10, S.y - 4); T.run(600);
        want(!g.tars.includes(S) && g.puddles.some(q => q.fire && q.tar), 'oil: want fire to light the slick');
        g.puddles.length = 0; g.tars.length = 0;
      }

      const bad = [];
      for (const A of ARENAS) {
        const extra = A.barrels.slice(6);
        if (A.barrels.length !== 6 + P.drums) bad.push(`${A.name} has ${A.barrels.length} drums`);
        for (const [x, y] of extra) {
          if (A.grid[y][x] !== '.' || !/[#g=]/.test(A.grid[y + 1][x])) bad.push(`${A.name} drum at ${x},${y} is not in an open cell over a floor`);
          if (A.barrels.some(([qx, qy]) => (qx !== x || qy !== y) && Math.hypot(qx - x, (qy - y) * 2) < 6)) bad.push(`${A.name} drum at ${x},${y} is within 6 tiles of another`);
        }
      }
      const up = g.barrelList.filter(k => k.active).length;
      want(!bad.length && P.drums > 0 && up === 6 + P.drums, `drums: want ${6 + P.drums} in every arena, well placed, and all standing in ARENA 01 (${up}): ${bad.join('; ') || 'placed well'}`);

      const red = new Set(BLOOD_NUM), emit = g.fx.emit; let reds = 0;
      g.fx.emit = function (x, y, o) { if (o.cols.some(c => red.has(c)) || o.cols[0] === 0x8a1010) reds += o.n || 1; return emit.call(this, x, y, o); };
      try {
        const count = src => { const e = foe('grunt', 33); reds = 0; g.damageEnemy(e, 9999, 1, 0, src); T.run(600); const n = reds; clearBodies(); for (const q of g.gibList) if (q.active) q.disableBody(true, true); return n; };
        const wet = count('bullet'), dry = ['flame', 'arc', 'cryo', 'acid'].map(count);
        want(wet >= 20 && dry.every(n => n === 0), `dry kills: want red from a bullet kill (${wet}) and none from fire, current, cold or acid, got ${dry}`);
      } finally { g.fx.emit = emit; }
    } finally { Object.assign(P, keep); }
    return { fails: [...fails, ...T.errs], notes };
  };
  return PI;
})();
