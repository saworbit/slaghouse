// Headless runner for the play-test harness (#45, #39). Routes repo files into headless Chrome
// and runs, each in a fresh browser profile:
//   - the two-tab check (twotab.js) and the DAILY midnight check (daily.js)
//   - every run mode (modes.js): its wave total, what it adds to lifetime stats and which record it writes
//   - every enemy kind (kinds.js), warped in one at a time: a codex row, its start frame, then it runs, takes a hit
//     and dies without an error
//   - every breakable prop in every arena (props.js): it sits where it can, breaks and goes off, restocks and breaks
//     again to a blast without an error
//   - squad tactics (tactics.js): shots lead you, a grunt, a Roller and a Lugger climb to your deck, a Gatling,
//     Swapper, Strider and Warhorn below it find a spot that sees you (#204), drones spread out with a line of sight,
//     an enforcer lights the drum by your feet, ducks under fire while a squadmate covers, and searchers split up; an
//     enforcer gets clear of a burning drum, enforcers fire in turn, gunmen close in when you're hurt and keep off
//     drums, a grunt hops burning ground and one on a nav route goes round it (#229), a rocketeer holds its shot off a squadmate and an enforcer fires on the
//     corner you ducked round
//   - the cosmetic layer (pol.js): a hit, a kill, a wind-up, a blast, a hurt foe, a chain, a weapon swap and a long
//     fall each still show their marks and particles (#230)
//   - the gore layer (gore.js): a hit, a kill and its pool, each weapon kill of its own, the GORE option, a burst
//     corpse, a blast, a broken tile, a chipped wall, a kill-cam, a hurt player, wet boots and your death each still
//     show, and the layer draws no Math.random
//   - the wreckage rules (wreck.js): more chunks off a burst body, harder tile damage and a longer reach to drums
//     from a blast, and a fast chunk that hurts a foe once
//   - the ruin rules (ruin.js): fire burns a crate through, a drum leaves fire, a big blast brings ceiling down
//   - the pile rules (pile.js): chunks and corpses that stay, oil off dead machines, three more drums an arena, and
//     kills that throw no red
//   - the dread rules (dread.js): foes beside a burst run, a foe in oil skids, a rail slug goes through three crates
//   - the carnage score (score.js): style and a callout for a crush kill, an oil fire kill, a scared kill and a drum chain
//   - every arena's nav graph, with the player's long drops and wall climbs: each standing cell reaches the start
//     and gets back (#125); no blast strands a deck (#188); a Gunship can cross every arena at its height (#200)
//   - the campaign checkpoint checks (checkpoint.js): save at the Furnace lift, reload and Continue, die and retry
//     the act, and a few damaged saves that must fall back to New Campaign; a ?act=N test start (#173); the route,
//     lifts and arrival ride (#189)
//   - every enemy bullet's fields reset by spawnEBullet (#203), and every OVERTIME boss in ARENAS 06-10 (#179)
//   - full VB.campaign(1500) runs (vibe.js), which must win with every wave enemy killed and no survivors; each line
//     counts the bot's blind spots and passed-over medkits (#201)
//   - the campaign bot against a crate stack its rail can't clear: it marks the spot blind and moves (#218)
//   - the campaign bot at a burning patch on its route, and under a Slag Wyrm that skims or breaches: it waits at
//     the fire's edge and the Wyrm's head misses it (#232)
//   - the campaign bot firing at a foe in plain sight that takes no harm: it gives the spot up and moves (#239)
//   - a Welder's turret left up when the last counted foe falls: it falls a moment later (#240)
// Any page error or console error fails the run too. Exits 1 and names each failure.
//   npm ci --prefix dev/playtest        (once: installs playwright-core, no browser download)
//   node dev/playtest/run.mjs           (all checks, then eight Normal campaigns; seven must win)
//   node dev/playtest/run.mjs --quick   (skip the campaign run)
//   node dev/playtest/run.mjs --campaign --brutal --seeds=91,404
//   node dev/playtest/run.mjs --campaign --brutal --seeds=91,137,7,11,21,4,6,14 --min-wins=7   (CI's Brutal job)
//   node dev/playtest/run.mjs --quick --only='#189|keys follow'   (only the checks whose names contain either text)
//   node dev/playtest/run.mjs --help    (every option; an unknown option or a bad --seeds exits with status 2)
// It uses the installed Google Chrome (Playwright's 'chrome' channel). Set PLAYTEST_CHROME to a browser's path to
// use another. It needs network access once: it fetches Phaser from jsDelivr (with retries), checks it against the
// tag's integrity hash, and serves that copy to every page, so a fresh profile doesn't refetch it each time.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const USAGE = `Usage: node dev/playtest/run.mjs [options]
  (no options)       every check, then eight Normal campaigns, at least seven to win
  --quick            every check except the full campaigns
  --campaign         full campaigns only
  --seeds=91,404     seeds for the full campaigns (comma-separated unsigned 32-bit integers); without it, the
                     eight Normal pins with --min-wins=7
  --brutal           play the full campaigns on Brutal
  --min-wins=7       pass if at least this many campaigns win; a lost or stalled one is reported as LOST, not FAIL
                     (an error in the page or the harness still fails the run)
  --lab              Lab sweeps, menu controls, presets, snapshots, reset and save isolation
  --lab-sweep        weapon, enemy and hazard sweeps only
  --only=<text>      of the checks the other options select, run only those whose names contain the text (case
                     is ignored); separate alternatives with |, as in --only='#189|keys follow'. A check that
                     another one needs still runs. Every campaign that runs must win unless the filter keeps all
                     the seeds. A filter that matches no check exits with status 2
  --help             print this and exit`;
const usageError = (msg, usage = false) => { console.error(`run.mjs: ${msg}` + (usage ? `\n\n${USAGE}` : '')); process.exit(2); };
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(USAGE); process.exit(0); }
for (const arg of args) {
  if (!['--quick', '--lab', '--lab-sweep', '--campaign', '--brutal'].includes(arg) && !arg.startsWith('--seeds=') && !arg.startsWith('--min-wins=') && !arg.startsWith('--only=')) usageError(`unknown option ${arg}`, true);
}
const quick = args.includes('--quick');
const labOnly = args.includes('--lab');
const sweepOnly = args.includes('--lab-sweep');
const campaignOnly = args.includes('--campaign');
const brutal = args.includes('--brutal');
const seedArg = args.findLast(arg => arg.startsWith('--seeds='));
// The Normal pins: four from before #165, then the four thinnest wins in a 20-seed Normal sweep (#165).
const campaignSeeds = (seedArg?.slice('--seeds='.length) ?? '91,404,137,5,15,1,13,17').split(',').map(seed => /^[0-9]+$/.test(seed) ? Number(seed) : NaN);
if (campaignSeeds.some(seed => !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)) {
  usageError(`--seeds expects comma-separated unsigned 32-bit integers, got ${seedArg}`);
}
const minWinsArg = args.findLast(arg => arg.startsWith('--min-wins='));
const minWins = minWinsArg ? Number(minWinsArg.slice('--min-wins='.length)) : seedArg ? null : 7;   // the pins: seven of eight, as for Brutal (#159, #165)
if (minWinsArg && (!/^[0-9]+$/.test(minWinsArg.slice('--min-wins='.length)) || minWins < 1 || minWins > campaignSeeds.length)) {
  usageError(`--min-wins expects a whole number from 1 to the number of seeds (${campaignSeeds.length}), got ${minWinsArg}`);
}
// --only (#219): plain text, not a pattern, so '#189' or '(not JSON)' needs no escaping
const onlyArg = args.findLast(arg => arg.startsWith('--only='));
const only = onlyArg ? onlyArg.slice('--only='.length).split('|').map(text => text.trim().toLowerCase()).filter(Boolean) : null;
if (only && !only.length) usageError(`--only expects text from a check's name, got ${onlyArg}`);
const wanted = name => !only || only.some(text => name.toLowerCase().includes(text));
let ran = 0, skipped = 0;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css' };

const origin = 'http://slaghouse.test';
const url = origin + '/slaghouse.html';
async function serveRepo(route) {
  const path = decodeURIComponent(new URL(route.request().url()).pathname);
  if (path === '/favicon.ico') return route.fulfill({ status: 204 });
  const file = normalize(join(root, path));
  if (!file.startsWith(root + sep)) return route.fulfill({ status: 403 });
  try { return route.fulfill({ body: await readFile(file), contentType: TYPES[extname(file)] || 'application/octet-stream' }); }
  catch { return route.fulfill({ status: 404 }); }
}

// Phaser, fetched once: every check opens a fresh profile with an empty cache, and a CDN fetch that stalls on a CI
// runner would otherwise time a page load out. The browser still checks the integrity hash on the copy it's given.
const tag = (await readFile(join(root, 'slaghouse.html'), 'utf8')).match(/<script src="(https:\/\/[^"]+)" integrity="(sha\d+)-([^"]+)"/);
if (!tag) throw new Error('slaghouse.html: no CDN <script> with an integrity hash (node dev/check.mjs says why)');
const [, cdnSrc, hashAlg, hashB64] = tag;
let phaser = null, served = 0;
const verifiedPhaser = body => {
  const got = createHash(hashAlg).update(body).digest('base64');
  if (got !== hashB64) throw new Error(`its ${hashAlg} is ${got}, the tag wants ${hashB64}`);
  return body;
};
if (process.env.PLAYTEST_PHASER) phaser = verifiedPhaser(await readFile(process.env.PLAYTEST_PHASER));
for (let attempt = 1; !phaser; attempt++) {
  try {
    const r = await fetch(cdnSrc, { signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    phaser = verifiedPhaser(Buffer.from(await r.arrayBuffer()));
  } catch (err) {
    if (attempt === 3) throw new Error(`couldn't fetch ${cdnSrc}: ${err.message}`);
    console.log(`note  fetching ${cdnSrc} failed (${err.message}); trying again`);
  }
}

const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYTEST_CHROME ? { executablePath: process.env.PLAYTEST_CHROME } : { channel: 'chrome' }),
  args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
});
const scripts = Object.fromEntries(await Promise.all(['harness', 'campaign-bot', 'vibe', 'twotab', 'daily', 'kinds', 'props', 'checkpoint', 'lab', 'lab-sweep', 'modes', 'tactics', 'pol', 'gore', 'wreck', 'ruin', 'pile', 'dread', 'score'].map(async f => [f, await readFile(join(here, f + '.js'), 'utf8')])));
const failures = [];
const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
const lost = [];                                                     // campaigns that lost or stalled, allowed by --min-wins
const outcomeOnly = fails => fails.every(f => !/^(harness error|page error|console error|threw)/.test(f));
const report = (name, fails, tolerate = false) => {
  if (fails.length && tolerate && outcomeOnly(fails)) { console.log(`LOST  ${name}`); for (const f of fails) console.log(`        ${f}`); lost.push(name); return; }
  if (fails.length) { console.log(`FAIL  ${name}`); for (const f of fails) console.log(`        ${f}`); failures.push(name); }
  else console.log(`ok    ${name} (${secs()})`);
};

