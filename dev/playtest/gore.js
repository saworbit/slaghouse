// Gore-layer checks for slaghouse.html (the gore* methods in src/game-world.js). Load harness.js first.
// The seeded campaigns prove the layer changes nothing in play. GO.check() proves each effect still shows and that
// none of it draws Math.random: it wraps cfx.emit and the gorePaint* methods, stages one cause at a time beside the
// player in ARENA 01, and looks for that effect's own particles, paint and lists:
//   - a hit (goreHit): blood out the far side of the foe
//   - a kill (goreKill): blood, bone chips, a haze, scraps of the body, a pool that spreads, and paint on the level
//   - a blast near a floor (goreBoom): rubble, burning debris, a scorch, a crack and a column of smoke
//   - a shot corpse (hitRagdoll), a corpse that bursts (goreBurst): blood out the far side; blood and scraps
//   - a headshot kill (goreKill): a jet off the neck
//   - a foe under 60% health on the move (goreUpdate): a trail
//   - a broken tile (goreTile), a bullet in a wall (goreImpact): rubble and chips
//   - a kill-cam (goreUpdate): a geyser off the last flesh kill
//   - losing health (goreUpdate): blood off the player
//   - standing in a fresh pool (goreUpdate): wet boots
//   - the player's death (goreUpdate): blood and scraps
// Each line fails if the call that makes it is removed. A broken prop, wall streaks, ceiling drips and floor smears
// are only reached by the direct calls in the last step. The last one calls every gore method and steps the layer
// for four seconds with Math.random counted: one draw fails it. It returns { fails, notes }.
window.GO = (() => {
  const GO = {};
  GO.check = () => {
    const fails = [], notes = [];
    const g = T.setup(0);
    for (const k of g.pickups || []) k.taken = true;
    g.puddles.length = 0;
    const pb = g.player.body;
    T.tp(Math.floor(pb.center.x / TS), Math.floor((pb.bottom - 2) / TS)); pb.setVelocity(0, 0); T.run(200);
    let bits = [], paint = {};
    const emit = g.cfx.emit, names = ['gorePaintDrop', 'gorePaintSplat', 'gorePaintScorch', 'gorePaintCrack'], orig = {};
    g.cfx.emit = function (x, y, o) { bits.push({ x, y, n: o.n, col: o.cols[0], mode: o.mode || 0 }); return emit.call(this, x, y, o); };
    for (const n of names) { orig[n] = g[n]; g[n] = function (...a) { paint[n] = (paint[n] || 0) + 1; return orig[n].apply(this, a); }; }
    const clear = () => { bits = []; paint = {}; };
    const bit = (col, mode) => bits.filter(b => b.col === col && (mode === undefined || b.mode === mode)).reduce((n, b) => n + b.n, 0);
    const want = (ok, what) => { if (!ok) fails.push(`${what} (particles ${JSON.stringify(bits.map(b => [b.n, b.col.toString(16), b.mode]))}, paint ${JSON.stringify(paint)})`); else notes.push(what.split(':')[0] + ': shown'); };
    g.standStill = () => {};
    const foe = (kind = 'grunt') => {
      const e = g.spawnEnemy(kind, Math.floor(pb.center.x / TS) + 4, Math.floor((pb.bottom - 2) / TS));
      e.def = Object.assign(Object.create(e.def), { update: 'standStill' });
      T.run(1200); clear();
      return e;
    };
    const red = BLOOD_NUM[0];
    try {
      let e = foe();
      if (!e.alive || !g.goreSeen(e.x, e.y)) return { fails: ['fixture: the grunt is not standing in view of the player'], notes };

      g.damageEnemy(e, 5, 1, 0, 'bullet');
      want(bit(red, 2) >= 4 && bits.some(b => b.col === red && b.x > e.body.center.x), 'a hit: want blood out the far side of the foe');
      T.run(300); clear();

      const pools = g.gorePools.length, ex = e.body.center.x, ey = e.body.center.y;
      g.damageEnemy(e, 9999, 1, 0, 'bullet');
      const scraps = g.goreBits.filter(b => b.on).length;
      want(!e.alive && bit(red, 2) >= 40 && bit(0xe8e0d0, 1) === 5 && bit(0x8a1010, 0) >= 6 && scraps >= 2 && g.gorePools.length === pools + 1,
        `a kill: want blood, bone chips, a haze, scraps (${scraps}) and a pool (${g.gorePools.length - pools})`);
      const P = g.gorePools[g.gorePools.length - 1]; clear();
      T.run(2600);
      want(P && P.r >= P.max && (paint.gorePaintDrop || 0) >= 20, `after a kill: want the pool spread to its full width (${P && P.r.toFixed(1)} of ${P && P.max}) and blood painted on the level`);
      T.run(2500); clear();

e = foe();                                                         // a clean kill leaves a corpse; a blast bursts it
      g.damageEnemy(e, e.hp + 1, 1, 0, 'nail');
      const rd = g.ragdolls[g.ragdolls.length - 1];
      if (e.alive || !rd) fails.push('fixture: a clean kill left no corpse');
      else {
        T.run(900); clear();
        g.hitRagdoll(rd, rd.pts[2].x, rd.pts[2].y, 1, 1, 0, 'nail');
        want(bits.some(b => b.col === red && b.n === 5 && b.mode === 2), 'a shot corpse: want blood out its far side');
        clear();
        const before = g.goreBits.filter(b => b.on).length;
        g.gibRagdoll(rd, 1, 0, 'blast');
        want(bit(red, 2) >= 42 && g.goreBits.filter(b => b.on).length >= Math.min(70, before + 4), 'a corpse that bursts: want blood and four scraps');
        T.run(2500); clear();
      }

      g.goreLast = { x: ex, y: ey }; g.killCamUntil = g.time.now + 2500; T.run(34);
      want(bits.some(b => b.col === red && b.n === 70 && b.x === ex), 'a kill-cam: want a geyser off the last flesh kill');
      T.run(2500); clear();

e = foe('enforcer');                                               // a headshot kill (a grunt has no head), then a hurt foe on the move
      const hy = e.body.top;
      g.damageEnemy(e, 9999, 1, 0, 'bullet', true);
      want(!e.alive && bits.some(b => b.col === red && b.n === 22 && b.y === hy), 'a headshot kill: want a jet off the neck');
      T.run(7000); clear();
      e = foe(); e.hp = e.def.hp * 0.2;
      for (let i = 0; i < 90; i++) { e.body.setVelocityX(i % 30 < 15 ? 40 : -40); T.run(17); }
      want(bits.some(b => b.col === red && b.n === 1 && b.mode === 2 && Math.abs(b.x - e.body.center.x) < 8), 'a hurt foe on the move: want a trail of blood');
      e.alive = false; e.disableBody(true, true); T.run(300); clear();

      const smokes = g.goreSmokes.length, embers = g.goreEmbers.length;
      g.boomFx(ex, ey);
      want(bit(0x6a6f78, 1) >= 1 && bit(0xffe46a, 1) >= 1 && (paint.gorePaintScorch || 0) >= 1 && (paint.gorePaintCrack || 0) >= 1 && g.goreSmokes.length === smokes + 1 && g.goreEmbers.length > embers,
        'a blast near a floor: want rubble, burning debris, a scorch, a crack, a column of smoke and cinders on the floor');
      T.run(2500); clear();

      let tile = null;                                                   // the nearest breakable tile, with the player moved beside it
      for (let ty = 0; ty < MAP_H; ty++) for (let tx = 0; tx < MAP_W; tx++) if (g.breakable(tx, ty) && (!tile || Math.abs(tx * TS - pb.center.x) < Math.abs(tile[0] * TS - pb.center.x))) tile = [tx, ty];
      if (!tile) notes.push('a broken tile: no breakable tile in ARENA 01, not checked');
      else {
        g.camX = tile[0] * TS; g.camY = tile[1] * TS; g.cameras.main.centerOn(g.camX, g.camY); g.cameras.main.preRender();
        const c = g.tileAt(tile[0], tile[1]);
        g.goreSeen = () => true;                                          // the camera follows the player; the tile may be off its screen
        g.destroyTile(tile[0], tile[1], true);
        delete g.goreSeen;
        want(bit(c === 'x' ? 0x9a5e2e : c === 'g' ? 0x8a6a50 : 0x7a8695, 1) === 10, 'a broken tile: want ten pieces of rubble in its material');
        T.run(600); clear();
      }

      g.bulletImpact({ ang: Math.PI / 2, kind: 'pellet' }, { x: pb.center.x + 40, y: pb.bottom - 1 });
      want(bit(0x8a8f98, 1) === 2, 'a bullet in a wall: want two chips');
      T.run(600); clear();

      g.hp = 80; T.run(34);
      want(bits.some(b => b.col === red && b.mode === 2 && Math.abs(b.x - pb.center.x) < 2 && b.n >= 4), 'losing health: want blood off the player');
      g.hp = 100; T.run(600); clear();

      g.goreWet = 0; g.goreStain(pb.center.x, pb.bottom, 6); T.run(120);
      want(g.goreWet === 1, 'standing in a fresh pool: want wet boots');

      const r0 = Math.random; let draws = 0;
      e = foe();
      Math.random = () => { draws++; return r0(); };
      try {
        const x = e.body.center.x, y = e.body.center.y;
        g.goreHit(e, 1, 0, 'rail', 40); g.goreKill(e, x, y, 1, 0, 'bullet', false); g.goreKill(e, x, y, 0, 0, 'bullet', true);
        for (const m of [{ mech: true }, { molten: true }, { tiny: true }]) { const d = e.def; e.def = Object.assign(Object.create(d), m); e.goreT = 0; g.goreHit(e, 1, 0, 'bullet', 5); g.goreKill(e, x, y, 1, 0, 'bullet', false); e.def = d; }
        g.goreBurst(x, y, 1, 0); g.goreBoom(x, y, 1); g.goreBoom(x, y, 1.4, 'void'); g.goreTile(x, y, 'x'); g.goreImpact(x, y + 8, -Math.PI / 2); g.goreProp({ x, y });
        g.goreCam = -1;
        const upd = g.update; g.update = () => {};                        // step the gore layer and its particles alone: the game itself draws Math.random every frame
        for (let i = 0; i < 240; i++) { g.goreUpdate(1 / 60, g.time.now + i * 16.7); g.cfx.update(1 / 60); }
        g.update = upd;
      } finally { Math.random = r0; }
      want(draws === 0, `the whole layer: want no Math.random draw, got ${draws}`);
      T.run(1500); clear();

      g.killPlayer(); T.run(34);
      want(bits.some(b => b.col === red && b.n === 70) && g.goreDead, 'the player\'s death: want blood and scraps');
    } finally { g.cfx.emit = emit; for (const n of names) g[n] = orig[n]; }
    return { fails: [...fails, ...T.errs], notes };
  };
  return GO;
})();
