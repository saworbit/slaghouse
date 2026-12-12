// Wreckage checks for slaghouse.html (TUNE.DEBRIS in src/config.js). Load harness.js first.
// WK.check() stages each rule beside the player in ARENA 01:
//   - gibs: the same seeded burst kill throws more chunks with DEBRIS.gibs at 2 than at 1
//   - tile: a rocket blast hands blastTiles its tile damage times DEBRIS.tile
//   - chain: a blast sets off a drum DEBRIS.chain px past its old reach, and not one 8 px further out
//   - shrapnel: a chunk of a body thrown at a foe faster than DEBRIS.speed hurts it once for DEBRIS.shrapnel and is spent; a
//     second chunk inside DEBRIS.gap does nothing; a slow chunk does nothing; scenery debris does nothing. The
//     chunks start beside the foe with their age and last speed set: ARENA 01 has too little clear floor there
// Each line fails if its rule is taken out. Not checked: DEBRIS.arm (the chunks start armed), the tractor's spent
// chunk, the reach to gas cans, and the size of the chunk pool. It returns { fails, notes }.
window.WK = (() => {
  const WK = {};
  WK.check = () => {
    const fails = [], notes = [], W = TUNE.DEBRIS, keep = Object.assign({}, W);
    const g = T.setup(0);
    const pb = g.player.body, px = Math.floor(pb.center.x / TS), py = Math.floor((pb.bottom - 2) / TS);
    T.tp(px, py); pb.setVelocity(0, 0); T.run(200);
    const want = (ok, what) => { if (!ok) fails.push(what); else notes.push(what.split(':')[0] + ': ok'); };
    g.standStill = () => {};
    const foe = d => {
      const e = g.spawnEnemy('grunt', px + d, py);
      e.def = Object.assign(Object.create(e.def), { update: 'standStill' });
      T.run(1200);
      return e;
    };
    const live = () => g.gibList.filter(q => q.active).length;
    const clearGibs = () => { for (const q of g.gibList) if (q.active) q.disableBody(true, true); };
    const r0 = Math.random;
    try {
      const burst = k => { W.gibs = k; clearGibs(); const e = foe(4); T.seed(5); g.damageEnemy(e, 9999, 1, 0, 'bullet'); const n = live(); Math.random = r0; T.run(400); return n; };
      const n1 = burst(1), n2 = burst(2);
      W.gibs = keep.gibs;
      want(n2 >= n1 + 10, `gibs: want at least 10 more chunks at DEBRIS.gibs 2 than at 1, got ${n1} and ${n2}`);
      clearGibs();

      // the chunks first: the blasts below can leave fire that hurts the foe on its own
      const e = foe(4), b = e.body, hp0 = e.hp;
      // a chunk beside the foe, already in flight for a second, with the speed it had the frame before
      const lob = v => { const q = g.spawnGib('g_chunk', b.left - 2, b.center.y, v, 0); q.spent = false; q.age = 1; q.prevV = v; T.run(17); return q; };
      const off = q => q.disableBody(true, true);                         // one chunk in play at a time: a loose one could bounce back in
      const slow = lob(W.speed - 30), hpSlow = e.hp, slowSpent = slow.spent; off(slow);
      const q1 = lob(W.speed + 30), hp1 = e.hp, spent1 = q1.spent; off(q1);
      const q2 = lob(W.speed + 30), hp2 = e.hp, spent2 = q2.spent; off(q2);
      want(hpSlow === hp0 && !slowSpent, `shrapnel: want a slow chunk to do nothing, got ${hp0 - hpSlow} damage`);
      want(hp1 < hp0 && hp0 - hp1 <= W.shrapnel * 2 && spent1, `shrapnel: want a fast chunk to do about ${W.shrapnel} once and be spent, got ${hp0 - hp1} damage, spent ${spent1}`);
      T.run(700);
      const q3 = g.spawnGib('g_shard', b.left - 2, b.center.y, W.speed + 30, 0, 'metal'); q3.age = 1; q3.prevV = W.speed + 30; T.run(17);
      want(e.hp === hp2 && q3.spent, `shrapnel: want scenery debris to do nothing, got ${hp2 - e.hp} damage`);
      want(hp2 === hp1 && !spent2, `shrapnel: want a second chunk inside ${W.gap} ms to do nothing, got ${hp1 - hp2} damage`);
      e.alive = false; e.disableBody(true, true); clearGibs(); T.run(300);

      const blastTiles = g.blastTiles; let got = null;
      g.blastTiles = (x, y, R, dmg) => { got = dmg; };
      g.explode(pb.center.x + 200, pb.center.y - 40, TUNE.ROCKET);
      g.blastTiles = blastTiles;
      want(got === TUNE.ROCKET.maxDamage * W.tile && W.tile > 1, `tile: want blastTiles handed ${TUNE.ROCKET.maxDamage} x ${W.tile}, got ${got}`);
      T.run(600);

      const k = g.barrelList.find(q => q.active);
      if (!k) fails.push('fixture: no drum in ARENA 01');
      else {
        const damageBarrel = g.damageBarrel; let hit = 0;
        g.damageBarrel = function (q, ...a) { if (q === k) hit++; };
        const R = TUNE.ROCKET.radius;
        g.blastTiles = () => {};
        g.explode(k.x + R + 6 + W.chain + 8, k.y, TUNE.ROCKET); const far = hit;
        g.explode(k.x + R + 6 + W.chain - 2, k.y, TUNE.ROCKET); const near = hit - far;
        g.damageBarrel = damageBarrel; g.blastTiles = blastTiles;
        want(far === 0 && near === 1 && W.chain > 0, `chain: want a drum ${W.chain - 2} px past the old reach set off and one ${W.chain + 8} px past it left alone, got ${near} and ${far}`);
        T.run(600);
      }

    } finally { Object.assign(W, keep); Math.random = r0; }
    return { fails: [...fails, ...T.errs], notes };
  };
  return WK;
})();