// a fresh profile, the page on its title screen, the harness files loaded; page errors and console errors collected
async function open(ctx, files, query = '') {
  const page = ctx.pages()[0] || await ctx.newPage();
  if (!page._errs) {
    page._errs = [];
    page.on('pageerror', e => page._errs.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
    page.on('console', m => { if (m.type() === 'error') page._errs.push('console error: ' + m.text()); });
    page._pending = new Map();                                          // request -> start time, so a stuck load can say what it's waiting on
    page.on('request', r => page._pending.set(r, Date.now()));
    for (const ev of ['requestfinished', 'requestfailed']) page.on(ev, r => page._pending.delete(r));
  }
  const stuck = err => {
    const open = [...page._pending].map(([r, t]) => `${r.url().replace(origin, '').slice(0, 70)} (${((Date.now() - t) / 1000).toFixed(0)}s)`);
    return new Error(`${String(err.message).split('\n')[0]}; requests still open: ${open.join(', ') || 'none'}`);
  };
  // the game only needs its scripts (Phaser blocks the parser and the banks are deferred, so DOMContentLoaded waits
  // for all three) and then its title screen
  try { await page.goto(url + query, { waitUntil: 'domcontentloaded', timeout: 60000 }); } catch (err) { throw stuck(err); }
  try { await page.waitForFunction(() => window.game && game.scene && game.scene.getScene('Title') && game.scene.getScene('Title').sys.isActive(), null, { timeout: 60000 }); }
  catch (err) { throw stuck(err); }
  // No drawing: nothing here reads pixels, and on a runner without a GPU every stepped frame is software WebGL in
  // the GPU process all pages share. Its backlog stalled the next page's WebGL setup for minutes. VB.campaign
  // already turns rendering off for the same reason.
  await page.evaluate(() => { game.renderer.render = function () {}; });
  for (const f of ['harness', ...files]) await page.evaluate(src => { (0, eval)(src); }, scripts[f]);
  return page;
}
// Every check passes through here, so this is where --only filters. `needed` runs a check the filter left out
// because a later one that it kept uses what this one saves.
async function check(name, fn, tolerate = false, needed = false) {
  if (!wanted(name) && !needed) { skipped++; return; }
  ran++;
  const ctx = await browser.newContext();
  ctx.setDefaultTimeout(8000);
  await ctx.route(origin + '/**', serveRepo);
  await ctx.route(cdnSrc, r => { served++; return r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: phaser }); });
  try {
    const fails = await fn(ctx);
    for (const p of ctx.pages()) fails.push(...(p._errs || []));
    report(name, fails, tolerate);
  } catch (err) {
    const errs = ctx.pages().flatMap(p => p._errs || []);
    report(name, ['threw: ' + String(err && err.message || err).split('\n').slice(0, 5).join(' | '),
      ...(err.stack ? err.stack.split('\n').filter(line => line.includes('run.mjs:')).slice(0, 1) : []), ...errs]);
  } finally { await ctx.close(); }
}

