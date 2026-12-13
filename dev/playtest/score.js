// Carnage score checks for slaghouse.html (TUNE.SCORE in src/config.js). Load harness.js first.
// SC.check() stages each rule in ARENA 01 and reads the style points a kill adds, against the same kill with the rule
// at 0:
//   - crush: a grunt killed by 'crush' adds SCORE.crush and calls CRUSHED
//   - oil: a grunt that skidded in oil and dies of 'burn' adds SCORE.oil and calls OIL FIRE; one that never skidded adds none
//   - scared: a grunt killed by a nail while it runs from a burst adds SCORE.scared and calls NO ESCAPE
//   - chain: a second drum inside SCORE.gap adds SCORE.chain and calls CHAIN REACTION; one after the gap adds none
//   - callouts: two scoring kills inside SCORE.callGap call out once, and both count
// Each line fails if its rule is taken out. Not checked: FIRESTORM at the fourth drum, and what the extra style does
// to the rank and RAMPAGE.
// It returns { fails, notes }.
window.SC = (() => {
  const SC = {};
  SC.check = () => {
    const fails = [], notes = [], S = TUNE.SCORE, keep = Object.assign({}, S);
    const g = T.setup(0); g.standStill = () => {};
    const wipe = () => { for (const e of g.enemies.getChildren()) if (e.alive) { e.alive = false; e.disableBody(true, true); } };
    const want = (ok, what) => { if (!ok) fails.push(what); else notes.push(what.split(':')[0] + ': ok'); };
    const foe = (tx, ty) => { const e = g.spawnEnemy('grunt', tx, ty); e.def = Object.assign(Object.create(e.def), { update: 'standStill' }); return e; };
    const calls = []; const onC = t => calls.push(t); BUS.on('callout', onC);
    const fresh = () => { wipe(); T.run(3000); T.seed(7); g.combo = 0; g.lastKillT = -1e9; g.killTimes = []; g.carnageCallT = 0; g.style.pts = 0; calls.length = 0; };
    // points a staged kill adds with the rule on, less the same kill with every rule at 0
    const gain = (stage) => { fresh(); const a = stage(); const on = g.style.pts - a, c = calls.slice(); Object.keys(keep).forEach(k => { if (k !== 'gap' && k !== 'callGap') S[k] = 0; }); fresh(); const b = stage(); const off = g.style.pts - b; Object.assign(S, keep); return [Math.round(on - off), c]; };
    wipe(); T.tp(60, 24); g.player.body.setVelocity(0, 0); T.run(200);
    try {
      let [d, c] = gain(() => { const e = foe(64, 24); T.run(1200); const p = g.style.pts; g.damageEnemy(e, e.hp + 1, 0, 0, 'crush'); return p; });
      want(d === S.crush && c.includes('CRUSHED'), `crush: want ${S.crush} more style and CRUSHED, got ${d} and ${c}`);
      [d, c] = gain(() => { const e = foe(64, 24); T.run(1200); e.oiled = true; const p = g.style.pts; g.damageEnemy(e, e.hp + 1, 0, 0, 'burn'); return p; });
      const [d0] = gain(() => { const e = foe(64, 24); T.run(1200); const p = g.style.pts; g.damageEnemy(e, e.hp + 1, 0, 0, 'burn'); return p; });
      want(d === S.oil && c.includes('OIL FIRE') && d0 === 0, `oil: want ${S.oil} more style and OIL FIRE after a skid and 0 without, got ${d}, ${c} and ${d0}`);
      [d, c] = gain(() => { const e = foe(64, 24); T.run(1200); g.dread(e.body.center.x, e.body.center.y); const p = g.style.pts; g.damageEnemy(e, e.hp + 1, 1, 0, 'nail'); return p; });
      want(d === S.scared && c.includes('NO ESCAPE'), `scared: want ${S.scared} more style and NO ESCAPE, got ${d} and ${c}`);
      {                                                                  // drums: watch what carnage() is asked for, since a blast's own style varies
        const drums = () => g.barrelList.filter(k => k.active), asked = [], c0 = g.carnage; g.carnage = function (p, call) { asked.push(p + ' ' + call); return c0.call(this, p, call); };
        const pair = wait => { fresh(); asked.length = 0; g.drumChain = 0; g.drumT = -1e9; const ks = drums(); g.explodeBarrel(ks[0]); T.run(wait); const n = asked.length; g.explodeBarrel(ks[1]); return asked.slice(n).join(','); };
        const quick = pair(200), late = pair(S.gap + 300); delete g.carnage;
        want(quick === S.chain + ' CHAIN REACTION' && late === '', `chain: want ${S.chain} and CHAIN REACTION for a second drum inside the gap and nothing after it, got "${quick}" and "${late}"`);
      }
      [d, c] = gain(() => { const a = foe(64, 24), b = foe(66, 24); T.run(1200); const p = g.style.pts; g.damageEnemy(a, a.hp + 1, 0, 0, 'crush'); g.combo = 0; g.lastKillT = -1e9; g.damageEnemy(b, b.hp + 1, 0, 0, 'crush'); return p; });
      want(c.filter(t => t === 'CRUSHED').length === 1 && d >= S.crush * 2 - 1, `callouts: want one CRUSHED for two kills at once and both to count, got ${c} and ${d}`);
    } catch (err) { fails.push('score check threw: ' + (err && err.stack || err)); }
    Object.assign(S, keep); BUS.off('callout', onC);
    return { fails, notes };
  };
  return SC;
})();
