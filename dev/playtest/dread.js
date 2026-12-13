// Dread checks for slaghouse.html (TUNE.DREAD in src/config.js). Load harness.js first.
// DR.check() stages each rule in ARENA 01:
//   - run: a grunt beside one that bursts runs away from the player for DREAD.run seconds; one out of reach does not; with
//     DREAD.run at 0 none runs; a kill that leaves a whole corpse scares nobody
//   - slip: a grunt standing in an oil slick is stunned once and not again inside DREAD.slipGap; with DREAD.slip at 0
//     it is not stunned
//   - rail: a rail slug fired along a row of six crates takes DREAD.rail of them
// Each line fails if its rule is taken out. Not checked: who stands firm (bosses, fliers, elites, big foes), the drum
// and the cave-in as a cause, and the harder bite of the ripper, the quake and the cannon ball.
// It returns { fails, notes }.
window.DR = (() => {
  const DR = {};
  DR.check = () => {
    const fails = [], notes = [], R = TUNE.DREAD, keep = Object.assign({}, R);
    const g = T.setup(0); g.standStill = () => {};
    const wipe = () => { for (const e of g.enemies.getChildren()) if (e.alive) { e.alive = false; e.disableBody(true, true); } };
    const want = (ok, what) => { if (!ok) fails.push(what); else notes.push(what.split(':')[0] + ': ok'); };
    const foe = (tx, ty) => { const e = g.spawnEnemy('grunt', tx, ty); e.def = Object.assign(Object.create(e.def), { update: 'standStill' }); return e; };
    wipe(); T.tp(60, 24); g.player.body.setVelocity(0, 0); T.run(200);
    try {
      const stage = () => { wipe(); const a = foe(63, 24), b = foe(64, 24), c = foe(68, 24); T.run(1200); [a, b, c].forEach(e => { e.panicT = 0; }); return [a, b, c]; };
      let [a, b, c] = stage(); g.damageEnemy(a, 9999, 1, 0, 'rocket');
      const near = b.panicT, dir = b.panicDir, far = c.panicT;
      R.run = 0; [a, b, c] = stage(); g.damageEnemy(a, 9999, 1, 0, 'rocket'); const off = b.panicT; R.run = keep.run;
      [a, b, c] = stage(); g.damageEnemy(a, a.hp + 1, 1, 0, 'nail'); const whole = b.panicT;
      want(near === R.run && dir === 1 && far === 0 && off === 0 && whole === 0, `run: want the grunt beside a burst to run right for ${R.run} s, and none out of reach, at DREAD.run 0 or beside a whole corpse, got ${near} dir ${dir}, ${far}, ${off}, ${whole}`);

      const slick = () => { wipe(); g.tars.length = 0; const e = foe(63, 24); T.run(1200); e.stunT = 0; g.spawnTarPatch(e.body.center.x, e.body.bottom, 24, true); return e; };
      let e = slick(); T.run(100); const first = e.stunT > 0; T.run(900); const again = e.stunT > 0;
      R.slip = 0; e = slick(); T.run(100); const none = e.stunT > 0; R.slip = keep.slip;
      want(first && !again && !none, `slip: want a grunt in oil stunned once, not again inside ${R.slipGap} s, and not at all at DREAD.slip 0, got ${first}, ${again}, ${none}`);

      wipe(); g.tars.length = 0;
      T.run(300); const row = Math.floor(g.shoulder.y / TS), c0 = 62; for (let i = 0; i < 6; i++) { g.grid[row][c0 + i] = 'x'; g.tileHp.delete(row * MAP_W + c0 + i); }
      g.fireRail(g.time.now, g.shoulder.x, g.shoulder.y, 0, (c0 + 8) * TS, g.shoulder.y);
      let gone = 0; for (let i = 0; i < 6; i++) if (g.grid[row][c0 + i] === '.') gone++;
      for (let i = 0; i < 6; i++) g.grid[row][c0 + i] = '.';
      want(gone === R.rail, `rail: want a slug through ${R.rail} of six crates, got ${gone}`);
    } catch (err) { fails.push('dread check threw: ' + (err && err.stack || err)); }
    Object.assign(R, keep);
    return { fails, notes };
  };
  return DR;
})();