try {
  if (!campaignOnly) for (const section of ['weapons', 'mobs', 'hazards']) await check('Lab sweep: ' + section, async ctx => {
    const page = await open(ctx, ['lab-sweep']);
    const result = await page.evaluate(section => labSweep(section), section);
    console.log(`      ${result.count} ${section} exercised`);
    return result.fails;
  });
  if (!sweepOnly && !campaignOnly) {
  await check('Lab menu, keyboard controls and in-room redeploy', async ctx => {
    const page = await open(ctx, []);
    const fail = [];
    const wait = async (what, predicate) => {
      try { await page.waitForFunction(predicate); }
      catch (err) {
        const info = await page.evaluate(() => ({ menu: game.scene.getScene('Title').menuSel,
          lab: SlagLab.snapshot()?.config.room, paused: SlagLab.snapshot()?.paused,
          ready: SlagLab.snapshot()?.ready, weapon: SlagLab.snapshot()?.player.weapon,
          error: document.getElementById('lab-error').textContent, focus: document.activeElement?.name }));
        throw new Error(`${what}: ${JSON.stringify(info)} (${err.message.split('\n')[0]})`);
      }
    };
    await page.keyboard.down('w'); // wrap from Campaign to Lab
    await wait('select Lab', () => game.scene.getScene('Title').menuSel === 8);
    await page.keyboard.up('w');
    // Phaser retains input events through post-step. Separate the two title actions by a game frame.
    await page.evaluate(() => new Promise(resolve => game.events.once('poststep', resolve)));
    await page.keyboard.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Slaghouse Lab' });
    await wait('open Lab from title', () => document.getElementById('lab-panel').open);
    await wait('focus Room', () => document.activeElement?.name === 'room');
    await page.keyboard.press('Tab');
    await wait('Tab to starting weapon', () => document.activeElement?.name === 'weapon');
    await panel.getByLabel('Room', { exact: true }).selectOption('encounter');
    await panel.getByLabel('Starting weapon').selectOption('rail');
    await panel.getByLabel('Invulnerable player').check();
    await panel.getByRole('button', { name: 'Deploy room' }).click();
    await wait('deploy Combat Pit', () => SlagLab.snapshot()?.ready);
    let s = await page.evaluate(() => SlagLab.snapshot());
    if (s.config.room !== 'encounter' || s.player.weapon !== 'rail' || s.enemies.length !== 7) fail.push('Combat Pit did not apply its roster and starting weapon');
    await page.keyboard.down('2');
    try { await wait('equip shotgun', () => SlagLab.snapshot()?.player.weapon === 'shotgun'); }
    finally { await page.keyboard.up('2'); }
    await page.keyboard.down('r');
    try { await wait('reset Combat Pit', () => SlagLab.snapshot()?.ready && SlagLab.snapshot().player.weapon === 'rail'); }
    finally { await page.keyboard.up('r'); }
    await page.keyboard.press('F2');
    await panel.waitFor({ state: 'visible' });
    await wait('pause on F2', () => SlagLab.snapshot()?.paused);
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    await wait('resume on Escape', () => !SlagLab.snapshot()?.paused);
    // Open and close inside one frame: the scene's pause is still queued when the panel closes (#228)
    await page.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2' }));
      document.getElementById('lab-panel').dispatchEvent(new Event('cancel', { cancelable: true }));
    });
    await wait('resume when the panel closes in the frame it opened', () => !document.getElementById('lab-panel').open && !SlagLab.snapshot()?.paused && !game.scene.getScene('Game').sys.isPaused());
    await page.keyboard.press('F2');
    await panel.getByLabel('Room', { exact: true }).selectOption('breakables');
    await panel.getByRole('button', { name: 'Deploy room' }).click();
    await wait('redeploy Breakables Bay', () => SlagLab.snapshot()?.config.room === 'breakables' && SlagLab.snapshot().ready);
    s = await page.evaluate(() => SlagLab.snapshot());
    if (!s.props.some(p => p.id === 'ladle' && p.state === 'ok')) fail.push('Breakables Bay did not build its props');
    await page.getByRole('button', { name: 'Lab controls' }).click();
    await panel.getByRole('button', { name: 'Exit to title' }).click();
    await wait('exit to title', () => game.scene.getScene('Title').sys.isActive());
    if (await page.evaluate(() => SlagLab.snapshot()) !== null) fail.push('Exit left the Lab running');
    await open(ctx, [], '?lab=yard');
    await wait('open linked room', () => document.getElementById('lab-panel').open && document.querySelector('#lab-form [name=room]').value === 'yard');
    return fail;
  });
  await check('title pages: mouse paging, an explicit BACK, and the touch-only notice', async ctx => {
    const fail = [];
    let page = await open(ctx, []);
    const at = async (x, y) => page.evaluate(([x, y]) => { const r = game.canvas.getBoundingClientRect(); return [r.left + x * r.width / VIEW_W, r.top + y * r.height / VIEW_H]; }, [x, y]);
    const click = async (x, y, button = 'left') => { const [px, py] = await at(x, y); await page.mouse.click(px, py, { button }); await page.waitForTimeout(80); };
    const title = () => page.evaluate(() => { const t = game.scene.getScene('Title'); return { sub: t.sub, sel: t.subSel }; });
    const row = name => page.evaluate(n => { const o = game.scene.getScene('Title').menuItems.find(m => m._text === n); return [o.x, o.y]; }, name);
    const wheel = async (x, y, dy) => { const [px, py] = await at(x, y); await page.mouse.move(px, py); await page.mouse.wheel(0, dy); await page.waitForTimeout(160); };
    await click(...await row('CODEX'));
    if ((await title()).sub !== 'codex') fail.push('clicking CODEX did not open it');
    await wheel(480, 260, 120);
    if ((await title()).sel < 66) fail.push('the mouse wheel did not page the CODEX forward');
    await wheel(480, 260, -120);
    if ((await title()).sel >= 66) fail.push('the mouse wheel did not page the CODEX back');
    await click(480, await page.evaluate(() => game.scene.getScene('Title').codexCount.y));
    if ((await title()).sel < 66) fail.push('clicking PAGE 1/2 did not turn the page');
    await click(480, 514);                                            // the Q/E PAGE hint
    await click(480, 500);                                            // empty space below the grid
    if ((await title()).sub !== 'codex') fail.push('a stray click closed the CODEX');
    await click(70, 64);                                              // < BACK
    if ((await title()).sub !== null) fail.push('clicking BACK did not leave the CODEX');
    await click(...await row('MEDALS'));
    const medal = await page.evaluate(() => { const r = game.scene.getScene('Title').medalRows[4].name; return [r.x + 20, r.y + 6]; });
    await click(...medal);
    if ((await title()).sub !== 'medals') fail.push('clicking a medal closed MEDALS');
    await click(480, 300, 'right');
    if ((await title()).sub !== null) fail.push('a right click did not leave MEDALS');
    await click(...await row('ARMORY'));
    const [ax, ay] = await at(480, 200); await page.mouse.move(ax, ay); await page.waitForTimeout(80);   // hovering picks the gun under the cursor
    const before = (await title()).sel;
    await wheel(480, 200, 120);
    if ((await title()).sel !== before + 13) fail.push(`the wheel on ARMORY moved from gun ${before} to ${(await title()).sel}, want one row down`);
    await click(480, 500);
    if ((await title()).sub !== 'armory') fail.push('a click off the guns closed ARMORY');
    await click(...await row('OPTIONS'));
    if ((await title()).sub !== 'armory') fail.push('fixture: the menu took a click through the ARMORY page');
    // a touch-only device: the notice shows and runs wait for a key press
    await ctx.addInitScript(() => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = q => (/pointer: coarse/.test(q) ? { matches: true } : /any-pointer: fine/.test(q) ? { matches: false } : real(q));
    });
    page = await open(ctx, []);
    const touch = await page.evaluate(() => { const t = game.scene.getScene('Title'); return { gate: t.touchGate, note: t.touchNote.visible }; });
    if (!touch.gate || !touch.note) fail.push(`a touch-only device saw no notice: ${JSON.stringify(touch)}`);
    await page.evaluate(() => game.scene.getScene('Title').menuPick(1));
    await page.waitForTimeout(500);
    if (await page.evaluate(() => game.scene.getScene('Game').sys.isActive())) fail.push('a touch-only device started OVERTIME with no keyboard or pad');
    await page.keyboard.down('Shift'); await page.waitForTimeout(70); await page.keyboard.up('Shift');
    if (await page.evaluate(() => game.scene.getScene('Title').touchNote.visible)) fail.push('a key press did not clear the touch notice');
    await page.evaluate(() => game.scene.getScene('Title').menuPick(1));
    try { await page.waitForFunction(() => game.scene.getScene('Game').sys.isActive()); }
    catch { fail.push('OVERTIME did not start after a key press on a touch device'); }
    return fail;
  });
  // Keys follow physical positions, so a non-US layout keeps WASD and the punctuation weapon keys in place, and
  // OPTIONS > KEYS rebinds them with real key input (#109): the old key's job swaps over, it's saved, and the hints follow.
  await check('keys follow the physical layout and rebind from OPTIONS > KEYS', async ctx => {
    let page = await open(ctx, []);
    const fail = [], frame = () => page.evaluate(() => new Promise(r => game.events.once('poststep', r)));
    const tap = async (key, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(key); await frame(); await frame(); } };
    const sub = () => page.evaluate(() => game.scene.getScene('Title').sub);
    await tap('ArrowDown', 7); await tap('Enter');
    if (await sub() !== 'options') fail.push(`seven downs and Enter opened '${await sub()}', not OPTIONS`);
    await tap('ArrowDown', await page.evaluate(() => OPTION_ITEMS.findIndex(o => o.id === 'keys'))); await tap('Enter');
    if (await sub() !== 'keys') fail.push(`the KEYS row opened '${await sub()}'`);
    await tap('ArrowDown', await page.evaluate(() => BIND_ROWS.findIndex(r => r[0] === 'SPACE'))); await tap('Enter');
    if (await page.evaluate(() => game.scene.getScene('Title').capture) !== 'SPACE') fail.push('Enter on JUMP did not wait for a key');
    await tap('KeyK');
    let r = await page.evaluate(() => ({ space: BINDS.SPACE.join(), k: BINDS.K.join(), saved: JSON.parse(localStorage.getItem('slaghouse.binds') || '{}').SPACE?.join(),
      hint: HINT1, slot: SLOT_KEYS[SLOT_NAMES.indexOf('K')], capture: game.scene.getScene('Title').capture }));
    if (r.space !== 'KeyK' || r.k !== 'Space' || r.saved !== 'KeyK' || r.capture) fail.push(`rebinding JUMP to K: JUMP ${r.space}, slot K ${r.k}, saved ${r.saved}, still waiting ${r.capture}`);
    if (!r.hint.startsWith('A/D MOVE  K JUMP') || r.slot !== 'SP') fail.push(`after the rebind the hint reads '${r.hint.slice(0, 20)}' and slot 24 shows '${r.slot}'`);
    // a fresh page keeps the binding, and a run reads it: K jumps, Space picks slot 24, and keys go by position
    page = await open(ctx, []);
    await page.evaluate(() => { RUNMODE = 'endless'; T.boot(); T.run(300); });
    const held = async (key, names) => { await page.keyboard.down(key); const v = await page.evaluate(n => { T.run(34); return n.map(x => T.g().keys[x].isDown); }, names); await page.keyboard.up(key); await page.evaluate(() => T.run(34)); return v; };
    r = { k: await held('KeyK', ['SPACE', 'K']), space: await held('Space', ['K', 'SPACE']) };
    if (r.k.join() !== 'true,false' || r.space.join() !== 'true,false') fail.push(`after a reload K held [JUMP, slot 24] ${r.k}, Space held [slot 24, JUMP] ${r.space}`);
    const hud = await page.evaluate(() => game.scene.getScene('Hud').hint1._text);
    if (!hud.includes('K JUMP')) fail.push(`the HUD hint strip reads '${hud.slice(0, 24)}'`);
    r = await page.evaluate(() => {                     // AZERTY: the key at W's place prints Z, and the one at [ prints a caret
      const send = (type, code, key) => window.dispatchEvent(new KeyboardEvent(type, { code, key, bubbles: true }));
      send('keydown', 'KeyW', 'z'); T.run(34); const w = T.g().keys.W.isDown, z = T.g().keys.Z.isDown; send('keyup', 'KeyW', 'z'); T.run(34);
      const before = T.g().weapon; send('keydown', 'BracketLeft', '^'); T.run(34); send('keyup', 'BracketLeft', '^'); T.run(34);
      return { w, z, before, after: T.g().weapon, slot: SLOT_NAMES.indexOf('OPEN_BRACKET') };
    });
    if (!r.w || r.z) fail.push(`the key at W's place (printing Z) pressed W ${r.w}, Z ${r.z}`);
    if (r.after !== r.slot) fail.push(`the key at [ (printing ^) moved from slot ${r.before + 1} to ${r.after + 1}, want ${r.slot + 1}`);
    // RESET ALL puts every key back
    page = await open(ctx, []);
    await tap('ArrowDown', 7); await tap('Enter');
    await tap('ArrowDown', await page.evaluate(() => OPTION_ITEMS.findIndex(o => o.id === 'keys'))); await tap('Enter');
    const resetRow = await page.evaluate(() => game.scene.getScene('Title').keyRows.findIndex(x => x[0] === 'reset'));
    await tap('PageDown', Math.floor(resetRow / 10)); await tap('ArrowDown', resetRow % 10); await tap('Enter');
    r = await page.evaluate(() => ({ space: BINDS.SPACE.join(), k: BINDS.K.join(), saved: JSON.parse(localStorage.getItem('slaghouse.binds') || '{}').SPACE?.join(), hint: HINT1 }));
    if (r.space !== 'Space' || r.k !== 'KeyK' || r.saved !== 'Space' || !r.hint.startsWith('A/D MOVE  SPACE JUMP')) fail.push(`RESET ALL left JUMP ${r.space}, slot K ${r.k}, saved ${r.saved}`);
    return fail;
  });
  await check('pad buttons rebind from OPTIONS > KEYS, swap on a clash, work in a run after a reload, and reset (#167)', async ctx => {
    const stub = () => page.evaluate(() => {
      window.__pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0 })) };
      navigator.getGamepads = () => [window.__pad];
    });
    let page = await open(ctx, []);
    await stub();
    const fail = [], frames = n => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : game.events.once('poststep', f)); game.events.once('poststep', f); }), n);
    const pad = async b => { await page.evaluate(b => { window.__pad.buttons[b].value = 1; }, b); await frames(3); await page.evaluate(b => { window.__pad.buttons[b].value = 0; }, b); await frames(3); };
    const title = () => page.evaluate(() => { const ts = game.scene.getScene('Title'); return { sub: ts.sub, capture: ts.capture, note: ts.keyNote._text }; });
    await page.evaluate(() => { const ts = game.scene.getScene('Title'); ts.showSub('keys'); ts.subSel = ts.keyRows.findIndex(r => r[0] === 'pad.jump'); ts.refreshSub(); });
    await pad(0);                                                     // A on PAD JUMP: it waits for a button, and the A that picked it doesn't count
    let t = await title();
    if (t.capture !== 'pad.jump') fail.push(`A on PAD JUMP did not wait for a button (capture ${t.capture})`);
    await pad(2);                                                     // X: jump moves to X, and kick takes A
    let r = await page.evaluate(() => ({ binds: { ...PAD_BINDS }, saved: JSON.parse(localStorage.getItem('slaghouse.binds') || '{}').pad, hint: HINT_PAD1, sub: game.scene.getScene('Title').sub }));
    t = await title();
    if (r.binds.jump !== 2 || r.binds.kick !== 0 || r.saved?.jump !== 2 || r.saved?.kick !== 0) fail.push(`X for JUMP left jump ${r.binds.jump}, kick ${r.binds.kick}, saved ${JSON.stringify(r.saved)}`);
    if (!/X JUMP/.test(r.hint) || !/A KICK/.test(r.hint) || !/MOVED TO A/.test(t.note)) fail.push(`after the swap the hint reads '${r.hint}' and the note '${t.note}'`);
    if (t.capture || r.sub !== 'keys') fail.push(`the KEYS page was still waiting (${t.capture}) or left (${r.sub}) after the button`);
    // a fresh page keeps the buttons, and a run reads them: X jumps, A kicks
    page = await open(ctx, []);
    await stub();
    r = await page.evaluate(() => {
      RUNMODE = 'endless'; T.boot(); T.setup(0); T.run(600);
      const g = T.g(), b = g.player.body, press = (i, ms = 50) => { window.__pad.buttons[i].value = 1; T.run(ms); window.__pad.buttons[i].value = 0; };
      const binds = { ...PAD_BINDS };
      const k0 = g.kickReady, a0 = b.bottom; press(0, 120); const kicked = g.kickReady !== k0, aRose = a0 - b.bottom; T.run(900);
      const y0 = b.bottom; press(2, 120); const rose = y0 - b.bottom; T.run(900);
      return { binds, kicked, aRose, rose };
    });
    if (r.binds.jump !== 2 || r.binds.kick !== 0) fail.push(`after a reload the pad binds are ${JSON.stringify(r.binds)}`);
    if (r.rose < 8) fail.push(`after a reload X (now JUMP) lifted the player ${Math.round(r.rose)} px`);
    if (!r.kicked || r.aRose > 2) fail.push(`after a reload A (now KICK) ${r.kicked ? 'kicked' : 'did not kick'} and lifted the player ${Math.round(r.aRose)} px`);
    // RESET ALL puts the pad back too
    page = await open(ctx, []);
    await page.evaluate(() => { const ts = game.scene.getScene('Title'); ts.showSub('keys'); ts.subSel = ts.keyRows.findIndex(x => x[0] === 'reset'); ts.subKey('ok'); });
    r = await page.evaluate(() => ({ binds: { ...PAD_BINDS }, saved: JSON.parse(localStorage.getItem('slaghouse.binds') || '{}').pad, hint: HINT_PAD1, two: HINT_PAD2 }));
    if (r.binds.jump !== 0 || r.binds.kick !== 2 || r.saved?.jump !== 0) fail.push(`RESET ALL left the pad binds ${JSON.stringify(r.binds)}`);
    if (r.hint !== 'LS MOVE  RS AIM  RT FIRE  A JUMP  B DASH  X KICK  Y HOOK  LT MINE  RB SENTRY' || r.two !== 'HOLD LB WHEEL  DPAD UP/DOWN CYCLE  KICK GLOWING FOES  START PAUSE') fail.push(`the default pad hints read '${r.hint}' / '${r.two}'`);
    return fail;
  });
  await check('Lab setup keeps your changes across rooms, tallies the roster, and works with a gamepad', async ctx => {
    const fail = [];
    let page = await open(ctx, []);
    const panel = page.getByRole('dialog', { name: 'Slaghouse Lab' });
    const form = () => page.evaluate(() => { const f = document.getElementById('lab-form').elements; return { room: f.room.value, weapon: f.weapon.value, difficulty: f.difficulty.value, groups: document.getElementById('lab-groups').children.length, tally: document.getElementById('lab-tally').textContent, deploy: !document.querySelector('#lab-form button[type=submit]').disabled, focus: document.activeElement?.name || document.activeElement?.textContent, notice: document.getElementById('lab-error').textContent }; });
    await page.evaluate(() => game.scene.getScene('Title').menuPick(8));
    await panel.waitFor({ state: 'visible' });
    // changing Room keeps what you set; untouched fields take the new room's preset
    await panel.getByLabel('Starting weapon').selectOption('rail');
    await panel.getByLabel('Difficulty').selectOption('2');
    await panel.getByRole('button', { name: 'Add group' }).click();
    const before = await form();
    await panel.getByLabel('Room', { exact: true }).selectOption('encounter');
    let f = await form();
    if (f.weapon !== 'rail' || f.difficulty !== '2' || f.groups !== before.groups) fail.push(`changing Room dropped the setup: ${JSON.stringify({ before, after: f })}`);
    // a live tally, and Deploy waits while the roster is over the limit
    await page.locator('#lab-groups [data-field=count]').last().fill('20');
    f = await form();
    if (!/Enemies \d+ \/ 16/.test(f.tally) || f.deploy) fail.push(`a roster over 16 left Deploy on or showed no tally: ${f.tally}`);
    await page.locator('#lab-groups [data-field=count]').last().fill('1');
    if (!(await form()).deploy) fail.push('Deploy stayed off once the roster fit again');
    await panel.getByRole('button', { name: 'Back' }).click();
    await panel.waitFor({ state: 'hidden' });
    // ?lab= with an unknown room says so
    page = await open(ctx, [], '?lab=nowhere');
    await panel.waitFor({ state: 'visible' });
    f = await form();
    if (!f.notice.includes('nowhere') || f.room !== 'range') fail.push(`?lab=nowhere opened ${f.room} with notice '${f.notice}'`);
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    // a standard-mapped pad opens the Lab, moves and changes fields, deploys, and backs out of LAB CONTROLS
    page = await open(ctx, []);                                       // a plain title: the cursor starts on CAMPAIGN
    await page.evaluate(() => {
      window.__pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0 })) };
      navigator.getGamepads = () => [window.__pad];
    });
    const down = b => page.evaluate(b => { window.__pad.buttons[b].value = 1; }, b), up = b => page.evaluate(b => { window.__pad.buttons[b].value = 0; }, b);
    const pad = async b => { await down(b); await page.waitForTimeout(80); await up(b); await page.waitForTimeout(80); };
    await pad(12);                                                    // D-pad up from CAMPAIGN wraps to LAB
    if (await page.evaluate(() => game.scene.getScene('Title').menuSel) !== 8) fail.push('D-pad up did not reach LAB');
    await down(0);
    await panel.waitFor({ state: 'visible' });
    await page.waitForTimeout(150);                                   // A still held: the dialog must not act on it
    f = await form();
    if (f.focus !== 'room' || f.room !== 'range') fail.push(`the A press that opened the Lab also acted in it: ${JSON.stringify(f)}`);
    await up(0); await page.waitForTimeout(80);
    await pad(13);
    if ((await form()).focus !== 'weapon') fail.push('D-pad down did not move to Starting weapon');
    const w0 = (await form()).weapon;
    await pad(15);
    const w1 = (await form()).weapon;
    if (w1 === w0) fail.push('D-pad right did not change the starting weapon');
    await pad(12); await pad(12); await pad(12);                      // weapon -> room -> Back -> Deploy room
    if ((await form()).focus !== 'Deploy room') fail.push(`D-pad up did not wrap round to Deploy room: focus ${(await form()).focus}`);
    await pad(0);
    try { await page.waitForFunction(w => SlagLab.snapshot()?.ready && SlagLab.snapshot().player.weapon === w, w1); }
    catch { fail.push('A on Deploy room did not deploy with the chosen weapon'); return fail; }
    if (await panel.isVisible()) fail.push('the dialog stayed open after deploying');
    await pad(9);                                                     // Start pauses the run
    await page.waitForFunction(() => game.scene.getScene('Hud').pauseOn);
    for (let n = 0; n < 12 && await page.evaluate(() => PAUSE_ITEMS[game.scene.getScene('Hud').pSel].id) !== 'controls'; n++) await pad(13);
    await pad(0);
    await panel.waitFor({ state: 'visible' });
    await pad(1);                                                     // B closes LAB CONTROLS and leaves the pause menu up
    await panel.waitFor({ state: 'hidden' });
    await page.waitForTimeout(120);
    const after = await page.evaluate(() => ({ pauseOn: game.scene.getScene('Hud').pauseOn, paused: SlagLab.snapshot()?.paused }));
    if (!after.pauseOn || !after.paused) fail.push(`B on LAB CONTROLS also left the pause menu: ${JSON.stringify(after)}`);
    return fail;
  });
  await check('Lab presets, combat, snapshots, clean reset and save isolation', async ctx => {
    const page = await open(ctx, ['lab']);
    return page.evaluate(() => checkLab());
  });
  }
  if (!labOnly && !sweepOnly && !campaignOnly) {
  await check('mid-run R and the pause menu ask before restarting or quitting', async ctx => {
    // Real key and pad input on the live game loop. Each key is held across a frame: keyboard.press() lands keydown
    // and keyup in one frame, and Phaser's Key.onUp clears _justDown before JustDown sees it.
    const page = await open(ctx, []);
    const fail = [];
    const wait = async (what, predicate, arg) => {
      try { await page.waitForFunction(predicate, arg); }
      catch (err) {
        const info = await page.evaluate(() => { const g = T.g(), h = game.scene.getScene('Hud'); return { title: game.scene.getScene('Title').sys.isActive(), state: g?.state, paused: g?.paused, pauseOn: h?.pauseOn, pSel: h?.pSel, pConfirm: h?.pConfirm, armed: h?.rArmLbl.visible }; });
        throw new Error(`${what}: ${JSON.stringify(info)} (${err.message.split('\n')[0]})`);
      }
    };
    const hold = async key => { await page.keyboard.down(key); await page.waitForTimeout(70); await page.keyboard.up(key); await page.waitForTimeout(60); };
    const pad = async button => {
      await page.evaluate(b => { window.__pad.buttons[b].value = 1; }, button); await page.waitForTimeout(70);
      await page.evaluate(b => { window.__pad.buttons[b].value = 0; }, button); await page.waitForTimeout(60);
    };
    const hud = () => page.evaluate(() => { const h = game.scene.getScene('Hud'); return { pSel: h.pSel, pConfirm: h.pConfirm, pauseOn: h.pauseOn, id: PAUSE_ITEMS[h.pSel].id }; });
    const sameRun = () => page.evaluate(() => T.g().stats === window.__run);
    const startCampaign = async () => {
      await page.evaluate(() => { const ts = game.scene.getScene('Title'); ts.showSub('campaign'); ts.subSel = 1; ts.subKey('ok'); });
      await wait('start a campaign', () => T.g()?.sys.isActive() && T.g().state === 'play' && !T.g().needReset);
      await page.evaluate(() => { T.g().hurtPlayer = () => false; window.__run = T.g().stats; });   // the stub outlives scene.restart()
    };
    const newRun = async what => {
      await wait(what, () => T.g().stats !== window.__run && T.g().state === 'play' && !T.g().needReset && !T.g().paused);
      await page.evaluate(() => { window.__run = T.g().stats; });
    };
    const pickRow = async id => {                                       // walk the pause list to a row with W / S
      for (let n = 0; n < PAUSE_ROWS && (await hud()).id !== id; n++) await hold((await hud()).pSel < await page.evaluate(i => PAUSE_ITEMS.findIndex(r => r.id === i), id) ? 's' : 'w');
      if ((await hud()).id !== id) throw new Error(`could not reach the ${id} row`);
    };
    const PAUSE_ROWS = await page.evaluate(() => PAUSE_ITEMS.length);
    await page.evaluate(() => {                                         // a standard-mapped pad, so B and Start can be pressed
      window.__pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0 })) };
      navigator.getGamepads = () => [window.__pad];
    });
    await startCampaign();

    // one R arms the prompt and keeps the run; it clears after RESTART_CONFIRM_MS; two R inside the window restart
    await hold('r');
    await wait('first R shows the prompt', () => game.scene.getScene('Hud').rArmLbl.visible);
    if (!await sameRun()) fail.push('the first R restarted the run');
    await wait('the prompt clears', () => !game.scene.getScene('Hud').rArmLbl.visible, null);
    if (!await sameRun()) fail.push('the run restarted when the R prompt ran out');
    await hold('r'); await hold('r');
    await newRun('two R presses restart');
    // pausing clears a pending R
    await hold('r');
    await wait('R armed before pausing', () => game.scene.getScene('Hud').rArmLbl.visible);
    await hold('Escape');
    await wait('Esc pauses', () => game.scene.getScene('Hud').pauseOn);
    if (await page.evaluate(() => T.g().restartArmUntil) !== 0) fail.push('pausing left the R prompt armed');
    await hold('Escape');
    await wait('Esc resumes', () => !game.scene.getScene('Hud').pauseOn && !T.g().paused);
    await hold('r');
    await wait('R after resuming only asks', () => game.scene.getScene('Hud').rArmLbl.visible);
    if (!await sameRun()) fail.push('R after resuming restarted at once: the pause did not clear the pending R');
    await wait('the prompt clears', () => !game.scene.getScene('Hud').rArmLbl.visible, null);

    // the pause menu: ends don't wrap, RESTART and QUIT ask once, and every way out of the ask keeps the game paused
    await hold('Escape');
    await wait('pause', () => game.scene.getScene('Hud').pauseOn);
    await hold('w');
    if ((await hud()).id !== 'resume') fail.push('W on RESUME moved the selection');
    await pickRow('quit');
    await hold('s');
    if ((await hud()).id !== 'quit') fail.push('S on QUIT TO TITLE moved the selection');
    await pickRow('restart');
    const asks = async how => {
      await hold('Enter');
      const h = await hud();
      if (h.pConfirm !== h.pSel || !h.pauseOn || !await sameRun()) fail.push(`the first RESTART pick did not ask (${how})`);
    };
    const cancelled = async how => {
      const h = await hud();
      if (h.pConfirm !== -1 || !h.pauseOn || !await page.evaluate(() => T.g().paused) || !await sameRun()) fail.push(`${how} did not cancel the RESTART ask and stay paused: ${JSON.stringify(h)}`);
    };
    await asks('before moving off'); await hold('s'); await cancelled('moving off'); await hold('w');
    await asks('before Esc'); await hold('Escape'); await cancelled('Esc');
    await asks('before B'); await pad(1); await cancelled('B');
    await asks('before Start'); await pad(9); await cancelled('Start');
    await asks('before the second pick'); await hold('Enter');
    await newRun('a second RESTART pick restarts');
    await hold('Escape');
    await wait('pause again', () => game.scene.getScene('Hud').pauseOn);
    await pickRow('quit');
    await hold('Enter');
    if ((await hud()).pConfirm !== (await hud()).pSel) fail.push('the first QUIT TO TITLE pick did not ask');
    if (await page.evaluate(() => game.scene.getScene('Title').sys.isActive())) fail.push('the first QUIT TO TITLE pick quit');
    await hold('Enter');
    await wait('a second QUIT pick reaches the title', () => game.scene.getScene('Title').sys.isActive());

    // R on the results screen still acts on the first press (the Lab's single-press R is in the Lab menu check)
    await startCampaign();
    await wait('the first squad', () => T.g().enemiesLeft > 0);        // a campaign spares the player while no foe is due
    await page.evaluate(() => { const g = T.g(); delete g.hurtPlayer; g.hurtPlayer(9999, g.player.x, { iframes: false }); });
    await wait('the results screen', () => T.g().overShown, null);
    await hold('r');
    await newRun('R on the results screen restarts at once');
    await page.evaluate(() => { delete T.g().hurtPlayer; });
    return fail;
  });
  await check('the pause menu hides a perk draft, blur pauses, and mute shows and is remembered', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [], expect = (ok, msg) => { if (!ok) fails.push(msg); };
      RUNMODE = 'endless'; T.boot(); T.run(300);
      const g = T.g(), hud = game.scene.getScene('Hud'), row = id => PAUSE_ITEMS.findIndex(r => r.id === id);
      BUS.emit('perks', PERKS.slice(0, 3).map(p => p.id)); T.run(50);
      expect(hud.perkOn && hud.perkTitle.visible, 'fixture: the perk draft did not show');
      g.pauseGame(); T.run(50);
      expect(hud.pauseOn && !hud.perkTitle.visible && !hud.perkCards.some(c => c.name.visible), 'the perk draft stayed visible under the pause menu');
      hud.pausePick(row('resume')); T.run(50);
      expect(!hud.pauseOn && hud.perkOn && hud.perkTitle.visible && hud.perkCards[0].name.visible, 'the perk draft did not come back after RESUME');
      hud.pickPerk(0); T.run(50);
      BUS.emit('wavecard', 'OVERTIME 2', 'TEST'); g.keys.TAB.isDown = true; T.run(100);   // hold Tab: the wheel opens
      expect(g.wheelOn && !hud.wcTitle.visible, 'the wave card showed through the open weapon wheel');
      g.keys.TAB.isDown = false; T.run(50);
      expect(hud.wcTitle.visible, 'the wave card did not come back when the wheel closed');
      window.dispatchEvent(new Event('blur')); T.run(50);
      expect(g.paused && hud.pauseOn, 'a window blur did not pause the run');
      hud.pausePick(row('resume')); T.run(50);
      const flash = OPTS.flash; OPTS.flash = 0; hud.flashA = 0; hud.onFlash(0.3);
      expect(Math.abs(hud.flashA - 0.075) < 1e-9, `a REDUCED flash came out at ${hud.flashA}`);
      OPTS.flash = flash;
      expect(!Sfx.muted, 'fixture: a fresh profile starts muted');
      g.keys.M.isDown = true; g.keys.M._justDown = true; T.run(17); g.keys.M.isDown = false;
      expect(Sfx.muted && localStorage.getItem('slaghouse.muted') === '1', 'M did not mute and remember it');
      T.run(17);
      expect(hud.lblMute.visible, 'the HUD showed no MUTED marker');
      g.pauseGame(); T.run(50);
      expect(hud.pItems[row('music')]._text === 'MUSIC: MUTED' && hud.pItems[row('sfx')]._text === 'SFX: MUTED', `the pause menu volume rows read ${hud.pItems[row('music')]._text} / ${hud.pItems[row('sfx')]._text}`);
      hud.pSel = row('music'); hud.pStep(row('music'), -1, false);
      expect(!Sfx.muted && localStorage.getItem('slaghouse.muted') === '0', 'changing a volume while muted did not unmute');
      return [...fails, ...T.errs];
    });
  });
  await check('weapon cards and the hint strip follow the last input device', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      window.__pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0 })) };
      navigator.getGamepads = () => [window.__pad];
      const pad = () => { window.__pad.buttons[8].value = 1; T.run(50); window.__pad.buttons[8].value = 0; T.run(50); };   // Back: no action in a run
      RUNMODE = 'campaign'; T.boot(); T.run(300);
      const g = T.g(), hud = game.scene.getScene('Hud');
      g.issueWeapons(['shotgun']); T.run(50);
      const shown = () => `card '${hud.unlockCards[0].key._text}', hints '${hud.hint1._text.slice(0, 8)}'`;
      const want = (pad, what) => {
        const card = hud.unlockCards[0].key._text, hints = hud.hint1._text;
        if (pad ? card !== 'HOLD LB FOR WHEEL' || hints !== HINT_PAD1 : card !== '2 TO EQUIP' || hints !== HINT1) fails.push(`${what}: ${shown()}`);
      };
      want(false, 'before any pad input');
      pad(); want(true, 'after pad input');
      window.dispatchEvent(new MouseEvent('mousemove')); T.run(50); want(false, 'after moving the mouse');
      pad(); want(true, 'after pad input again');
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })); T.run(50); want(false, 'after a key press');
      return [...fails, ...T.errs];
    });
  });
  await check('a loading screen shows while Phaser loads, and a failed load offers a retry', async ctx => {
    const fail = [];
    await ctx.unroute(cdnSrc);                                         // hold Phaser back so the page has to wait on it
    await ctx.route(cdnSrc, async r => { await new Promise(res => setTimeout(res, 1500)); return r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: phaser }); });
    let page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'commit' });
    try { await page.waitForFunction(() => document.getElementById('boot') && !window.Phaser, null, { timeout: 1200 }); }
    catch { fail.push('the loading screen was not in the page while Phaser was still loading'); }
    await page.waitForFunction(() => window.game?.scene?.getScene?.('Title')?.sys.isActive(), null, { timeout: 60000 });
    const up = await page.evaluate(() => ({ boot: !!document.getElementById('boot'), sfx: !!window.SLAG_SFX, sfxLoading: !!Sfx.bankLoading, music: !!window.SLAG_MUSIC,
      musicAsked: Object.keys(Music.pend).length + Object.keys(Music.bank).length }));
    if (up.boot) fail.push('the loading screen stayed up over the title');
    if (!up.sfx || !up.sfxLoading || !up.music || !up.musicAsked) fail.push(`the deferred audio banks weren't ready when the title started its audio: ${JSON.stringify(up)}`);
    await page.close();
    await ctx.unroute(cdnSrc);
    await ctx.route(cdnSrc, r => r.abort());                           // no Phaser at all
    page = await ctx.newPage();
    page.on('pageerror', () => {});                                    // the expected "Phaser missing" throw
    await page.goto(url, { waitUntil: 'load' });
    const down = await page.evaluate(() => ({ failed: document.getElementById('boot')?.classList.contains('failed'), retry: !!document.querySelector('#boot button'), text: document.getElementById('boot')?.textContent || '' }));
    if (!down.failed || !down.retry || /prototype/i.test(down.text)) fail.push(`a blocked Phaser left ${JSON.stringify(down)}`);
    await page.close();
    return fail;
  });
  await check('a saved mute is applied when the page loads', async ctx => {
    await ctx.addInitScript(() => { try { localStorage.setItem('slaghouse.muted', '1'); } catch (err) { /* no storage */ } });
    const page = await open(ctx, []);
    const r = await page.evaluate(() => ({ muted: Sfx.muted, opt: OPTS.muted, hint: game.scene.getScene('Title').menuHint._text }));
    return r.muted === true && r.opt === 1 && r.hint.includes('MUTED') ? [] : [`slaghouse.muted = 1 loaded as ${JSON.stringify(r)}`];
  });
  await check('two tabs: lifetime stats, codex and campaign save', async ctx => {
    const page = await open(ctx, ['twotab']);
    return (await page.evaluate(() => { RUNMODE = 'campaign'; T.boot(); T.run(300); return TT.check(); })).fails;
  });
  await check('DAILY keeps its day past 00:00 UTC', async ctx => {
    const page = await open(ctx, ['daily']);
    return (await page.evaluate(() => { RUNMODE = 'daily'; T.boot(); T.run(300); return DY.check(); })).fails;
  });
  await check('campaign patrol, weapon access, reinforcement break and staged blackout', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.progression())).fails;
  });
  await check('Furnace squads arrive in stages and the Gunship warns before attacking', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.furnacePacing())).fails;
  });
  await check('MOON BOOTS and LIGHTS OUT last through the Slag Rain hazards', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.mutatorHazards())).fails;
  });
  await check('low gravity is called before it starts and before it ends, and the vents restart with a tell', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.modifierCues())).fails;
  });
  await check('a run reset clears the multi-kill label', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.hudReset())).fails;
  });
  await check('the campaign lift waits for a clear area, shields you in the car and opens the next act on its arrival (#189)', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.liftRoute())).fails;
  });
  await check("Meltdown's valve crews count toward the act, a knock sets the wheel back slowly, and the lift waits for the shaft to cool (#189)", async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.valveRoute())).fails;
  });
  await check("Act 05's breaker cuts the power and starts the Smelter in the same arena (#189)", async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.breakerRoute())).fails;
  });
  await check("OVERTIME's lift waits for you to walk in, and BOSS RUSH's last arena has no way out (#189)", async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.modeLifts())).fails;
  });
  await check('Gravity Loss Linkers descend from all three ceiling pockets', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.linkerRecovery())).fails;
  });
  await check('every arena lets the player reach every standing cell and get back to the start', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      // the player's graph, long drops and wall climbs included (#125): every standing cell reaches the start and back
      const graphs = [...ARENAS.map(A => [A.name, A.grid]), ...CAMPAIGN_ARENAS.filter((A, i) => A.grid !== ARENAS[i].grid).map(A => [A.name + ' (campaign)', A.grid])];
      for (const [name, grid] of graphs) {
        const nav = buildNav(grid), N = nav.nodes.length, fwd = nav.nodes.map(() => []), back = nav.nodes.map(() => []);
        nav.nodes.forEach((n, k) => n.edges.forEach(e => { fwd[k].push(e.to); back[e.to].push(k); }));
        const s = nav.id(4, 24);
        if (s < 0) { fails.push(`${name}: no standing cell at the start (4,24)`); continue; }
        const bfs = adj => { const seen = new Uint8Array(N); seen[s] = 1; const q = [s]; while (q.length) for (const t of adj[q.shift()]) if (!seen[t]) { seen[t] = 1; q.push(t); } return seen; };
        const f = bfs(fwd), b = bfs(back), cell = k => `(${nav.nodes[k].x},${nav.nodes[k].y})`;
        const away = [...Array(N).keys()].filter(k => !f[k]), stuck = [...Array(N).keys()].filter(k => !b[k]);
        if (away.length) fails.push(`${name}: ${away.length} cells can't be reached from the start, e.g. ${away.slice(0, 4).map(cell).join(' ')}`);
        if (stuck.length) fails.push(`${name}: ${stuck.length} cells have no way back to the start, e.g. ${stuck.slice(0, 4).map(cell).join(' ')}`);
      }
      return [...fails, ...T.errs];
    });
  });
  await check('a Gunship can cross every arena at its cruise height (#200)', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      // The Gunship holds TUNE.GUNSHIP.alt (give or take a 5 px bob) and collides with solid tiles and girders, but not
      // gratings. A wall across the rows its body fills at that height splits the arena: one that warps in on one side
      // stays there for the whole fight (#194, #195). The bob's top only grazes the row above, so that row doesn't count.
      const fails = [], T = TUNE.GUNSHIP, bh = ENEMY.gunship.bh;
      const r0 = Math.floor((T.alt - bh / 2) / TS), r1 = Math.floor((T.alt + bh / 2 - 1) / TS), wall = c => c === '#' || c === 'x' || c === 'g';
      for (const [mode, list] of [['campaign', CAMPAIGN_ARENAS], ['OVERTIME', ARENAS]]) for (const A of list) {
        const blocked = c => { for (let r = r0; r <= r1; r++) if (wall(A.grid[r][c])) return true; return false; };
        const parts = []; let from = null;
        for (let c = 1; c < MAP_W - 1; c++) {
          if (!blocked(c) && from === null) from = c;
          if ((blocked(c) || c === MAP_W - 2) && from !== null) { parts.push([from, blocked(c) ? c - 1 : c]); from = null; }
        }
        if (parts.length !== 1) fails.push(`${mode} ${A.name} (${A.sub}): walls across rows ${r0}-${r1} split the Gunship's flight into ${parts.length} parts, columns ${parts.map(p => p.join('-')).join(', ')}`);
      }
      return fails;
    });
  });
  await check('no blast can strand a solid deck: the reinforced steps hold and keep every deck in reach (#188)', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      // Every campaign and OVERTIME arena (not the Lab rooms) with each breakable tile that isn't reinforced blown away.
      const reachable = (nav, sx, sy) => {                             // the player's moves: any edge with a finite player cost
        const s = nav.id(sx, sy), seen = new Uint8Array(nav.nodes.length);
        if (s < 0) return seen;
        seen[s] = 1; const q = [s];
        while (q.length) for (const ed of nav.nodes[q.shift()].edges) if (Number.isFinite(ed.playerCost ?? ed.cost) && !seen[ed.to]) { seen[ed.to] = 1; q.push(ed.to); }
        return seen;
      };
      const arenas = [...ARENAS.map(A => [A.name, A]), ...CAMPAIGN_ARENAS.filter((A, i) => A.grid !== ARENAS[i].grid).map(A => [A.name + ' (campaign)', A])];
      for (const [name, A] of arenas) {
        const grid = A.grid, [sx, sy] = A.spawns.player, W = grid[0].length;
        NAV = buildNav(grid);
        const hard = reinforcedTiles(grid, sx, sy), before = reachable(NAV, sx, sy), decks = NAV.nodes.filter((n, i) => before[i] && grid[n.y + 1] && grid[n.y + 1][n.x] === '#');
        const bare = grid.map((row, y) => [...row].map((c, x) => (TILE_HP[c] && !hard.has(y * W + x) ? '.' : c)));
        const nav = buildNav(bare), after = reachable(nav, sx, sy);
        const cut = decks.filter(n => { const k = nav.id(n.x, n.y); return k < 0 || !after[k]; });
        if (cut.length) fails.push(`${name}: ${cut.length} solid deck cells can be stranded by blasts, e.g. ${cut.slice(0, 4).map(n => `(${n.x},${n.y})`).join(' ')}`);
      }
      // In play: a reinforced crate, girder and grating ring and stand through a 999 tile-damage blast; a loose neighbour breaks.
      RUNMODE = 'campaign'; T.boot();
      const kinds = { x: 'crate', g: 'girder', '=': 'grating' }, found = {};
      for (let arena = 0; arena < CAMPAIGN_ARENAS.length && Object.keys(found).length < 3; arena++) {
        const g = T.setup(arena);
        for (const k of g.hardTiles) {
          const tx = k % MAP_W, ty = Math.floor(k / MAP_W), c = g.tileAt(tx, ty);
          if (!kinds[c] || found[c]) continue;
          const nx = [tx - 1, tx + 1].find(x => g.tileAt(x, ty) === c && !g.hardTiles.has(ty * MAP_W + x));
          if (nx === undefined) continue;
          found[c] = true;
          g.explode(tx * TS + 8, ty * TS + 8, { ...TUNE.ROCKET, tileDamage: 999 }); T.run(1500);
          if (g.tileAt(tx, ty) !== c) fails.push(`${g.A.name}: the reinforced ${kinds[c]} at (${tx},${ty}) broke in a blast`);
          if (g.tileAt(nx, ty) === c) fails.push(`${g.A.name}: the loose ${kinds[c]} at (${nx},${ty}) beside a reinforced one survived a 999 tile-damage blast`);
        }
      }
      for (const c of Object.keys(kinds)) if (!found[c]) fails.push(`no campaign arena has a reinforced ${kinds[c]} with a loose one beside it to test`);
      return [...fails, ...T.errs];
    });
  });
  await check('upper catwalks and responsive wall jumps', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.traversal())).fails;
  });
  await check('late campaign stages hazard warnings, weapon issues and boss machinery', async ctx => {
    const page = await open(ctx, ['checkpoint']);
    return (await page.evaluate(() => CP.latePacing())).fails;
  });
  await check('a recycled gib crumbles where it lay and draws no seeded random numbers for it', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      RUNMODE = 'campaign'; T.boot();
      const g = T.setup(0), view = g.cameras.main.worldView, cx = view.centerX, cy = view.centerY;
      for (let i = 0; i < g.gibList.length; i++) g.spawnGib('g_chunk', cx - 30 + (i % 20) * 3, cy, 0, 0);
      const spawnCounting = () => {                                    // one more gib, counting its Math.random draws
        const real = Math.random; let n = 0;
        Math.random = () => { n++; return real(); };
        try { g.spawnGib('g_chunk', cx, cy - 40, 0, 0); } finally { Math.random = real; }
        return n;
      };
      const old = g.gibList[g.gibCursor], at = { x: old.x, y: old.y }, n0 = g.cfx.live.length;
      const recycled = spawnCounting();
      const crumble = g.cfx.live.slice(n0).filter(p => Math.hypot(p.x - at.x, p.y - at.y) < 6).length;
      if (!crumble) fails.push(`the recycled gib at (${Math.round(at.x)},${Math.round(at.y)}) vanished with no crumble`);
      g.gibList[5].disableBody(true, true);
      const fresh = spawnCounting();
      if (recycled !== fresh) fails.push(`recycling a gib drew ${recycled} seeded random numbers, a free one ${fresh}`);
      return [...fails, ...T.errs];
    });
  });
  await check('every run mode keeps its own wave total, lifetime stats and record', async ctx => {
    const page = await open(ctx, ['modes']);
    return (await page.evaluate(() => RMC.check())).fails;
  });
  await check('every enemy bullet comes from spawnEBullet with its per-shot fields reset (#203)', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      RUNMODE = 'endless'; T.boot();
      const g = T.setup(0), stale = { active: true, x: 0, y: 0 };
      // Each spawner, from a foe aiming level along open floor, and the shot it should make.
      const shots = [
        ['sniper', 'sniperShoot', { tex: 'sbullet', size: 4, life: 1.2, snipe: true, keg: null }],
        ['jet', 'jetShoot', { tex: 'ebullet', size: 3, life: 1.4, snipe: false, keg: null }],
        ['jugg', 'juggShoot', { tex: 'ebullet', size: 3, life: 1.4, snipe: false, keg: null }],
        ['gunship', 'gunshipGun', { tex: 'ebullet', size: 3, life: 1.4, snipe: false, keg: null }],
        ['enforcer', 'enforcerShoot', { tex: 'ebullet', size: 3, life: 1.4, snipe: false, keg: null }],
        ['enforcer', 'enforcerShoot', { tex: 'ebullet', size: 3, life: 1.4, snipe: false, keg: 'drum' }],
      ];
      T.tp(90, 24); T.run(200);
      for (const [kind, method, want] of shots) {
        for (const b of g.ebulletList) { if (b.active) b.disableBody(true, true); Object.assign(b, { life: 99, snipe: !want.snipe, keg: stale }); }   // last shots' leftovers
        const e = g.spawnEnemy(kind, 60, 24); T.run(17);
        e.dir = 1; e.aimA = 0; e.keg = want.keg === 'drum' ? stale : null;
        if (kind === 'gunship') e.body.reset(60 * TS, 20 * TS);
        g[method](e);
        const b = g.ebulletList.find(o => o.active);
        if (!b) { fails.push(`${method}: no bullet`); }
        else {
          const got = { tex: b.texture.key, size: Math.round(b.body.width), life: b.life, snipe: b.snipe, keg: b.keg === stale ? 'drum' : b.keg };
          if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(`${method}${want.keg ? ' at a drum' : ''}: ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
        }
        e.alive = false; e.disableBody(true, true); if (e.glow) e.glow.setVisible(false);
      }
      for (const b of g.ebulletList) { if (b.active) b.disableBody(true, true); Object.assign(b, { life: 99, snipe: true, keg: stale }); }
      const d = g.spawnEBullet(400, 300, 0, 200, 5);
      if (!d || d.texture.key !== 'ebullet' || Math.round(d.body.width) !== 3 || d.life !== 1.6 || d.snipe || d.keg !== null) fails.push(`spawnEBullet's defaults gave ${d && JSON.stringify({ tex: d.texture.key, size: d.body.width, life: d.life, snipe: d.snipe, keg: !!d.keg })}`);
      return [...fails, ...T.errs];
    });
  });
  await check('every enemy kind spawns, takes a hit and dies cleanly', async ctx => {
    const page = await open(ctx, ['kinds']);
    return (await page.evaluate(() => { RUNMODE = 'campaign'; T.boot(); T.run(300); return KC.check(); })).fails;
  });
  await check('foes lead their shots, climb to you, spread out, light drums, cover each other and split up to search', async ctx => {
    const page = await open(ctx, ['tactics']);
    return (await page.evaluate(() => AT.check())).fails;
  });
  await check('the cosmetic layer shows a hit, a kill, a wind-up, a blast, a hurt foe, a chain, a weapon swap and a long fall (#230)', async ctx => {
    const page = await open(ctx, ['pol']);
    return (await page.evaluate(() => PL.check())).fails;
  });
  await check('the gore layer shows a hit, a kill, a headshot, the trail off a hurt foe, a shot and a burst corpse, a blast, a broken tile, a chipped wall, a kill-cam, a hurt player, wet boots, your death, each weapon kill of its own, the GORE option, the aftermath and the fall of a boss, and draws no seeded random number', async ctx => {
    const page = await open(ctx, ['gore']);
    return (await page.evaluate(() => GO.check())).fails;
  });
  await check('a burst body throws more chunks, a blast hits tiles harder and reaches drums further, and a fast chunk hurts a foe once', async ctx => {
    const page = await open(ctx, ['wreck']);
    return (await page.evaluate(() => WK.check())).fails;
  });
  await check('the ruin rules: fire burns a crate through and leaves fire where it stood, a drum leaves its fuel burning, and a big blast of yours under solid ceiling drops blocks', async ctx => {
    const page = await open(ctx, ['ruin']);
    return (await page.evaluate(() => RU.check())).fails;
  });
  await check('the pile rules: chunks and corpses stay longer, a dead machine leaves oil that burns and does not slow, every arena has three more drums, and a kill by fire, current, cold or acid throws no red', async ctx => {
    const page = await open(ctx, ['pile']);
    return (await page.evaluate(() => PI.check())).fails;
  });
  await check('the dread rules: a foe beside one that bursts runs from it, a foe in oil skids, and a rail slug goes through three crates', async ctx => {
    const page = await open(ctx, ['dread']);
    return (await page.evaluate(() => DR.check())).fails;
  });
  await check('the carnage score: a crush kill, an oil fire kill, a kill on a scared foe and a drum chain each add style and call out', async ctx => {
    const page = await open(ctx, ['score']);
    return (await page.evaluate(() => SC.check())).fails;
  });
  await check('flying bosses close in over the Wrecking Yard ball without being hit, and the ball alone breaks no Overseer node', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      RUNMODE = 'bossrush'; Sfx.muted = true; T.boot();
      for (const kind of ['overseer', 'crucible', 'conductor']) {
        Math.random = seeded(178);
        const g = T.setup(3), W = g.wreck, [bx, by] = g.A.points.B[0];
        T.tp(50, 17); T.run(100);                                      // on the dais, under the swing
        g.warpIn(kind, [bx, by], true); T.run(2500);                   // the warp, then the intro hover
        const e = g.enemies.getChildren().find(o => o.alive && o.kind === kind);
        if (!e) { fails.push(`${kind}: did not warp in`); continue; }
        const nodes = (e.nodes || []).slice(), pb = g.player.body;
        let near = Infinity, nearAt = null;
        for (let t = 0; t < 12000; t += 100) {
          T.run(100);
          if (!e.alive) break;
          const d = Math.hypot(e.body.center.x - pb.center.x, e.body.center.y - pb.center.y);
          if (d < near) { near = d; if (d < 180 && nearAt === null) nearAt = t; }
          if (!Number.isFinite(e.x + e.y) || e.x < 0 || e.x > LW || e.y < 0 || e.y > LH) { fails.push(`${kind}: left the world at (${e.x}, ${e.y})`); break; }
        }
        if (W.hit.has(e)) fails.push(`${kind}: the wrecking ball hit it`);
        if (nearAt === null || nearAt > 6000) fails.push(`${kind}: never came within 180 px of a player on the dais in 6 s (closest ${Math.round(near)} px)`);
        if (kind === 'overseer') {
          if (nodes.length !== 4) fails.push(`overseer: ${nodes.length} nodes, want 4`);
          const hurt = nodes.filter(n => !n.alive || n.hp < n.def.hp);
          if (hurt.length) fails.push(`overseer: ${hurt.length} nodes lost HP with nobody shooting (the ball swung through them)`);
        }
      }
      return [...fails, ...T.errs];
    });
  });
  await check('every OVERTIME boss fights and falls in ARENAS 06-10 with the machinery running (#179)', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      RUNMODE = 'endless'; T.boot();
      const arenas = ARENAS.map((A, i) => i).filter(i => !CAMPAIGN_ARENAS[i]);
      for (const ai of arenas) for (const [kind] of OT_BOSSES) {
        T.seed(179 + ai);
        const g = T.setup(ai), [bx, by] = g.A.points.B[0], tag = `${kind} in ${g.A.name}`;
        g.warpIn(kind, [bx, by], FLIERS.has(kind)); T.run(1500);
        const e = g.enemies.getChildren().find(o => o.alive && o.kind === kind);
        if (!e) { fails.push(`${tag}: did not warp in`); continue; }
        let bad = null, stuck = 0;
        for (let t = 0; t < 10000 && !bad; t += 250) {                  // the player can't die here: T.setup heals every hit
          T.run(250);
          const b = e.body;
          if (!Number.isFinite(e.x + e.y + b.velocity.x + b.velocity.y)) bad = `non-finite position or speed (${e.x}, ${e.y})`;
          else if (e.x < 0 || e.x > LW || e.y < 0 || e.y > LH) bad = `left the world at (${Math.round(e.x)}, ${Math.round(e.y)})`;
          else if (!e.def.noClip && !e.under && g.solidAt(b.center.x, b.center.y) && (stuck += 250) >= 2000) bad = `stuck inside solid tiles at (${Math.round(b.center.x)}, ${Math.round(b.center.y)})`;
          else if (!g.solidAt(b.center.x, b.center.y)) stuck = 0;
        }
        if (bad) { fails.push(`${tag}: ${bad}`); continue; }
        for (let n = 0; n < 80 && e.alive; n++) {                      // strike it down through its phases
          for (const nd of e.nodes || []) if (nd.alive) g.killEnemy(nd, 1, 0, 'nail');
          if (!e.under) g.damageEnemy(e, e.def.hp * 0.12, 0, -1, 'nail');
          T.run(300);
        }
        if (e.alive) { fails.push(`${tag}: still alive at ${Math.round(e.hp)} HP after 80 strikes (phase ${e.phase}, ai ${e.ai})`); continue; }
        T.run(3000);
        const live = g.xb ? ['waves', 'pools', 'blades', 'orbs'].flatMap(L => g.xb[L].filter(h => h.src === e && !h.dead).map(() => L)) : [];
        if (live.length) fails.push(`${tag}: ${live.length} of its hazards still live 3 s after it fell (${[...new Set(live)].join(', ')})`);
      }
      return [...fails, ...T.errs];
    });
  });
  await check('every breakable prop goes off cleanly in every arena', async ctx => {
    const page = await open(ctx, ['props']);
    return (await page.evaluate(() => { RUNMODE = 'campaign'; T.boot(); T.run(300); return PR.check(); })).fails;
  });
  await check('spills stop at a ledge, and electric hits light spilt water', async ctx => {
    const page = await open(ctx, ['props']);
    return page.evaluate(() => PR.spills());
  });
  await check('every weapon that hits drums hits breakable props too', async ctx => {
    const page = await open(ctx, ['props']);
    return page.evaluate(() => PR.weapons());
  });
  await check('early campaign prop contact damage on Normal', async ctx => {
    const page = await open(ctx, ['props']);
    return page.evaluate(() => PR.campaignContactDamage());
  });
  await check('a seeded stretch of play draws the same random numbers however fast the audio clock runs (#176)', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [];
      Sfx.init();                                                      // sound live, as after the title's start
      const real = Sfx.ctx;
      if (!real) return ['fixture: no audio context'];
      RUNMODE = 'campaign'; OPTS.diff = 1; T.boot();
      const draws = step => {                                          // the audio clock moves `step` s per read
        T.seed(426);
        let clock = 0, n = 0;
        Sfx.ctx = new Proxy(real, { get: (o, k) => (k === 'currentTime' ? (clock += step) : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) });
        const g = T.setup(1, true); g.startWave(2);
        const seededRandom = Math.random; Math.random = () => { n++; return seededRandom(); };
        try { T.run(6000); } finally { Math.random = seededRandom; Sfx.ctx = real; }
        return n;
      };
      const crawl = draws(1e-6), race = draws(10);
      if (crawl !== race) fails.push(`six seconds of the Furnace drew ${crawl} random numbers with a slow audio clock and ${race} with a fast one`);
      return [...fails, ...T.errs];
    });
  });
  await check('campaign bot clears the Blackout ceiling creeper and disguised mimic', async ctx => {
    const page = await open(ctx, ['campaign-bot']);
    return page.evaluate(() => {
      T.seed(91);
      RUNMODE = 'campaign'; T.boot(); T.run(300);
      const g = T.g();
      g.time.removeAllEvents(); g.wave = 1; g.enemiesLeft = 2; g.applyMod('dark');
      const creeper = g.spawnEnemy('creeper', 68, 2), mimic = g.spawnEnemy('mimic', 95, 24);
      const fails = [];
      const drive = campaignBot();
      for (let i = 0; i < 3600 && g.enemiesLeft && g.state === 'play'; i++) { drive(g); T.run(17); }
      if (creeper.alive || mimic.alive || g.enemiesLeft || g.stats.kills !== 2) {
        fails.push(`Blackout stalled with ${creeper.hp} creeper HP, ${mimic.hp} mimic HP and ${g.stats.kills}/2 kills`);
      }
      return [...fails, ...T.errs];
    });
  });
  await check('a hurt campaign bot passes over a pickup it cannot reach and clears Blackout (#187)', async ctx => {
    const page = await open(ctx, ['campaign-bot']);
    return page.evaluate(() => {
      T.seed(91);
      RUNMODE = 'campaign'; T.boot(); T.run(300);
      const g = T.g();
      g.time.removeAllEvents(); g.wave = 1; g.enemiesLeft = 2; g.applyMod('dark');
      const creeper = g.spawnEnemy('creeper', 68, 2), mimic = g.spawnEnemy('mimic', 95, 24);
      const [stuck, ...rest] = g.pickups;                               // one medkit hangs under the ceiling, out of any reach,
      for (const k of rest) k.taken = true;                             // and the others are gone
      stuck.x = 72; stuck.y = 40; stuck.img.setPosition(72, 40); stuck.glow.setPosition(72, 40);
      g.hp = 50;
      const fails = [], drive = campaignBot();
      let c;
      for (let i = 0; i < 3600 && g.enemiesLeft && g.state === 'play'; i++) { c = drive(g); g.hp = Math.min(g.hp, 50); T.run(17); }
      if (creeper.alive || mimic.alive || g.enemiesLeft) fails.push(`at 50 HP Blackout stalled with ${creeper.hp} creeper HP and ${mimic.hp} mimic HP (passed over ${c?.passedHeals} pickups)`);
      return [...fails, ...T.errs];
    });
  });
  await check('a campaign bot whose rail shots only break crates leaves the spot, then hurts the foe (#218)', async ctx => {
    const page = await open(ctx, ['campaign-bot']);
    return page.evaluate(() => {
      T.seed(91);
      RUNMODE = 'campaign'; T.boot(); T.run(300);
      const g = T.g(), fails = [];
      g.time.removeAllEvents(); g.wave = 1; g.enemiesLeft = 1;
      for (const k of g.pickups) k.taken = true;
      // A grunt in the one-tile gap between the centre block and a stack of loose crates ten deep and four high. The rail
      // punches through three tiles a shot, so every line to the grunt starts out as cover the rail can't clear.
      for (let ty = 21; ty <= 24; ty++) for (let tx = 58; tx <= 67; tx++) g.grid[ty][tx] = 'x';
      g.breakDirty = true; g.rebuildNav();
      const rail = weaponSlot('rail');
      if (!g.weaponSlots.includes(rail)) g.weaponSlots.push(rail);
      g.locked.delete(rail);
      const foe = g.spawnEnemy('grunt', 57, 24), hp0 = foe.hp;
      g.standStill = () => {}; foe.def = Object.assign(Object.create(foe.def), { update: 'standStill' });   // it neither moves nor shoots
      T.run(1200); T.tp(68, 24); T.run(100);
      if (!foe.alive || g.los(g.player.x, g.player.y - 2, foe.body.center.x, foe.body.center.y)) fails.push('fixture: the grunt is not behind the stack');
      const drive = campaignBot(), secs = i => (i * 17 / 1000).toFixed(1);
      let c, marked = null, left = null, hurt = null;
      for (let i = 0; i < 1200 && hurt === null; i++) {
        c = drive(g); T.run(17);
        if (!marked && c.blindSpots) marked = { x: g.player.x, y: g.player.y, at: secs(i) };
        if (marked && left === null && Math.hypot(g.player.x - marked.x, g.player.y - marked.y) > 40) left = secs(i);
        if (foe.hp < hp0 || !foe.alive) hurt = secs(i);
        if (hurt !== null && left === null) fails.push(`the bot hurt the grunt at ${hurt} s by firing into the stack from one spot, with ${c.blindSpots} blind spots marked`);
      }
      if (!marked) fails.push(`the bot never marked its spot blind while its rail shots only broke crates (at ${c.x},${c.y}, ${g.weaponSlots.includes(rail) ? 'rail' : 'no rail'})`);
      else if (left === null || left > 6) fails.push(`the bot marked its spot blind at ${marked.at} s and ${left === null ? 'never left it' : `left it at ${left} s`}, want within 6 s`);
      if (hurt === null) fails.push(`the grunt took no damage in 20 s (bot at ${c.x},${c.y}, ${c.blindSpots} blind spots)`);
      return [...fails, ...T.errs];
    });
  });
  // The bot's fire edge and Slag Wyrm rules (#215, #216) on ARENA 01's left floor, cleared of crates (#232). The Wyrm
  // checks take the decks above it out too: with one in reach the bot gets clear of a Wyrm whether or not it reads
  // the tell. Each check fails with its rule taken out of campaign-bot.js.
  const bareFloor = decks => {
    T.seed(91);
    RUNMODE = 'campaign'; T.boot(); T.run(300);
    const g = T.g();
    g.time.removeAllEvents(); g.wave = 1; g.enemiesLeft = 1;
    for (const k of g.pickups) k.taken = true;
    for (let ty = decks ? 9 : 22; ty <= 24; ty++) for (let tx = 2; tx <= 37; tx++) if ((decks ? 'x=g' : 'x').includes(g.grid[ty][tx])) g.grid[ty][tx] = '.';
    g.breakDirty = g.onewayDirty = true; g.rebuildNav();               // the girders' one-way bodies go with them
    return g;
  };
  await check('a campaign bot waits at the edge of a burning patch on its way to a foe, then hurts the foe (#232)', async ctx => {
    const page = await open(ctx, ['campaign-bot']);
    await page.evaluate(src => { window.bareFloor = (0, eval)(src); }, `(${bareFloor})`);
    return page.evaluate(() => {
      const g = bareFloor(false), fails = [];
      const foe = g.spawnEnemy('grunt', 34, 24), hp0 = foe.hp;
      g.standStill = () => {}; foe.def = Object.assign(Object.create(foe.def), { update: 'standStill' });   // it neither moves nor shoots
      T.run(1200); T.tp(4, 24); T.run(100);
      g.spawnFirePatch(9 * TS + 8, 24 * TS);                            // 5 tiles ahead, between the bot and where it can hit the grunt from
      const P = g.puddles.find(Q => Q.fire);
      if (!P) return ['fixture: no fire patch on the floor'];
      const burns = [], hurtPlayer = g.hurtPlayer;
      g.hurtPlayer = function (...a) { const r = hurtPlayer.apply(this, a); if (r) burns.push(`${a[0]} at x ${Math.round(g.player.x)}`); return r; };
      const drive = campaignBot(), edge = P.x - P.w / 2;
      let near = false, hurt = null, c;
      for (let i = 0; i < 700 && hurt === null; i++) {
        c = drive(g); T.run(17);
        if (g.puddles.includes(P) && g.player.x > edge - 40) near = true;
        if (foe.hp < hp0 || !foe.alive) hurt = (i * 17 / 1000).toFixed(1);
      }
      if (!near) fails.push('fixture: the bot never came up to the burning patch while it burned');
      if (burns.length) fails.push(`the bot took ${burns.length} hit(s) on its way through burning ground: ${burns.join(', ')}`);
      if (hurt === null) fails.push(`the grunt took no damage in 12 s (bot at ${c.x},${c.y})`);
      return [...fails, ...T.errs];
    });
  });
  await check('a campaign bot leaves a spot where its shots at a foe in plain sight do no harm (#239)', async ctx => {
    const page = await open(ctx, ['campaign-bot']);
    await page.evaluate(src => { window.bareFloor = (0, eval)(src); }, `(${bareFloor})`);
    return page.evaluate(() => {
      const g = bareFloor(false), fails = [];
      const foe = g.spawnEnemy('grunt', 20, 24);
      g.standStill = () => {}; foe.def = Object.assign(Object.create(foe.def), { update: 'standStill' });   // it neither moves nor shoots
      const damageEnemy = g.damageEnemy;
      g.damageEnemy = function (e, ...a) { return e === foe ? false : damageEnemy.call(this, e, ...a); };   // every shot at it is wasted
      T.run(1200); T.tp(6, 24); T.run(100);
      const drive = campaignBot();
      let parked = null, marked = null, left = null, c;
      for (let i = 0; i < 1200 && left === null; i++) {
        c = drive(g); T.run(17);
        const t = i * 17 / 1000, clear = g.los(g.player.x, g.player.y - 2, foe.body.center.x, foe.body.center.y);
        if (!marked && c.blindSpots) marked = { t, x: c.x, clear };
        else if (!marked && clear && c.move === 0 && c.grounded) parked ??= t;
        if (marked && Math.abs(c.x - marked.x) > 40) left = t;
      }
      T.trig(false);
      if (parked === null) fails.push('fixture: the bot never stood still with a clear line to the grunt');
      if (!marked) fails.push(`the bot never gave up its spot in 20 s of shots that did no harm (at ${c.x},${c.y})`);
      else if (!marked.clear) fails.push('fixture: the bot had no clear line when it gave up the spot, so this was the old rule');
      else if (left === null) fails.push(`the bot marked its spot at ${marked.t.toFixed(1)} s and never left it`);
      return [...fails, ...T.errs];
    });
  });
  await check("a Welder's turret is gone a second after the last counted foe falls (#240)", async ctx => {
    const page = await open(ctx, []);
    await page.evaluate(src => { window.bareFloor = (0, eval)(src); }, `(${bareFloor})`);
    return page.evaluate(() => {
      const g = bareFloor(false), fails = [];
      T.tp(4, 24);
      const welder = g.spawnEnemy('welder', 30, 24), turret = g.spawnEnemy('turret', 33, 24);
      Object.assign(turret, { summoned: true, owner: welder, aggro: true }); welder.turrets.push(turret);   // as updateWelder builds one
      T.run(200);
      g.damageEnemy(welder, 999, 0, -1, 'crush');
      if (welder.alive) return ['fixture: the welder survived'];
      if (g.enemiesLeft !== 0) return [`fixture: ${g.enemiesLeft} counted foe(s) left after the welder fell`];
      if (!turret.alive) fails.push('fixture: the turret fell with the welder, not after the wave ended');
      T.run(1000);
      if (turret.alive) fails.push(`the turret was still up a second after the last counted foe fell (${Math.ceil(turret.hp)} HP)`);
      return [...fails, ...T.errs];
    });
  });
  for (const pattern of ['skim', 'breach']) await check(`a campaign bot takes no hit from a Slag Wyrm that ${pattern === 'skim' ? 'skims along its floor' : 'breaches under it'} (#232)`, async ctx => {
    const page = await open(ctx, ['campaign-bot']);
    await page.evaluate(src => { window.bareFloor = (0, eval)(src); }, `(${bareFloor})`);
    return page.evaluate(pattern => {
      const g = bareFloor(true), fails = [];
      T.tp(24, 24); T.run(100);
      const e = g.spawnEnemy('wyrm', 30, 24);
      for (let i = 0; i < 600 && e.ai !== 'under'; i++) { e.cd = 99; T.run(17); }   // buried, and held there until the tell below
      if (e.ai !== 'under') return ['fixture: the Wyrm never went under'];
      const hits = [], wyrmTouch = g.wyrmTouch, hurtPlayer = g.hurtPlayer;
      let touching = false;
      g.wyrmTouch = function (...a) { touching = true; try { return wyrmTouch.apply(this, a); } finally { touching = false; } };
      g.hurtPlayer = function (...a) { const r = hurtPlayer.apply(this, a); if (r && touching) hits.push(`${a[0]} at x ${Math.round(g.player.x)}`); return r; };
      e.ux = g.player.body.center.x;
      const random = Math.random;
      Math.random = () => (pattern === 'skim' ? 0.9 : 0.2);              // wyrmTell picks a breach under 0.45
      try { g.wyrmTell(e, g.time.now); } finally { Math.random = random; }
      if (e.ai !== 'tell' || e.pattern !== pattern) return [`fixture: the Wyrm told ${e.ai} ${e.pattern}, want a ${pattern}`];
      const drive = campaignBot(), b = g.player.body;
      let erupted = null, passed = null;
      for (let i = 0; i < 500 && e.ai !== 'under'; i++) {
        e.cd = 99; drive(g); T.run(17);
        if (e.ai === 'leap' && erupted === null) erupted = Math.abs(b.center.x - e.ex);
        if (e.ai === 'leap' && e.hy < e.floorY - 2 && passed === null && Math.abs(e.hx - b.center.x) < 16) passed = { feet: Math.round(b.bottom), ground: b.blocked.down || b.touching.down };
      }
      if (erupted === null) fails.push('fixture: the Wyrm never came up');
      if (pattern === 'breach' && erupted !== null && erupted < 46) fails.push(`the bot stood ${Math.round(erupted)} px from the column when the Wyrm erupted, want 46 or more`);
      if (pattern === 'skim' && passed && passed.ground && Math.abs(passed.feet - e.floorY) < 40) fails.push(`the bot stood on the floor the Wyrm skimmed as its head passed (feet at ${passed.feet})`);
      if (hits.length) fails.push(`the Wyrm hit the bot: ${hits.join(', ')}`);
      return [...fails, ...T.errs];
    }, pattern);
  });
  await check('ammo crate cook-offs and scenery blasts leave accuracy alone', async ctx => {
    const page = await open(ctx, ['props']);
    return page.evaluate(() => PR.accuracy());
  });
  // Where Ogg Opus won't decode (older Safari), the game fetches the AAC copies of both banks and plays sampled sound
  // from them; a browser that decodes Opus never asks for them (#44).
  for (const opus of [false, true]) await check(opus ? 'a browser that decodes Ogg Opus never loads the AAC banks'
    : 'without Ogg Opus the game loads the AAC banks and plays sampled SFX and music', async ctx => {
    if (!opus) await ctx.addInitScript(() => {                         // decodeAudioData rejects Ogg data, as older Safari does
      const P = (window.BaseAudioContext || window.AudioContext).prototype, decode = P.decodeAudioData;
      P.decodeAudioData = function (buf, ok, bad) {
        if (String.fromCharCode(...new Uint8Array(buf, 0, 4)) !== 'OggS') return decode.call(this, buf, ok, bad);
        const err = new DOMException('Unable to decode audio data', 'EncodingError');
        if (bad) bad(err);
        return Promise.reject(err);
      };
    });
    const asked = [];                                                  // audio can start while the page loads, so listen first
    ctx.on('request', r => { if (/_aac\.js$/.test(r.url())) asked.push(r.url().split('/').pop()); });
    const page = await open(ctx, []);
    await page.evaluate(() => { Sfx.init(); Music.start(); Music.track('title'); });
    await page.waitForFunction(() => Sfx.bankDone && Music.bank.title && (Sfx.opus !== false || window.SLAG_SFX === window.SLAG_SFX_AAC), null, { timeout: 60000 });
    const r = await page.evaluate(() => ({ opus: Sfx.opus, aac: window.SLAG_SFX === window.SLAG_SFX_AAC && window.SLAG_MUSIC === window.SLAG_MUSIC_AAC,
      takes: Object.keys(Sfx.bank).length, sounds: Object.keys(window.SLAG_SFX).length, sfx: Sfx.bankOk(), music: Music.sampled() }));
    const fails = [];
    if (opus && (r.opus !== true || asked.length || r.aac)) fails.push(`an Opus browser asked for ${asked.join(', ') || 'nothing'} and ended on ${r.aac ? 'the AAC banks' : 'the Opus banks'} (probe ${r.opus})`);
    if (!opus && (r.opus !== false || !r.aac || asked.length !== 2)) fails.push(`without Opus the probe said ${r.opus}, the AAC banks ${r.aac ? 'took over' : 'did not take over'}, requests: ${asked.join(', ') || 'none'}`);
    if (r.takes !== r.sounds || !r.sfx || !r.music) fails.push(`${r.takes} of ${r.sounds} sounds decoded, SFX ${r.sfx ? 'SAMPLED' : 'UNAVAILABLE'}, music ${r.music ? 'SAMPLED' : 'not sampled'}`);
    return fails;
  });
  await check('lifetime TIME counts OVERTIME runs that end by R or quit, once each', async ctx => {
    const page = await open(ctx, []);
    return page.evaluate(() => {
      const fails = [], stored = () => JSON.parse(localStorage.getItem('slaghouse.life') || '{}').time || 0;
      const near = (got, want, what) => { if (Math.abs(got - want) > 1) fails.push(`${what}: lifetime TIME went up ${got.toFixed(1)} s, want about ${want} s`); };
      RUNMODE = 'endless'; T.boot(); T.run(300);
      const g = T.g(), t0 = stored();
      g.hurtPlayer = () => false;                                       // the stub outlives scene.restart(), so the run stays alive
      T.run(11000); g.restartRun(); T.run(300);
      near(stored() - t0, 11.3, 'R mid-run');
      T.run(10000);
      game.events.emit('hidden'); T.run(500); game.events.emit('visible');
      near(stored() - t0, 21.6, 'hiding the tab');
      g.quitToTitle(); T.run(300);                                       // QUIT TO TITLE from the pause menu
      near(stored() - t0, 21.6, 'quit after hiding the tab');
      T.boot(); T.run(300);
      const g2 = T.g(), t1 = stored();
      delete g2.hurtPlayer; T.run(4000);
      g2.hurtPlayer(9999, g2.player.x, { iframes: false }); T.run(2000);
      if (!g2.overShown) fails.push('fixture: the run did not reach its results screen');
      g2.quitToTitle(); T.run(300);
      near(stored() - t1, 5.6, 'death, then quit from the results screen');
      return [...fails, ...T.errs];
    });
  });
  let saved = null;
  await check('?act=N saves a test start, asks before replacing a checkpoint, and counts toward nothing lifetime (#173)', async ctx => {
    let page = await open(ctx, ['checkpoint'], '?act=2');
    const fails = (await page.evaluate(() => CP.actStart(2))).fails;
    const asked = [];
    page.on('dialog', d => { asked.push(d.message()); return asked.length === 1 ? d.dismiss() : d.accept(); });
    page = await open(ctx, ['checkpoint'], '?act=4');                   // turned down: the act 2 checkpoint stays
    const kept = await page.evaluate(() => campaignCheckpoint()?.arena);
    if (asked.length !== 1 || kept !== 1) fails.push(`with a checkpoint saved, ?act=4 asked ${asked.length} time(s) and left act ${kept + 1}, want one question and act 2 kept`);
    page = await open(ctx, ['checkpoint'], '?act=4');                   // confirmed: replaced, and played
    fails.push(...(await page.evaluate(() => CP.actStart(4, true))).fails);
    if (asked.length !== 2) fails.push(`the confirmed ?act=4 asked ${asked.length - 1} time(s), want once`);
    return fails;
  });
  const legacyName = 'legacy campaign checkpoint keeps its equipped weapon', damagedName = what => `damaged campaign save (${what}) falls back to New Campaign`;
  const fromSave = [legacyName, ...['weapon out of range', 'arena with no act', 'unknown perk'].map(damagedName)];   // built from the save below
  const usesSave = fromSave.some(wanted);
  await check('campaign checkpoint: save, reload, Continue, die, retry the act', async ctx => {
    let page = await open(ctx, ['checkpoint']);
    const s = await page.evaluate(() => CP.save());
    if (s.fails.length) return s.fails;
    saved = await page.evaluate(() => localStorage.getItem(CAMPAIGN_KEY));
    page = await open(ctx, ['checkpoint']);                               // a real reload: same profile, new page state
    const r = await page.evaluate(snap => CP.resume(snap), s.snap);
    if (r.fails.length) return r.fails;
    return (await page.evaluate(snap => CP.retry(snap), s.snap)).fails;
  }, false, usesSave);
  const damaged = { 'not JSON': '{"checkpoint": {', 'no checkpoint fields': '{"checkpoint":{"arena":1,"wave":2},"cleared":false}' };
  if (saved) {
    const c = JSON.parse(saved);
    damaged['weapon out of range'] = JSON.stringify({ ...c, checkpoint: { ...c.checkpoint, weapon: 999 } });
    damaged['arena with no act'] = JSON.stringify({ ...c, checkpoint: { ...c.checkpoint, arena: 5 } });
    await check(legacyName, async ctx => {
      let page = await open(ctx, []);
      await page.evaluate(payload => {
        const legacy = JSON.parse(payload);
        delete legacy.checkpoint.revision;
        legacy.checkpoint.weapon = weaponSlot('nuke');
        legacy.checkpoint.stats.kills = 34;                         // 32 base foes cleared, plus two extras in the old opening acts
        legacy.checkpoint.totalEnemies = 98;
        localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(legacy));
      }, saved);
      page = await open(ctx, ['checkpoint']);
      return (await page.evaluate(() => CP.legacy())).fails;
    });
    damaged['unknown perk'] = JSON.stringify({ ...c, checkpoint: { ...c.checkpoint, perks: { ...c.checkpoint.perks, nope: true } } });
  } else skipped += fromSave.length;                                   // no save to build them from: still part of the total (#234)
  for (const [what, payload] of Object.entries(damaged)) {
    await check(damagedName(what), async ctx => {
      let page = await open(ctx, []);
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), ['slaghouse.campaign.v1', payload]);
      page = await open(ctx, ['checkpoint']);
      return (await page.evaluate(() => CP.damaged())).fails;
    });
  }
  }
  // --min-wins counts over the whole set, so it only applies when --only keeps every seed; otherwise each must win
  const campaignName = seed => `${brutal ? 'Brutal' : 'Normal'} campaign seed ${seed} clears all five acts`;
  const tally = minWins !== null && campaignSeeds.every(seed => wanted(campaignName(seed)));
  if (campaignOnly || (!quick && !labOnly && !sweepOnly)) for (const seed of campaignSeeds) {
    await check(campaignName(seed), async ctx => {
      const page = await open(ctx, ['campaign-bot', 'vibe']);
      const r = await page.evaluate(async ({ seed, brutal }) => {
        // Hold the simulation clock and game RNG steady across fresh browser profiles.
        T.seed(seed);
        game.loop.now = game.loop.time = 10000;
        OPTS.diff = DIFFS.findIndex(d => d.name === (brutal ? 'BRUTAL' : 'NORMAL'));
        RUNMODE = 'campaign'; T.boot(); T.run(300);
        return await VB.campaign(1500);
      }, { seed, brutal });
      console.log(`      seed ${seed}: ${r.state}, ${r.kills}/${r.total} kills, ${r.pending} pending, ${r.remaining.length} survivors, ${Math.round(r.hp)} HP at finish (${Math.round(r.minHp)} minimum), ${r.control?.blindSpots ?? 0} blind spots, ${r.control?.passedHeals ?? 0} pickups passed over, ${r.simFps} sim fps; ${r.waves.join('; ')}`);
      const fails = [];
      if (r.difficulty !== (brutal ? 'BRUTAL' : 'NORMAL')) fails.push(`unexpected difficulty: ${r.difficulty}`);
      if (r.state !== 'won') fails.push(`state ${r.state}, want won (stopped at ${r.kills}/${r.total} kills)`);
      for (let i = 1; i <= 10; i++) if (!r.waves.some(w => w.startsWith(`w${i}/`))) fails.push(`campaign skipped operation ${i}`);
      if (r.kills !== r.total || r.pending !== 0) fails.push(`${r.kills}/${r.total} kills and ${r.pending} pending`);
      if (r.remaining.length) fails.push('survivors: ' + r.remaining.join('; '));
      if (r.leftBehind.length) fails.push('enemies left at act transitions: ' + r.leftBehind.join('; '));
      if (r.bossCleanup.length) fails.push('summons still alive a second after the Smelter fell: ' + r.bossCleanup.join('; '));
      if (r.state !== 'won') fails.push('controller: ' + JSON.stringify({ ...r.control, hp: r.hp, killer: r.killer }));
      if (r.state !== 'won') fails.push('campaign: ' + JSON.stringify(r.campaign));
      fails.push(...r.errs.map(e => 'harness error: ' + e));
      return fails;
    }, tally);
  }
  if (tally && (campaignOnly || (!quick && !labOnly && !sweepOnly))) {
    const kind = brutal ? 'Brutal' : 'Normal', failed = failures.filter(n => n.startsWith(`${kind} campaign seed `)).length;
    const won = campaignSeeds.length - lost.length - failed;
    report(`${won} of ${campaignSeeds.length} ${kind} campaigns won, ${minWins} needed`, won >= minWins ? [] : [`lost: ${lost.join('; ') || 'none'}`]);
  }
} finally {
  await browser.close();
}
if (only && !ran) usageError(`--only=${only.join('|')} matches none of the ${skipped} checks this run selects`);
console.log(`\nnote  Verified Phaser was served to ${served} page load(s).`);
if (only) console.log(`note  --only ran ${ran} of ${ran + skipped} checks.`);
if (failures.length) { console.log(`${failures.length} check(s) failed.`); process.exit(1); }
console.log(`All play-test checks passed (${secs()}).`);
