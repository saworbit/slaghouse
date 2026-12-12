// Ruin checks for slaghouse.html (TUNE.RUIN in src/config.js). Load harness.js first.
// RU.check() stages each rule in ARENA 01:
//   - crate: a crate standing at the end of a burning patch burns through and leaves fire where it stood; with
//     RUIN.crate at 0 it stands
//   - drumFire: a drum that goes off leaves a burning patch under it; with RUIN.drumFire off it leaves none
//   - cave-in: a rocket blast under solid ceiling drops at least one block a moment later; a second blast inside
//     RUIN.caveGap drops none; a hostile blast drops none; a blast smaller than RUIN.caveR drops none
// Each line fails if its rule is taken out. Not checked: a crate under a patch (only one beside it), the fire going
// down a stack, how far the blocks spread, and what a block does when it lands (that is the old falling block).
// It returns { fails, notes }.
window.RU = (() => {
  const RU = {};
  RU.check = () => {
    const fails = [], notes = [], R = TUNE.RUIN, keep = Object.assign({}, R);
    const g = T.setup(0);
    for (const e of g.enemies.getChildren()) if (e.alive) { e.alive = false; e.disableBody(true, true); }
    const pb = g.player.body, px = Math.floor(pb.center.x / TS), py = Math.floor((pb.bottom - 2) / TS);
    T.tp(px, py); pb.setVelocity(0, 0); T.run(200);
    const want = (ok, what) => { if (!ok) fails.push(what); else notes.push(what.split(':')[0] + ': ok'); };
    const fires = (x, r) => g.puddles.filter(P => P.fire && Math.abs(P.x - x) < r).length;
    const r0 = Math.random;
    try {
      // a crate on the player's floor, three tiles off, with a patch burning on the tile before it
      let cx = null;
      for (const d of [3, -3, 4, -4, 5, -5, 6, 7, 8]) if (g.tileAt(px + d, py) === '.' && g.tileAt(px + d - Math.sign(d), py) === '.' && g.tileAt(px + d, py + 1) !== '.' && g.tileAt(px + d - Math.sign(d), py + 1) !== '.') { cx = px + d; break; }
      if (cx === null) fails.push('fixture: no clear floor for a crate beside the player in ARENA 01');
      else {
        const side = Math.sign(cx - px), fx = (cx - side) * TS + 8, fy = (py + 1) * TS;
        const stage = () => { g.puddles.length = 0; g.grid[py][cx] = 'x'; g.tileHp.delete(py * MAP_W + cx); g.puddles.push({ x: fx, y: fy, w: 16, t: 10, tick: 0.1, fire: true }); };
        R.crate = 0; stage(); T.run(4000);
        const stood = g.tileAt(cx, py) === 'x';
        R.crate = keep.crate; stage(); T.run(4000);
        const gone = g.tileAt(cx, py) === '.', left = fires(cx * TS + 8, 12);
        want(stood && gone && left >= 1, `crate: want it to stand at RUIN.crate 0 (${stood}), burn through at ${keep.crate} (${gone}) and leave fire where it stood (${left})`);
        g.grid[py][cx] = '.'; g.puddles.length = 0; T.run(300);
      }

      // a spot under solid ceiling, clear two tiles either side: the blast goes off one tile under it
      let spot = null;
      for (let ty = 2; ty < MAP_H - 2 && !spot; ty++) for (let tx = 3; tx < MAP_W - 3 && !spot; tx++) {
        let ok = Math.abs(tx - px) > 6;
        for (let d = -2; d <= 2 && ok; d++) ok = g.tileAt(tx + d, ty) === '.' && g.tileAt(tx + d, ty + 1) === '.' && g.tileAt(tx + d, ty - 1) === '#';
        if (ok) spot = [tx * TS + 8, ty * TS + 12];
      }
      if (!spot) fails.push('fixture: no clear spot under solid ceiling in ARENA 01');
      else {
        const blocks = () => g.fblockList.filter(f => f.active).length, wait = R.caveDelay + 60;
        const blast = W => { const n = blocks(); T.seed(5); g.explode(spot[0], spot[1], W); Math.random = r0; T.run(wait); return blocks() - n; };
        const tiles = g.blastTiles; g.blastTiles = () => {};
        g.hp = 100; g.caveT = 0;
        const small = blast(Object.assign({}, TUNE.ROCKET, { radius: R.caveR - 2 }));
        const foe = blast(Object.assign({}, TUNE.ROCKET, { enemy: true }));
        const first = blast(TUNE.ROCKET), second = blast(TUNE.ROCKET);
        g.blastTiles = tiles;
        want(small === 0 && foe === 0, `cave-in: want none from a blast under RUIN.caveR or from a hostile one, got ${small} and ${foe}`);
        want(first >= 1 && first <= R.caveN[1] && second === 0, `cave-in: want one to ${R.caveN[1]} blocks from a rocket under solid ceiling and none from a second inside ${R.caveGap} ms, got ${first} and ${second}`);
        T.run(2500);
      }

      const k = g.barrelList.find(q => q.active);
      if (!k) fails.push('fixture: no drum in ARENA 01');
      else {
        const explode = g.explode; g.explode = () => {};
        g.puddles.length = 0; R.drumFire = false; const x = k.x, y = k.y;
        g.explodeBarrel(k); const none = fires(x, 30);
        k.enableBody(true, x, y, true, true); R.drumFire = keep.drumFire;
        g.explodeBarrel(k); const some = fires(x, 30);
        g.explode = explode;
        want(none === 0 && some === 1, `drumFire: want no fire with it off and one burning patch under the drum with it on, got ${none} and ${some}`);
        g.puddles.length = 0;
      }
    } finally { Object.assign(R, keep); Math.random = r0; }
    return { fails: [...fails, ...T.errs], notes };
  };
  return RU;
})();
