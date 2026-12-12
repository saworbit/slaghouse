// Squad-tactics checks for slaghouse.html (the GameScene tactics section). Load harness.js first.
// AT.check() sets up small fights in ARENA 01 and checks that the foes do the clever things they should:
//   - the shared prediction lands a jump on the floor below it and stops a run at a wall, and shots lead a runner;
//   - a grunt climbs to you on a raised deck by the nav graph instead of pacing under it, and so do a Roller and a
//     Lugger (#204); a Gatling, Swapper, Strider and Warhorn below the deck go round to a spot that sees you;
//   - drones take hover spots apart from each other, each with a line of sight to you;
//   - an enforcer lights the drum by your feet, a hard-hit one ducks into cover while a squadmate covers it,
//     and two that lose you split up: one checks where you went, the other watches the spot;
//   - an enforcer beside a drum that's alight runs clear of the blast and lives, two enforcers that could both
//     fire take turns, and a squad picks spots nearer you when you're hurt and none beside a drum;
//   - a grunt charging you hops a burning patch in its way, one on a nav route goes round burning ground (#229), a
//     rocketeer holds its shot while a squadmate stands on top of you, then takes it, and an enforcer you duck away
//     from puts a burst into where you were;
//   - barks show over their heads.
// It returns { fails, notes }: fails names each behaviour that didn't happen, notes says how each one went.
window.AT = (() => {
  const AT = {};
  const fresh = () => {
    const g = T.setup(0);
    g.runDiff = 1;                                                       // Normal: the drum trick needs Normal or Brutal
    return g;
  };
  const stand = (g, tx, ty) => { T.tp(tx, ty); g.player.body.setVelocity(0, 0); T.run(200); };
  const alert = (g, e) => { const pb = g.player.body; e.lkx = pb.center.x; e.lky = pb.center.y; e.lkT = g.time.now; e.lastSeenT = g.time.now; g.alertHumanoid(e, g.time.now, false); };
  let shown = 0;                                                         // barks that made it onto the screen
  const barks = g => {
    const seen = [], b0 = g.bark.bind(g);
    g.bark = (e, text, col) => { seen.push(text); const r = b0(e, text, col); if ((g.barkPool || []).some(o => o.on && o.who === e && o.t0 === g.time.now)) shown++; return r; };
    return seen;
  };

  AT.prediction = (fails, notes) => {
    const g = fresh(), pb = g.player.body;
    stand(g, 8, 24);
    g.player.body.reset(26 * 16, 19 * 16 + 8); pb.setVelocity(0, -120);   // in the air over the floor, heading right
    T.run(17); g.pvx = 100;
    const P = g.predictPlayer(1.2), floor = 25 * 16;
    if (Math.abs(P.y + pb.halfHeight - floor) > 3) fails.push(`a jump predicted 1.2 s on ends at feet y ${Math.round(P.y + pb.halfHeight)}, not on the floor at ${floor}`);
    if (!(P.x > pb.center.x + 60)) fails.push(`a jump heading right is predicted at x ${Math.round(P.x)} from ${Math.round(pb.center.x)}`);
    stand(g, 95, 24); g.pvx = 300;
    const W = g.predictPlayer(1);
    if (W.x > 98 * 16) fails.push(`a run into the right wall is predicted through it at x ${Math.round(W.x)}`);
    stand(g, 30, 24); g.pvx = 150;                                        // a runner below and to the right of a gunman, heading away
    const sx = 20 * 16, sy = 12 * 16, a = g.aimLead(sx, sy, 380), aimX = sx + (pb.center.y - sy) / Math.tan(a);
    if (!(aimX > pb.center.x + 4)) fails.push(`a shot at a runner heading away aims at x ${Math.round(aimX)}, not ahead of ${Math.round(pb.center.x)}`);
    notes.push(`jump lands at feet ${Math.round(P.y + pb.halfHeight)} (floor ${floor}); runner lead ${Math.round(aimX - pb.center.x)} px`);
  };

  AT.climb = (fails, notes) => {                                         // you on the girder deck over the floor; a grunt on the floor below
    const g = fresh(), pb = g.player.body;
    stand(g, 32, 16);
    const e = g.spawnEnemy('grunt', 24, 24); e.aggro = true; e.aggroT = 99;
    let reached = 0, routed = false;
    for (let i = 0; i < 720 && !reached; i++) {                          // 12 s
      e.aggroT = 99; routed = routed || !!e.walkNav;
      T.run(17);
      if (Math.abs(e.body.bottom - pb.bottom) < 6 && Math.abs(e.body.center.x - pb.center.x) < 48) reached = i;
    }
    if (!routed) fails.push('the grunt never took a route over the nav graph');
    if (!reached) fails.push(`the grunt never reached your deck (it ended at tile ${Math.floor(e.x / 16)},${Math.floor(e.body.bottom / 16)})`);
    else notes.push(`grunt climbed to you in ${(reached * 17 / 1000).toFixed(1)} s`);
  };

  // #204: the ground kinds that used to steer on their own. Movers come up to your deck; shooters, out of sight under
  // it, take a spot that sees you. You stand on the girder deck at 32,16 with every drum gone, so the Lugger comes for you.
  AT.climbers = (fails, notes) => {
    for (const kind of ['roller', 'lugger']) {
      const g = fresh(), pb = g.player.body;
      for (const k of g.barrelList) if (k.active) k.disableBody(true, true);
      stand(g, 32, 16);
      const e = g.spawnEnemy(kind, 24, 24); e.aggro = true; e.aggroT = 99;
      let reached = 0, routed = false;
      for (let i = 0; i < 900 && !reached; i++) {                         // 15 s
        e.aggroT = 99; routed = routed || !!e.walkNav;
        T.run(17);
        if (Math.abs(e.body.bottom - pb.bottom) < 6 && Math.abs(e.body.center.x - pb.center.x) < 64) reached = i;
      }
      if (!routed) fails.push(`the ${kind} never took a route over the nav graph`);
      if (!reached) fails.push(`the ${kind} never reached your deck (it ended at tile ${Math.floor(e.x / 16)},${Math.floor(e.body.bottom / 16)})`);
      else notes.push(`${kind} climbed to you in ${(reached * 17 / 1000).toFixed(1)} s`);
    }
  };
  AT.standoff = (fails, notes) => {
    for (const kind of ['gatling', 'swapper', 'strider', 'warhorn']) {
      const g = fresh(), pb = g.player.body;
      stand(g, 32, 16);
      const e = g.spawnEnemy(kind, 30, 24); e.aggro = true; e.aggroT = 99; T.run(200);
      const eyes = () => g.los(e.body.center.x, e.body.center.y - 3, pb.center.x, pb.center.y - 4);
      if (eyes()) { fails.push(`test setup: the ${kind} at 30,24 already sees you on the deck`); continue; }
      let saw = 0, routed = false;
      for (let i = 0; i < 900 && !saw; i++) {
        e.aggroT = 99; e.cd = 9; routed = routed || !!e.path;             // no attacks: just where it goes
        pb.setVelocity(0, 0); T.run(17);
        if ((e.body.blocked.down || e.body.touching.down) && eyes()) saw = i;
      }
      if (!routed) fails.push(`the ${kind} never took a route over the nav graph`);
      if (!saw) fails.push(`the ${kind} never found a spot that sees you (it ended at tile ${Math.floor(e.x / 16)},${Math.floor(e.body.bottom / 16)})`);
      else notes.push(`${kind} saw you in ${(saw * 17 / 1000).toFixed(1)} s`);
    }
  };

  AT.drones = (fails, notes) => {
    const g = fresh();
    stand(g, 47, 20);
    const ds = [[30, 10], [47, 6], [64, 10]].map(([x, y]) => { const d = g.spawnEnemy('drone', x, y); d.aggro = true; d.aggroT = 99; return d; });
    for (let i = 0; i < 240; i++) { for (const d of ds) d.aggroT = 99; T.run(17); }
    const p = g.player, pts = ds.map(d => ({ x: p.x + d.slotX, y: p.y + d.slotY }));
    if (ds.some(d => d.slotX === undefined)) { fails.push('a drone never picked a hover spot'); return; }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) < 40) fails.push(`drones ${i} and ${j} share a hover spot`);
    for (const [i, q] of pts.entries()) if (!g.los(q.x, q.y, p.body.center.x, p.body.center.y - 4)) fails.push(`drone ${i}'s hover spot can't see you`);
    notes.push('drone spots ' + ds.map(d => `${d.slotX},${d.slotY}`).join(' '));
  };

  AT.drum = (fails, notes) => {                                          // you by the drum on the block, an enforcer further along: the drum between you
    const g = fresh(), seen = barks(g);
    g.kegT = 0;
    stand(g, 44, 20);
    const k = g.barrelList.find(o => o.active && Math.abs(o.x - (45 * 16 + 8)) < 4);
    if (!k) { fails.push('no drum at 45,20 in ARENA 01'); return; }
    const e = g.spawnEnemy('enforcer', 54, 20); T.run(50); alert(g, e);
    let lit = false;
    for (let i = 0; i < 40 && !lit; i++) { stand(g, 44, 20); lit = k.fuse > 0 || k.burning || !k.active; }   // 8 s
    if (!lit) fails.push(`the enforcer never lit the drum by your feet (its state ${e.ai}, drum hp ${k.hp})`);
    else if (!seen.includes('BARREL!')) fails.push('the drum went up but the enforcer never called it');
    notes.push(`drum ${lit ? 'lit' : 'untouched'}; barks ${[...new Set(seen)].join(', ') || 'none'}`);
  };

  AT.squad = (fails, notes) => {
    let g = fresh(), seen = barks(g);
    g.kegT = 1e12;                                                         // no drum tricks in this one
    stand(g, 60, 24);
    const a = g.spawnEnemy('enforcer', 66, 24), b = g.spawnEnemy('enforcer', 68, 24); T.run(50);
    alert(g, a); alert(g, b); T.run(400);
    for (let i = 0; i < 60 && !(a.ai === 'engage' && b.ai === 'engage' && b.sees); i++) { a.fireCd = b.fireCd = 9; T.run(17); }
    a.fireCd = 9; b.fireCd = 9; a.suppCd = 0;
    g.damageEnemy(a, 25, -1, 0, 'nail');
    let ducked = false, opened = false;
    for (let i = 0; i < 50; i++) { T.run(17); ducked = ducked || a.ai === 'cover'; opened = opened || b.ai === 'aim' || b.ai === 'burst'; }
    if (a.alive && !ducked) fails.push(`a hard-hit enforcer didn't duck into cover (its state ${a.ai})`);
    if (!seen.includes('COVER ME!')) fails.push('the hard-hit enforcer never asked its squadmate for cover');
    if (!opened) fails.push(`its squadmate didn't open up (state ${b.ai}, fire cooldown ${b.fireCd.toFixed(2)})`);
    g = fresh(); const heard = barks(g);
    stand(g, 47, 20);
    const c = g.spawnEnemy('enforcer', 34, 24), d = g.spawnEnemy('enforcer', 32, 24); T.run(50);   // open floor: 28-29 hold crates
    for (const o of [c, d]) { alert(g, o); o.ai = 'engage'; o.lkx = 47 * 16 + 8; o.lky = 20 * 16; o.lkT = g.time.now - 4000; o.lastSeenT = o.lkT; o.lvx = 120; o.fireCd = 9; }
    stand(g, 87, 12);                                                      // gone: out of their sight
    for (let i = 0; i < 30 && !(c.ai === 'search' && d.ai === 'search'); i++) T.run(17);
    const watching = [c, d].filter(o => o.watching).length;
    if (c.ai !== 'search' || d.ai !== 'search') fails.push(`two enforcers that lost you didn't both search (${c.ai}, ${d.ai})`);
    else if (watching !== 1) fails.push(`of two searching enforcers ${watching} watch the spot, not one`);
    notes.push(`squad barks ${[...new Set([...seen, ...heard])].join(', ') || 'none'}`);
  };

  AT.drumSense = (fails, notes) => {                                     // an enforcer beside the drum on the block, you far off; the drum starts to burn
    const g = fresh(), seen = barks(g), sense = TUNE.AI.drumSense;
    stand(g, 8, 24);
    const k = g.barrelList.find(o => o.active && Math.abs(o.x - (45 * 16 + 8)) < 4);
    if (!k) { fails.push('no drum at 45,20 in ARENA 01'); return; }
    const e = g.spawnEnemy('enforcer', 47, 20); T.run(300);
    const d0 = Math.abs(e.x - k.x);
    TUNE.AI.drumSense = [1, 1, 1];                                       // every one notices, so the check doesn't turn on a roll
    try { g.igniteBarrel(k); T.run(2000); } finally { TUNE.AI.drumSense = sense; }
    if (k.active) fails.push('test setup: the burning drum never went off');
    if (!seen.includes('DRUM!')) fails.push('an enforcer beside a burning drum never called it');
    if (!e.alive) fails.push(`an enforcer ${Math.round(d0)} px from a burning drum didn't get clear of the blast`);
    notes.push(`enforcer by the burning drum ${e.alive ? 'ran ' + Math.round(Math.abs(e.x - k.x) - d0) + ' px clear and lived' : 'died'}`);
  };

  AT.volley = (fails, notes) => {                                        // two enforcers, both free to fire at the same instant
    const g = fresh();
    g.kegT = 1e12;
    stand(g, 60, 24);
    const a = g.spawnEnemy('enforcer', 66, 24), b = g.spawnEnemy('enforcer', 68, 24); T.run(50);
    alert(g, a); alert(g, b); T.run(400);
    for (let i = 0; i < 90 && !(a.ai === 'engage' && b.ai === 'engage' && a.sees && b.sees && a.body.blocked.down && b.body.blocked.down && !a.navAir && !b.navAir); i++) { a.fireCd = b.fireCd = 9; a.repickT = b.repickT = 9; T.run(17); }
    a.fireCd = b.fireCd = 0; a.repickT = b.repickT = 9; a.suppCd = b.suppCd = 1e12; a.dodgeCd = b.dodgeCd = 9;
    let ta = 0, tb = 0;
    for (let i = 0; i < 120 && !(ta && tb); i++) { T.run(17); if (!ta && a.ai === 'aim') ta = g.time.now; if (!tb && b.ai === 'aim') tb = g.time.now; }
    if (!ta || !tb) fails.push(`two enforcers free to fire didn't both line up within 2 s (${a.ai}, ${b.ai})`);
    else if (Math.abs(ta - tb) < TUNE.AI.volleyGap - 40) fails.push(`two enforcers lined up ${Math.round(Math.abs(ta - tb))} ms apart, under the ${TUNE.AI.volleyGap} ms beat`);
    else notes.push(`two enforcers lined up ${Math.round(Math.abs(ta - tb))} ms apart`);
  };

  AT.spots = (fails, notes) => {                                         // where a gunman chooses to stand
    const g = fresh(), seen = barks(g);
    stand(g, 60, 24);
    const e = g.spawnEnemy('enforcer', 72, 24); T.run(50); alert(g, e);
    const far = () => { if (!g.pickPosition(e, 'attack')) return NaN; const n = NAV.nodes[e.goalNode]; return Math.abs(n.x * 16 + 8 - g.player.body.center.x); };
    const d1 = far(); g.hp = TUNE.AI.pressHp - 5; const d2 = far(); g.hp = TUNE.PLAYER_HP;
    if (!(d2 < d1 - 8)) fails.push(`with you hurt an enforcer's spot is ${Math.round(d2)} px off, no nearer than ${Math.round(d1)} px with you well`);
    if (!seen.includes('PUSH IN!')) fails.push('an enforcer closing in on you hurt never called it');
    const n = NAV.nodes[e.goalNode], k = g.barrelList.find(o => !o.active) || g.barrelList[0];   // a drum set down on the spot it just chose
    g.hp = TUNE.AI.pressHp - 5;
    k.enableBody(true, n.x * 16 + 8, (n.y + 1) * 16 - 7, true, true); k.burning = false; k.fuse = 0; k.hp = TUNE.BARREL.hp;
    const ok = g.pickPosition(e, 'attack'), m = NAV.nodes[e.goalNode];
    g.hp = TUNE.PLAYER_HP; k.disableBody(true, true);
    if (!ok || (m.x === n.x && m.y === n.y)) fails.push('an enforcer still chose the spot with a drum standing on it');
    notes.push(`enforcer's spot ${Math.round(d1)} px off with you well, ${Math.round(d2)} px hurt`);
  };

  AT.fireHop = (fails, notes) => {                                       // a burning patch on the floor between you and a grunt
    const g = fresh(), hop = TUNE.AI.fireHop, floor = 25 * 16;
    stand(g, 54, 24);
    const P = { x: 64 * 16, y: floor, w: 30, t: 99, tick: 0.2, fire: true }; g.puddles.push(P);
    const e = g.spawnEnemy('grunt', 72, 24); T.run(50); e.aggro = true; e.aggroT = 99;
    let over = false, air = false, burnt = false;
    TUNE.AI.fireHop = [1, 1, 1];                                          // every one jumps, so the check doesn't turn on a roll
    try {
      for (let i = 0; i < 300 && e.x > P.x - 40; i++) {
        e.aggroT = 99; T.run(17);
        if (Math.abs(e.body.center.x - P.x) < P.w / 2) { over = true; air = air || e.body.bottom < floor - 6; }
        burnt = burnt || e.burnT > 0;
      }
    } finally { TUNE.AI.fireHop = hop; g.puddles.length = 0; }
    if (!over) fails.push(`test setup: the grunt never crossed the burning patch (it ended at x ${Math.round(e.x)})`);
    else if (!air) fails.push('a grunt ran through a burning patch it could have jumped');
    if (burnt) fails.push('the grunt caught fire crossing the patch');
    notes.push(`grunt ${air ? 'hopped' : 'ran through'} the burning patch${burnt ? ' and caught fire' : ''}`);
  };

  // #229: you on the centre block, a grunt on the floor to its left. Its route runs along the floor to the block's
  // foot. With that stretch burning it must take another way up and arrive unburnt.
  AT.fireRoute = (fails, notes) => {
    const P = { x: 34 * 16 + 8, y: 25 * 16, w: 38, t: 99, tick: 0.2, fire: true };
    const trip = fire => {
      const g = fresh(), pb = g.player.body;
      stand(g, 47, 20);
      if (fire) g.puddles.push(P);
      const e = g.spawnEnemy('grunt', 30, 24); e.aggro = true; e.aggroT = 99;
      const r = { reached: 0, routed: false, through: false, burnt: false };
      for (let i = 0; i < 720 && !r.reached; i++) {                       // 12 s
        e.aggroT = 99; r.routed = r.routed || !!e.walkNav;
        T.run(17);
        if (Math.abs(e.body.center.x - P.x) < P.w / 2 && Math.abs(e.body.bottom - P.y) < 6) r.through = true;
        r.burnt = r.burnt || e.burnT > 0;
        if (Math.abs(e.body.bottom - pb.bottom) < 6 && Math.abs(e.body.center.x - pb.center.x) < 48) r.reached = i;
      }
      g.puddles.length = 0;
      return r;
    };
    const plain = trip(false), hot = trip(true);
    if (!plain.routed || !plain.through || !plain.reached) fails.push(`test setup: with no fire the grunt's route does not cross the stretch (${JSON.stringify(plain)})`);
    if (!hot.reached) fails.push('a grunt with burning ground on its route never reached you');
    if (hot.through || hot.burnt) fails.push(`a grunt on a nav route walked through burning ground with another way up${hot.burnt ? ' and caught fire' : ''}`);
    notes.push(`grunt ${hot.through ? 'walked through' : 'went round'} the fire on its route and reached you in ${(hot.reached * 17 / 1000).toFixed(1)} s (${(plain.reached * 17 / 1000).toFixed(1)} s with no fire)`);
  };

  AT.clearOut = (fails, notes) => {                                      // a rocketeer with a clear shot at you, a stunned grunt at your side
    const g = fresh(), seen = barks(g);
    stand(g, 60, 24);
    const m = g.spawnEnemy('grunt', 61, 24), e = g.spawnEnemy('rocketeer', 68, 24); T.run(50); alert(g, e);
    let first = 0, held = 0;
    const t0 = g.time.now;
    for (let i = 0; i < 300 && !first; i++) {
      m.stunT = 9; m.body.setVelocity(0, 0); e.repickT = 9; e.suppCd = 1e12; e.dodgeCd = 9; if (e.ai === 'engage' && e.fireCd > 0.3) e.fireCd = 0;
      g.player.body.setVelocity(0, 0); T.run(17);
      held = Math.max(held, e.heldN || 0);
      if (e.ai === 'aim') first = g.time.now - t0;
    }
    if (!held) fails.push(`a rocketeer lined up at once with a squadmate ${Math.round(Math.abs(m.x - g.player.x))} px from you`);
    else if (!seen.includes('CLEAR OUT!')) fails.push('a rocketeer holding its shot never called it');
    if (!first) fails.push(`the rocketeer never took the shot in 5 s (its state ${e.ai}, held ${held})`);
    notes.push(`rocketeer held ${held} times, lined up after ${first} ms`);
  };

  AT.pin = (fails, notes) => {                                           // an enforcer watching you; you vanish
    const g = fresh(), seen = barks(g);
    g.kegT = 1e12;
    stand(g, 60, 24);
    const e = g.spawnEnemy('enforcer', 68, 24); T.run(50); alert(g, e);
    for (let i = 0; i < 90 && !(e.ai === 'engage' && e.sees && e.body.blocked.down && !e.navAir); i++) { e.fireCd = 9; e.repickT = 9; T.run(17); }
    const wx = g.player.body.center.x, wy = g.player.body.center.y;
    T.tp(87, 12); g.pinT = 0;                                             // gone: out of its sight
    let pinned = false, off = 0;
    for (let i = 0; i < 100 && !pinned; i++) {
      e.repickT = 9; e.suppCd = 1e12; e.dodgeCd = 9; if (e.ai === 'engage') e.fireCd = 0;
      g.player.body.setVelocity(0, 0); T.run(17);
      if (e.pin && e.ai === 'aim') { pinned = true; off = Math.abs(Math.atan2(Math.sin(e.aimA - Math.atan2(wy - (e.y - 2), wx - e.x)), Math.cos(e.aimA - Math.atan2(wy - (e.y - 2), wx - e.x)))); }
    }
    if (!pinned) fails.push(`an enforcer you ducked away from never fired on the spot (its state ${e.ai}, sees ${e.sees})`);
    else if (off > 0.15) fails.push(`the enforcer's burst is ${off.toFixed(2)} rad off where it last saw you`);
    else if (!seen.includes('PIN HIM!')) fails.push('an enforcer firing on your corner never called it');
    notes.push(`enforcer ${pinned ? 'fired on the spot you left, ' + off.toFixed(2) + ' rad off' : 'held its fire'}`);
  };

  AT.check = () => {
    const fails = [], notes = [];
    T.seed(7);                                                             // the same fights every run, sound muted
    RUNMODE = 'overtime'; T.boot(); T.run(300);
    for (const name of ['prediction', 'climb', 'climbers', 'standoff', 'drones', 'drum', 'squad', 'drumSense', 'volley', 'spots', 'fireHop', 'fireRoute', 'clearOut', 'pin']) {
      try { AT[name](fails, notes); } catch (err) { fails.push(`${name} threw: ${String(err && err.stack || err).split('\n').slice(0, 2).join(' | ')}`); }
    }
    if (!shown) fails.push('no bark was ever shown');
    notes.push(`${shown} barks shown`);
    return { fails: [...fails, ...T.errs], notes };
  };
  return AT;
})();
