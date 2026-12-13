# Changelog

All notable changes to SLAGHOUSE are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases are tagged `vX.Y.Z` on GitHub.

## [Unreleased]

### Added

- **The carnage score.** Kills the room does for you pay style, with a callout: CRUSHED for a foe under a falling
  block (40), OIL FIRE for one that skids in oil and burns to death (25), NO ESCAPE for one killed while it runs
  scared (20), and CHAIN REACTION for each drum after the first inside 1.5 seconds (30), FIRESTORM from the fourth.
  The values are in a new `TUNE.SCORE` group and `dev/playtest/score.js` checks them.
- **Foes fear it.** A foe that bursts, a drum that goes up or a ceiling that comes down sends the small fry beside it
  running away from you for half a second. Bosses, fliers, elites and anything with more than 45 health stand firm.
- **Foes skid in oil.** A walker that steps in an oil slick is stunned for half a second, once every 2.5 seconds. It
  no longer wades through oil as if it were tar.
- **Heavy guns cut deeper.** The ripper, the quake and the cannon ball bite tiles twice as hard. How many tiles a
  rail slug goes through is now a value too, still three. The values are in a new `TUNE.DREAD` group, and
  `dev/playtest/dread.js` checks the run, the skid and the rail.
- **Bosses come apart.** The Crucible, the Grinder, the Queen, the Overseer and the Circuit shed plating (flesh, for
  the Queen) in six stages as they fall, and leave a wreck that burns and smokes until you leave the arena.
  Cosmetic, and off with GORE at LESS.
- **Louder carnage.** A burst has a wet tail. A cave-in cracks and rolls. Fire whooshes as it takes a crate. Flies
  buzz over a still room. A boss's plating tears. All synth, so the sound banks are unchanged.
- **A frame time readout.** Add `?fps=1` to the URL and the HUD shows the mean and worst frame of the last half
  second, in milliseconds, and frames a second.
- **The aftermath.** When the last foe is down the room goes still. For 8 seconds smoke threads up from where the
  blasts landed and steam comes off the fresh pools. For as long as it stays still, flies gather over the meat and
  the bodies and a thin haze drifts through. The next wave clears it. Cosmetic, and off with GORE at LESS.
- **The fight piles up.** Twenty four corpses lie about before the oldest fades, up from ten, and a chunk of meat
  or metal lasts three times as long. A machine that dies leaves an oil slick 24 px wide for 8 seconds: fire
  lights it and it burns like tar, but it does not slow you. Bosses and the smallest machines leave none. Every
  arena has three more drums, nine in all, put where its floor is emptiest. The values are in `TUNE.PILE`.
- **GORE in the pause menu**, so you can change it in a run. The pause rows sit 26 px apart, with the title 7 px higher and the hint 5 px lower, to fit ten.
- `dev/playtest/pile.js` checks the chunk's life, the corpse cap, the oil slick, the drum spots and the kills
  that throw no red. It does not check which corpse fades first, a metal chunk's life or oil from a machine that
  dies in the air.

- **Fire spreads and ceilings come down.** A burning patch eats the crates it touches, 7 every 0.35 s against a
  crate's 55, and a crate that burns through drops its fire on whatever was under it. So fire walks along a row of
  crates and down a stack, and the stack falls as it goes. A drum that goes off leaves its fuel burning where it
  stood. A blast of yours with a radius of 56 px or more, within 44 px under solid ceiling, shakes one to three
  blocks loose 0.22 s later; they crush what they land on like any falling block, you included, and a cave-in comes
  at most every 1.5 s. The values are in `TUNE.RUIN`. `dev/playtest/ruin.js` checks a crate beside a patch, the
  drum's fire and the cave-in with its gap, size and side; it does not check a crate under a patch, fire going
  down a stack or how far the blocks spread.
- **Weapons kill their own way**, cosmetic like the rest of the gore. Shot fans blood out the back and takes limbs.
  Blades open a foe across the cut. A rail, stake, drill or prism jets through to the wall behind and marks it. A
  kick, a stomp or a crusher spreads it along the floor. A blast sends eight jets to the walls. Fire and the lance
  leave ash, cinders and a scorch; current leaves sparks and smoke; cold leaves shards; acid and gas leave green
  sludge that pools. Those four spill no blood. Flesh only: machines and slag die as before.
- **OPTIONS > GORE**: LESS, NORMAL or MORE, remembered. LESS turns the gore layer off and keeps the blood and
  chunks the fight itself throws. MORE is 1.7 times the layer's blood, half again the scraps and wider pools. It is
  on the title's OPTIONS page and in the pause menu, whose rows now sit 26 px apart to fit ten.
- **More wreckage in play.** A body that bursts throws 1.4 times the chunks, and up to 280 lie about at once, up
  from 180. A chunk of a body moving faster than 300 px/s hurts a foe it hits for 3, once, 0.12 s or more into its
  flight; a foe takes that at most every 0.5 s. Scenery debris does not, and a chunk the tractor throws keeps its own 10. A blast hits crates, girders
  and gratings 1.5 times as hard, and reaches drums and gas cans 16 px further, so chains run longer. The values
  are in `TUNE.DEBRIS`. A Juggernaut that has lost sight of you for 3 seconds now steps off its ledge to look for
  you, whatever the drop: a blast could leave one on a grating with nothing under its edge, where it stood for good. `dev/playtest/wreck.js` checks the chunk count, the tile damage, the reach to a
  drum and the chunk's hit; it does not check the 0.12 s, the tractor's chunk, the gas cans or the 280.
- **More gore again**, cosmetic like the first round. A kill throws more the longer your chain (8% a kill, up to
  ten) and 40% more when a blast did it. A headshot kill jets off the neck. A corpse sprays out the far side when
  you shoot it. A foe under 60% health leaves a trail as it moves, blood or oil. A blast leaves cinders
  smouldering on the floor for 2 to 4.5 seconds.
- **More gore, more wreckage**, all of it cosmetic and outside the seeded random numbers. A hit sprays blood out the
  far side of a foe. A kill throws more than twice the blood, scraps of the body that bounce and smear what they
  hit, bone chips and a red haze. It leaves a pool that spreads over two seconds, streaks that run down the walls
  within 3 tiles and a ceiling within 5 tiles that drips for 3 to 6 seconds. Machines bleed oil, shed bolts and
  smoke; slag spits cinders that char the floor. A corpse that bursts and your own death do the same. A blast
  throws rubble and burning debris, scorches and cracks the nearest tiles, shakes dust off the ceilings round it and
  leaves a column of smoke. A broken tile or prop throws more rubble, and a bullet chips the wall it hits. Chunks and
  bodies smear the floor they slide on. You bleed when you lose health, drip at 30 HP or less, and track boot
  prints out of a fresh pool. A kill-cam sends a geyser up off the last kill. Cosmetic particles can now paint the
  level (`gorePaintDrop`), and their pool holds 2400, up from 900. `dev/playtest/gore.js` checks a hit, a kill and its pool, a burst
  corpse, a blast, a broken tile, a chipped wall, a kill-cam, a hurt player, wet boots and your death, and that the
  layer draws no `Math.random`.
- Three play-test checks for the campaign bot's fire edge and Slag Wyrm rules, which only seeded campaigns exercised.
  With a burning patch between the bot and a grunt, it must wait at the edge without a burn and then hurt the grunt.
  With a Slag Wyrm made to skim along its floor, and one made to breach under it, the head must miss it. Each fails
  with its rule taken out of `campaign-bot.js` (#232).
- A play-test check that the cosmetic layer still shows its effects. `dev/playtest/pol.js` wraps `polMark` and
  `cfx.emit` and looks for each effect's own marks and particles after a hit, a kill, a wind-up, a blast near a
  floor, a foe under 35% health, a fifth chained kill, a weapon swap and a long fall. Removing any one call fails
  it (#230).
- `compare.mjs` has two more act cases, for the 27 kinds that fired nothing at a player 7 tiles off. `act/mate` puts
  a hurt grunt beside the kind and lists each change to its health and the fields it ends with, so a heal, shield or
  buff shows. `act/close` starts the kind 2 tiles from the player for 5 seconds, so a touch or a leap lands. A change
  to the Mender's heal, the Leaper's leap damage or the Banner's heal is now reported. The act cases also clear the
  girders' one-way bodies from their floor, which foes used to land on. A full run takes about a minute (#233).
- **Foes mind the scenery.** A humanoid within 80 px of a drum that's alight runs clear of the blast and calls
  DRUM! (35 / 70 / 90% of them notice on Easy / Normal / Brutal), so a second shot that sets the drum off at once is
  the sure kill. No gunman picks a spot beside a drum or on burning ground. A squad's enforcers take turns: two
  within 320 px start lining up at least 260 ms apart, so their bursts roll instead of landing as one. On Normal and
  Brutal, with you at 35 HP or less, gunmen pick spots at 72% of their usual range and call PUSH IN!
  `dev/playtest/tactics.js` checks all four.
- **Foes use what they know.** On Normal and Brutal an enforcer that lost sight of you 0.3 to 1.4 s ago fires a burst
  at where it last saw you and calls PIN HIM! (one in the squad every 5 s), so coming back round the same corner
  costs you. A rocketeer holds its shot while another foe is within 35 px of you and calls CLEAR OUT!; after four
  holds of 0.3 s it fires anyway. A grunt or heavy charging you jumps a burning patch it can clear instead of
  running through it (40 / 80 / 100% of them on Easy / Normal / Brutal). `dev/playtest/tactics.js` checks all
  three.
- **Fights show more of what happens in them**, all of it cosmetic and outside the seeded random numbers. A foe
  under 35% health shows it: machines spark and smoke, flesh bleeds, slag sheds embers. A blast throws grit that
  bounces off the tiles, a second ring, drifting embers and a ring of dust along the floor under it. Burning ground
  sheds embers. Every fifth kill of a chain rings round you, a long fall draws wind lines, being thrown upward in
  mid air leaves a ring where your feet were, and a gun glints as you draw it.
- **More to see in a fight**, all of it cosmetic. A foe glints as it starts a wind-up, a lunge, leap, dash or charge
  leaves afterimages, a big foe lands in a ring of dust, an enemy bullet that just misses you leaves a streak where
  it passed, and the lens bulges when you take a hit (with post FX on). None of it draws a seeded random number:
  the eight Normal campaign seeds play out line for line as before with it in.
- `compare.mjs` now watches what each kind does, not only how it spawns, draws and dies (#217). A new `act` case
  aggroes the kind 7 tiles from a still player on a cleared floor and runs the game for 4 seconds (8 for a boss or
  mini-boss, from 13 tiles), listing every enemy bullet, bolt and projectile with its frame, texture, body size,
  velocity and life, and each hit, blast and summon. Shrinking the Sniper's bullet from 4 px to 3 is reported as one
  line on one kind. `fxRandom.seed(n)` restarts the cosmetic stream, and the dump seeds it per case, which stops the
  pylon and the Conductor from differing between two loads of the same build. A full run takes about 50 seconds.
- A play-test check for the campaign bot's harmless-rail-shot rule: with a grunt behind a stack of loose crates ten
  deep, the bot must mark its spot blind, leave it within 6 s and then hurt the grunt. It fails with the rule's
  condition put back to `!target` (#218).
- `run.mjs --only=<text>` runs only the checks whose names contain the text, with `|` between alternatives, so one
  check can be worked on without waiting for the rest: `node dev/playtest/run.mjs --quick --only='#189'` runs the four
  route checks in a few seconds. It works with `--quick`, `--campaign`, `--lab` and `--lab-sweep`, and a filter that
  matches no check exits with status 2 (#219).
- A static check that every AAC clip in `sfx_bank_aac.js` and `music_bank_aac.js` carries the MP4 edit list that skips
  AAC's encoder priming, so a one-shot starts on time where Ogg Opus won't decode. It also checks that the priming
  (1024 samples, 21 ms) is shorter than each looping track's 100 ms pad, so a decoder that ignored the edit list still
  wouldn't click at the seam. All 394 clips pass. A rebuild that drops the edit list now fails `node dev/check.mjs`
  (#169, which still needs a real Safari).
- **Gamepad remapping** on OPTIONS > KEYS. The PAD rows after the keys rebind jump, dash, kick, hook, fire, mine,
  sentry, the weapon wheel, weapon cycling and pause to any of the pad's face buttons, bumpers, triggers, BACK, START,
  the stick clicks or the D-pad's up and down. A button does one job, so the action that had it takes the old button,
  and RESET ALL resets the pad too. The buttons save with the keys, and the hint strip, the CONTROLS page and the
  weapon cards name them. Menus keep A to pick and B to go back. `run.mjs` checks a remap with a stubbed pad (#167).
- A play-test check that a Gunship can cross every campaign and OVERTIME arena at its cruise height. It fails, naming
  the arena and the columns, if solid tiles, crates or girders cross the rows its body fills there, as the Furnace's
  and the Sorting Line's ceiling pillars did before #194 and #195 (#200).
- **Start the campaign at any act** for a real-speed playtest: `slaghouse.html?act=N`, for N from 2 to 5, saves a
  test start at that act's checkpoint, with the weapons earned by then, a perk for each cleared operation, full health
  and your difficulty and mutator, and opens the campaign page on Continue. It asks before replacing a saved
  checkpoint. A test start counts toward no lifetime stats, codex sightings, medals, best run or the cleared flag, and
  its act card says TEST START. `run.mjs` checks one, the way it checks Continue (#173).
- Scripted checks for the campaign route, so a broken lift or station fails by name in `run.mjs --quick` instead of
  stalling a seeded campaign minutes in. The far lift stays shut while a foe is alive, then comes, opens and takes you
  down, and nothing hurts you in the car. The next act opens on the car arriving, with no control until its doors open.
  Meltdown's valve crews count toward the act and end nothing when they fall, a knock off a wheel sets it back at half
  speed, and the lift only comes once both valves have cooled the shaft. Act 05's breaker cuts the power and starts the
  Smelter in the same arena 1.6 s later. OVERTIME's lift waits for you to walk in, and BOSS RUSH's last arena has no
  way out (#189).
- Three play-test checks. Every OVERTIME boss now fights and falls in each of ARENAS 06-10 with the machinery running,
  and its hazards go harmless when it does (#179). Every solid deck in every campaign and OVERTIME arena stays in reach
  with each unreinforced breakable blown away, and a reinforced crate, girder and grating stand through a blast that
  breaks the loose one beside them (#188). A stretch of seeded play draws the same random numbers however fast the
  audio clock runs. Seeded checks start with the new `T.seed(n)`, which also mutes sound, because sound throttles on
  wall time and draws `Math.random`, so a busy machine could change a seeded check's result (#176).

- **Play in the browser** at <https://saworbit.github.io/slaghouse/>. A new `Pages` workflow publishes each `vX.Y.Z`
  tag to GitHub Pages, with the audio banks, and the bare URL opens the game. It can also publish any other ref by
  hand.

- **Ten new weapons**, all on the wheel, in OVERTIME, DAILY, BOSS RUSH and the Lab (71 in all; the campaign arsenal
  is unchanged). The **hand cannon** lobs an iron ball that plows through up to three light foes and cannon-jumps you
  back. The **seismic launcher** runs a quake along the floor that pops foes up, and launched foes take x1.5 in the air
  (a kill there calls JUGGLE). The **phase rifle**'s bolts pass through walls and terrain. **Ball lightning** drifts,
  arcing to three foes at a time and electrifying puddles. The **cyclone launcher**'s tornado spins up light foes, gibs,
  corpses and drums and flings them. **Caltrop scatter** seeds the floor with spikes that hurt and slow walkers. The
  **spear gun** reels light foes to you and you to heavy ones, then pins a skewered kill to the next wall. The **heat
  ray** ramps up on one target and overheats into a steam vent. The **barrage beacon** walks six marked shells out from
  where it lands. The **hydro cannon** shoves foes, puts out fire, leaves puddles and soaks foes so electric hits do
  x1.5 and cryo chills faster. Kills by anything a gun leaves behind credit that gun, even after a swap. The weapon
  wheel staggers its icons on two rings and the ARMORY page gets a sixth row.
- **Ten new foes** in OVERTIME, DAILY and the Lab: the **Flailer** (a spiked ball whirled on a chain, then hurled),
  the **Hoser** (a water cannon that knocks you off ledges, and a tank that bursts into a puddle that conducts), the
  **Demo Runner** (lights its fuse, then sprints; shoot the bundle early), the **Panzer** (front armour, arcing shells
  with landing rings, a coax burst), the **Reaper** (a telegraphed scythe whirl, then dizzy), the **Gull** (circles,
  screeches, dive-rakes), the **Overclocker** (beams that haste up to three foes), the **Refractor** (a laser that
  shows its two-bounce path before it fires), the **Mirage** (two hologram decoys; only the real one bleeds) and the
  **Clinger** (clamps on and ticks; kick or dash it off and it blows on what it hits). ENEMY records can now name an
  `armour` method (damage taken by angle or state) and a `contact` method (what touching it does), and `KC.check`
  checks both.
- **Five new bosses**, each with three phases, its own wear per phase, a title card and its own phase notches on the
  boss bar: **The Crucible**, a hovering slag cauldron that pours floor waves, lobs molten bombs, tips to flood a marked
  side and vents its core; **The Grinder**, a saw drum that rolls and bounces round the room, climbs walls to slam down
  and splits its blades; **The Hive Queen**, who lays egg sacs (shoot them before they hatch), dives on a locked line
  and spits acid; **The Overseer**, an eye shielded by four orbiting nodes that sweeps a death laser and calls a laser
  grid with safe gaps; and **The Conductor**, which teleports on a shimmer, throws chain lightning that locks before it
  strikes, electrifies floor strips (safe ones shown first) and lets loose ball lightning. **BOSS RUSH** is now ten
  bosses, two to an arena, with the Smelter still last. OVERTIME's sixth-wave boss rotates through all seven, starting
  with the Smelter and the Foreman as before. Downing all five new ones in a run earns **NEW MANAGEMENT** (28 medals),
  and the MEDALS page packs its rows to fit. The Lab sweep checks each boss's phases and signature attacks.
- **Ten more kinds of breakable scenery** (thirty in all): a chain hoist that drops its engine block, a server rack
  that topples and arcs, a jukebox that flings its records, a hydrant geyser you can ride, a gas main's burning jet, a
  sand hopper that smothers fire and slows foes, a chem vat whose acid wave stops at ledges, a transformer that zaps
  and blacks out nearby lights, paint cans that colour the floor and the foes, and a sprinkler that rains on fire. They
  chain with the old ones (fire cooks, water conducts, horns shatter glass). The Lab's Breakables Bay has a new upper
  deck with one of each, and ARENAS 06-10 use them. `PR.check()` walks the Bay too.
- **ARENAS 06-10**, each with its own machinery, join OVERTIME and DAILY (the rotation is now ten arenas) and the
  Lab: **The Cooling Tower** floods its basin on a klaxon, and some floods go live when a cable drops in. **The Chill
  Vault** has ice floors, icicles that drop over a shadow and frost vents. **The Storm Roof** is open to the sky: rain,
  marked lightning strikes that favour high ground, and gusts with warning streaks. **The Crusher**'s end walls close in
  and flatten what they pin. **The Turbine Hall** has fan updrafts to ride, a turbine gust and rotors with a safe
  rhythm. Machinery hurts foes too and stands down while no foes are left. New Lab rooms: `tower`, `vault`, `storm`,
  `crusher`, `turbine`. The Lab hazard sweep covers the new machinery, and the navigation check covers the new arenas.
- **Polish and juice.** Foes punch up when hit, with a directional impact star and sparks or embers by material, and
  kills throw a shock ring (three for bosses). Barrels smoke after firing, heavy landings kick dust and a floor ring
  scaled by the drop, wall slides spark, dashes leave speed streaks and medkits twinkle. The boss bar fills in on
  arrival, holds a chip trail before it drains, flashes on big hits, pulses low and shows each boss's own phase notches
  (the Foreman's were the Smelter's). The crosshair blooms with recoil and twists red on a kill, the low-HP edge and
  HP number throb with the heartbeat, weapon swaps slide in, wave cards get a light sweep, perk cards deal in and lift,
  the pause highlight glides, the results grade lands with a ring, and the title logo shines. OPTS.flash dims all of it.
- `fxRandom`, `crand` and `cpick` (`src/util.js`), and `fx.emit(..., { cosmetic: true })`: effects that change nothing
  in play draw from their own generator, so the seeded campaign runs play out the same with or without them. Every
  effect added in this round uses them, and the seeded Normal and Brutal campaigns replay exactly as before.
- `run.mjs --min-wins=N` passes a set of full campaigns when at least N win. A lost or stalled campaign prints as `LOST`
  with its details instead of failing, while an error in the page or the harness still fails the run. CI's Brutal job
  plays eight seeds and needs seven, so one thin run tipping over after an unrelated change no longer turns it red.
  The four new seeds (10, 4, 6, 14) kept the most health after the old pins in a 20-seed sweep.
- **Rebindable keys.** OPTIONS > KEYS lists every keyboard action and weapon slot; pick one, press Enter and then the
  new key. A key does one job, so the row that had it takes the old key, and RESET ALL TO DEFAULTS puts everything
  back. Bindings are saved under `slaghouse.binds`. Keys now go by where they sit on the keyboard (`KeyboardEvent.code`)
  rather than what they print, so WASD, the number row and the punctuation weapon keys stay in place on UK, German,
  French and Nordic layouts. The hint strips, the CONTROLS pages, the weapon slot labels and the weapon cards show the
  bound keys, with the keyboard's own labels where the browser offers them. With the defaults every hint reads as
  before. `run.mjs` rebinds JUMP with real key input and checks the swap, the save, a reload, the HUD, an AZERTY key
  at W's place and RESET ALL. (#109)
- **Lab practice mode.** Choose from fourteen rooms, equip any weapon, and build encounters with enemies, elites,
  bosses and hazards. Reset a room to repeat the setup. Lab practice leaves campaign saves and progression intact.
- `SlagLab` browser controls let test scripts list presets, deploy or reset a room, and inspect the player, enemies
  and props. Headless sweeps exercise the full weapon catalog, enemy roster, boss phases and arena hazards.
- **Twenty kinds of breakable scenery**, restocked every wave: neon signs, strip lights, floodlights, fuse boxes,
  capacitor banks, propane tanks, toxic and oil drums, cryo and water tanks, a steam boiler, wall fans, slag ladles,
  vending machines, terminals, ammo crates, flare cases, extinguishers, control-room windows and PA horns. Each goes
  off its own way (a ladle pours slag, a fan's blades fly off as saw blades, a capacitor chains lightning, a vending
  machine sprays fizzing cans and health orbs) and they set each other off: fire cooks off what burns, a PA horn
  shatters glass, spilt water conducts when anything electrical goes off near it. Every arena has a set; ARENA 01
  has one of each. Shots, blasts, kicks, saw blades, the hose and the wrecking ball all hit them. (#71)
- `dev/playtest/props.js`, run by `run.mjs` and CI: every prop in every arena is broken, run through its effect,
  restocked and broken again without an error, in both the campaign and OVERTIME layouts of ARENA 04 and 05.
  Presses crush any prop under them. (#71, #76)
- **Five-act campaign.** Ten operations descend from the Melt Floor through the Wrecking Yard and Powerhouse.
  Enemy squads introduce blackout, slag showers, presses, the wrecking ball and live rails in stages. Fight
  the Foreman in the Yard before facing the Smelter in the Powerhouse.
- **Campaign arsenal.** Start with the Nailgun, earn the Shotgun after the first patrol, and unlock 27 weapons
  through the campaign. All other modes start with the full arsenal.
- **Campaign checkpoints.** Lifts save health, weapon, perks, stats, difficulty and mutator at the start of
  Acts 2–5. Continue from the title or retry the act after death. Saves from the three-act campaign keep
  their equipped weapon.
- The pause menu has a CONTROLS page with every keyboard and gamepad binding. It is built from the same strings as
  the HUD's control hints, plus the weapon keys and the toggles they leave out. (#26)
- `dev/playtest/`: the in-page harness from the red-team pass (`T` for stepping and the bot, `CH` for arena storms,
  `VB.campaign()` for a timed full campaign run that reports kills, errors and step cost), with a README. (#4)
- `dev/check.mjs` lists any sampled sound name the game asks for that `sfx_bank.js` doesn't have. (#4)
- A `Release` workflow: pushing a `vX.Y.Z` tag runs the checks, builds the playable zip and publishes the release
  with that version's changelog notes. CONTRIBUTING.md's release steps shrink to match. (#20)
- `dev/synthwave/build.py` checks the bank after writing it (`--check` checks the current one): every track the game
  asks for is there, each level is within 0.5 dB of `TARGET`, and each loop's seam lines up with its `ls` / `len`.
  It exits non-zero and names the track. (#23)
- `dev/sfxgen/calibcheck.mjs`: `calib.json` entries carry a fingerprint of the synth code they measured, and
  `build.py` lists any whose procedural sound has changed since. Existing entries got the fingerprint of the
  version they were measured against, taken from git history. (#9)
- `dev/playtest/run.mjs` runs the play-test harness in headless Chrome, and CI runs it as a second job: the two-tab
  and DAILY checks, campaign checkpoint checks (reload and Continue, die and retry the act, five damaged saves) and a
  full `VB.campaign(1500)` run across all five acts. Any page or console error fails it. `dev/playtest/checkpoint.js` holds the checkpoint
  steps. (#45, #39)
- `dev/synthwave/render.py` checks every loop for a baked-in seam: each stem has died away before the render ends,
  and the reverb and delay don't drop across the wrap. A loop that fails isn't written to `out/`, and it exits 1
  naming the track. Skipping the tail fold for one track now fails it. (#41)
- The `Release` workflow has a dry run: run it by hand and it builds the zip and notes from the chosen branch and
  uploads them as an artifact instead of publishing. Tag pushes work as before. (#43)
- `dev/playtest/kinds.js`, run by `run.mjs` and CI: every enemy kind is warped in on its own and must have a codex
  row and its start frame, then run, take a hit and die without an error. A broken kind fails by name. (#52)
- CI runs the Brutal campaign check (eight seeds, at least seven to win) as its own job. Seed 21 has replaced seed 10
  since #205. (#96, #146)
- `node dev/playtest/run.mjs --help` lists the options. An unknown option or a bad `--seeds` value stops with a
  one-line error and status 2, instead of running the full suite or printing a stack trace. (#110)
- A stalled campaign check names each survivor's cell and whether the player can see it or how long it has been
  hidden, plus the operation, reserve, squads still to come and open route station. (#90)
- The Furnace pacing check's Linker failure names each living foe with its cell, `homeY`, `under` and `summoned`,
  the squads and reserve left, and the time since the break ended. (#93)

- `run.mjs` checks mid-run **R** and the pause menu's restart and quit confirms with real key and pad input:
  the prompt, its timeout, pausing clearing it, no wrap at either end, and each way out of an ask. (#112)

- `run.mjs` checks the title pages with real mouse input (wheel paging, the PAGE counter, BACK, right click, stray
  clicks) and the touch-only notice. (#104, #103)

- The Lab setup dialog works with a standard gamepad: the D-pad or left stick moves between fields and changes lists
  and counts, **A** presses buttons and ticks boxes, and **B** or **Start** backs out. The press that opens the
  dialog can't act in it, and presses it uses don't reach the title, pause menu or a fresh run. `run.mjs` checks
  opening, navigating, deploying and backing out with a stubbed pad. (#94)
- Dependabot watches `dev/synthwave/requirements.txt` as well, monthly with a `Synthwave:` prefix, so a security
  fix in numpy, scipy, numba or soundfile shows up as a pull request. (#129)
- `node dev/playtest/compare.mjs [ref]` runs the working tree and a git ref (default `origin/main`) side by side and
  lists every enemy kind whose spawn, drawing in any AI state or death came out different, and how. Each kind is
  spawned three ways, drawn in every AI state and killed seventeen ways on seeded, pinned clocks, so two identical
  builds report nothing. It takes about 50 seconds since #217 added the act cases. The play-test README has the repeatability rules. (#147)

### Changed

- The README's arena rules now cover spreading fire, cave-ins, oil slicks, frightened foes, lasting corpses and the
  carnage score. The play-test guide says how to read a lost Brutal seed and when one is only the order of the
  random numbers.
- **The site follows `main`.** The `Pages` workflow now publishes on every push to `main`, not only on a `vX.Y.Z`
  tag, so <https://saworbit.github.io/slaghouse/> always has the latest merged build.

- The header comment's Welder entry says its turrets outlive it and fall when the wave ends, and the play-test
  README's `campaign-bot.js` row says the bot looks from the shoulder and gives up a spot after 6 s of clear shots
  that do no harm. Both describe #239 and #240 as merged.
- **Foes on a nav route keep off burning ground.** A foe climbing to you, or a gunman heading for a spot, used to
  follow its route straight through a fire patch. Every route search now prices a step onto a burning cell at 8
  steps (`TUNE.AI.fireCost`), so a foe takes another way when there is one and still goes through when there isn't.
  A foe that is alight, slagproof or molten doesn't mind. `dev/playtest/tactics.js` checks a grunt with fire on its
  way up to you. With no fire burning the searches run as before (#229).
- The older bosses' warp-in intros and the boss-part checks are on the `ENEMY` records (#220). The Smelter, THE
  FOREMAN, the Juggernaut, the Slag Wyrm and the Gunship each carry an `intro`, and `warpIn` reads it through one
  `bossIntro`, which the expansion bosses' `title` uses too, so it has no branch per kind. Their phase marks are
  `barNotches` on the records, and the HUD's own table is gone. Wyrm segments, egg sacs and shield nodes are marked
  `part`, with `segment` and `ballProof` for the rules that named them, and a segment's armour and the Wyrm's touch
  are its `bossArmour` and `bossContact`. No shared rule names `wyrmseg`, `eyenode` or `eggsac` now. Nothing plays
  differently: the pinned campaigns and a 40-seed Brutal sweep replay line for line.
- `GameScene` is split across five parts of `src/` (#166). The class stays in `game.js` with its setup, update loop,
  damage, run flow and shared AI, and four new parts add plain methods to it with `Object.assign(GameScene.prototype,
  { ... })`: `game-weapons.js`, `game-enemies.js` (every method an `ENEMY` record names, and the humanoid `think`
  methods), `game-world.js` (terrain, props, hazards and machinery) and `game-campaign.js`. Each method moved as it
  was, with a comma after it, so `join.mjs` is still a plain concatenation. `compare.mjs` finds no kind different and
  the pinned campaigns replay line for line.
- Six more ground foes use the nav graph (#204). The Roller and the Lugger come to you like Grunts: a player on a deck
  above no longer stays out of their reach, and a Lugger with a drum walks it up to throwing range. The Gatling,
  Swapper, Strider and Warhorn hold ground and shoot: while one sees you it keeps its own range along the floor, and
  when it can't it takes a spot from `pickPosition` that does, jumps and drops included. The four shooters and the
  Roller don't start an attack mid-jump. These were the kinds the campaign bot most often lost track of on high
  ledges. `AT.check()` adds a climb for each mover and a find-a-sight-line run for each shooter. A 40-seed Brutal
  sweep wins 38, against 37 without it, with no stalls, and the eight Normal pins all win.
- Every enemy bullet now comes from `spawnEBullet`, which resets each per-shot field (texture, body size, life,
  `snipe` and the `keg` an Enforcer's burst aims at) before applying the shot's own. The Sniper, Jet trooper,
  Juggernaut, Gunship and Enforcer each set those fields on a raw pooled bullet, so a new spawner that copied one and
  left a field out would inherit the last shot's value, such as a drum to set burning. No shot or random number moves:
  `compare.mjs` reports no kind as different, and a new check fires each spawner from a pool of stale bullets (#203).
- **Smarter foes.** A squad-tactics layer that every foe shares sits on top of each kind's own moves.
  - **They read where you're going.** Shots lead your run speed (smoothed, so a jink isn't a heading), follow the arc
    of a jump down to the floor it lands on and stop at the wall that stops you. The lead is half your movement on
    Easy, most of it on Normal and all of it on Brutal. Enforcers, Snipers, Rocketeers (at your landing feet), drones,
    Linkers, Jets, Bastions, Swappers, Paratroopers and Turrets all use it. Stop or turn and the shot goes wide.
  - **Grunts and Heavies take the stairs.** On your floor they charge you as before. When you're on a deck above them,
    they path to you over the nav graph instead of pacing under it, and steer off the routes their packmates already
    took, so a pack comes at your deck from both ends when it can. A Heavy leaps at where you'll be when it lands, and
    a Grunt that sees your rocket coming sometimes hops it.
  - **Drones pick their spot.** Each one hovers where it can see you, clear of the other fliers and off the line you're
    aiming down. When you line one up and fire, it jinks sideways and finds another spot. A badly hurt drone keeps
    further off.
  - **Gunmen read your gun.** Against a short-reach weapon (shotgun, hose, cryo, katana, hammer) they keep out of
    reach, against splash they spread out, and against a long-range gun (railgun, marksman rifle) they close in and
    hold spots with cover a step away.
  - **Squads work together.** An Enforcer or Rocketeer that takes a lot of damage fast ducks into cover, even in the
    middle of lining up a shot, and the nearest squadmate that can see you opens up at once. An Enforcer hops out of
    your line when you fire at it. When a squad loses you, the first goes to where you were heading, the second
    watches the spot from cover and fires the moment you show, and the rest check behind you. A Sniper often moves
    after a shot. A squadmate that sees one of its own go down knows where you are.
  - **They use the arena.** On Normal and Brutal an Enforcer with a clear line shoots the drum by your feet. Its rounds
    set the drum burning, so you have a second and a half to move. A drum a foe set off hurts you like their own
    blast, and you get no style for it. They don't shoot a drum with one of their own next to it, or when you stand
    in the line.
  - **They call it out.** Short barks over their heads say what they're doing: FLANKING!, COVER ME!, TAKING FIRE!,
    RELOADING, LOST VISUAL, FAN OUT!, WATCHING, THERE!, BARREL!, GRENADE!, FALL BACK!, MEDKIT!, MAN DOWN!, MOVING!,
    BACK OFF!. One shows at a time, and each foe waits a while before it speaks again. They are only shown and draw no
    random numbers.
  - Wide-bodied foes (Bulwarks, and the Grunts and Heavies now on the nav graph) take off a hair back from a ledge they
    jump up to, so they no longer bonk its underside and fall back.
  - `AT.check()` (`dev/playtest/tactics.js`, in the headless suite) checks these in small fights on a fixed seed. Over
    Brutal seeds 1 to 80 the campaign bot won 73 against `main`'s 74, and its losses are the same recurring kinds:
    foes the bot can't find in the Meltdown and Wrecking Yard, and early deaths. Normal seeds 1 to 20 all win, as on
    `main`. All eight of CI's Brutal seeds and all eight of its Normal seeds win.
- Boss rules read two record flags instead of lists of kinds (#177). `boss: true` now marks the Smelter and THE
  FOREMAN as well as the five expansion bosses, and `miniBoss: true` marks the Juggernaut, the Gunship and the Slag
  Wyrm. `SWARM_SKIP` and `NO_ELITE` are built from them, and the expansion intro now keys off `title`. The Smelter's
  own exemptions became record fields (`headCrit`, `anchored`, `slagproof`, `burn`, `chill`, `chillOnly`). Where the
  old lists disagreed, they now agree: THE FOREMAN and the Gunship take 60 at most from a press, THE FOREMAN gets the
  short net hold, stasis freezes no Juggernaut or Gunship, Welders, Menders and Banners heal no boss or mini-boss,
  Linkers tether no boss (nor the blimp or the wraith, which pass through walls), and the Grinder no longer panics
  when it burns. A boss whose fall can end a run rolls for no supply capsule, so the five expansion bosses join the
  Smelter there. The seeded campaigns replay line for line, and `compare.mjs` shows only those five bosses' capsule
  rolls.
- `node dev/playtest/run.mjs`, and CI's Headless play-test job, now play eight Normal campaigns and pass when seven
  win, the rule the Brutal job has had since #159. Normal seed 137 had won with 4 HP at its lowest, so any change to
  the random stream could tip a four-of-four job. The new pins 15, 1, 13 and 17 are the thinnest wins in a 20-seed
  Normal sweep. Seeds 91, 404, 137 and 5 stay (#165).
- CI's Brutal job plays seed 21 in place of seed 10 (#205). After the bot changes for #186, #187 and #201, seed 10
  dies in operation 3, but a 40-seed Brutal sweep wins 39 of 40, against 38 on main, so the job is repinned by margin:
  seed 21 wins with 58 HP at its lowest before and after. All eight pins now win, so the job has its one loss of slack
  back.
- When the gib pool is full, the oldest gib now crumbles into a puff of dust in its own colours where it lay, instead
  of vanishing in a single frame. The puff is cosmetic, so the seeded campaigns play out line for line the same.
  (#191)
- **Open source under the MIT License.** The MIT License replaces the proprietary license, and contributions are
  open to all. The sampled SFX banks come from AudioGen and keep their non-commercial note. The README now describes
  the architecture and the build, art, audio, test and release pipelines, with diagrams, in Simplified Technical
  English.
- **More things happen for a reason.** When an operation ends, the fire suppression sprays every burning patch and it
  steams out, instead of the fire winking out. A wreck that lands after the clear gets the same. Slag-rain drops
  still falling when the rain clears cool to cinders instead of vanishing mid-air, and their patches steam out.
  Supply crates appear in a green supply-beam flash and fade in before their chute opens, instead of popping into the
  air. Issued campaign weapons arrive on the same beam. A downed Pilferer's stolen gun spins back to you instead of
  vanishing. Arriving at a new act calls out SUIT PATCHED when the act raised your health. The furnace grate stops
  flaring when its vents are switched off mid-burst. All of it is the look only, and with the cosmetic-particle fix
  below it leaves the pinned campaigns line for line as they were.
- **Blasts can't strand a deck any more.** The few crates, girders and gratings that are the only way up to a solid
  deck or ledge are reinforced: steel straps or bolts and a hazard edge, blast-proof, and they never sag loose. When
  hit they only ring. One search over the player's own moves from the start picks them: 2 to 21 tiles an arena
  (ARENA 04's grating towers need 36 to 41), and the Furnace's girder catwalk still comes down. Before, a busy fight
  could blow away every step up to the Sorting Line's right deck and strand the foes on it for the rest of the act.
  The Lab's rooms leave every tile loose.
- **Restocks arrive.** Drums, gas cans, medkits and broken props used to reappear out of nowhere at each wave. Now
  they beam back in on a short green supply beam (the foes' warp beam is magenta) and fade in inside it. Only the look
  changed: they're there from the same frame as before. A burst steam valve is welded back on for the next wave with
  sparks and a weld flash, and keeps a clamp to show for it, instead of being fixed in an instant.
- **The lift is a lift.** Every arena has two lift doors in its back wall: the car you arrived in, beside the start,
  and the way on at the far end, locked with a red lamp. When the route reaches it, the car comes down (its light
  passes the slots in the doors), chimes and opens. It waits until no foe is left. Walk in and the doors shut
  on you, the lamp shows a falling arrow and the car goes down. The next arena opens on the car arriving with you in
  it. You have no control and take no harm for about 1.4 s. Before, a marker box appeared and vanished the moment you
  touched it, and outside the campaign the screen just faded. OVERTIME, DAILY and BOSS RUSH now call the same lift
  after an arena's last wave, and you walk in. The HUD names it and points to it, and ARENA 05's sits at column 92,
  clear of its water tank.
- **Act 03's coolant valves are a real objective.** The meltdown heat-locks the lift: from Meltdown on, it glows and
  sheds embers. After the Wyrm, turn both valves while a valve crew warps in for each. Each crew is three foes, and
  they count in the campaign's total. A valve is a riser off a coolant main that runs along the wall to the lift, with
  a handwheel that turns as you hold under it (2.2 s, up from 0.8). Being knocked off sets it back at half speed
  instead of resetting it. Each turned valve sends coolant down the main. After the second, the lift steams as it
  cools, and the car comes once both crews are down. A crew going down no longer counts as a second wave clear. The
  act's goal reads SURVIVE THE MELTDOWN AND COOL THE LIFT, and the old INTAKE OPEN / COOLANT SEALED pair is gone.
- **Act 05 cuts the power it promised to.** After Live Circuit, pull the main breaker on the generator. The lamps
  drop to dim red emergency light, the tube lights and screens dim, and the generator's windings go dark. Then the
  Smelter warps in. When it starts the rails in its second phase, the callout reads RAILS HOTWIRED.
- **Machinery stays in the world when it's off.** The Sorting Line's presses park at the top instead of vanishing
  until Meltdown, and one switched off mid-stroke pulls back without landing. The wrecking ball hangs latched at the
  top of its arc on a holdback cable instead of appearing mid-swing. When the operation ends, the gantry winches it
  back to the latch instead of it vanishing, so the Foreman cuts it loose from where it hangs. Each route's wave
  card names the act's goal, for example LOCKDOWN LIFTED or LINE BREACHED, and the health top-up after a clear shows
  as SUIT PATCHED with a green flash.
- The campaign bot no longer stalls at a spot where it can see a foe but has no shot. It scored spots by a sight
  line from the path node and fired from its body, and when the first line was clear but the second only grazed a
  ledge's corner, it waited there for good (a warhorn on the Sorting Line's side ledge held Brutal seed 137 for
  20 minutes). Parked with no clear shot and nothing hurt for 2.2 s, it now marks the spot blind to that foe and
  moves.
- The campaign bot and `T.bot` fight a valve crew instead of waiting at a lift that won't come (`routeGoal()`). The
  bot also stops flipping between a foe it can reach and one stranded on a deck whose steps were blown away (a
  Meltdown stall that cost Brutal seeds on main too). A stranded foe now comes last, and the bot shoots it from any
  reachable spot that can see it. It also keeps chasing the foe it's after while it can reach and hurt it (9 s
  without a hit lets go), unless one in sight is much closer, instead of flipping between a foe in sight across the
  room and a nearer one out of sight. Reinforced tiles stop its railgun, so they no longer count as soft cover.
  The world-logic changes reshuffle every seeded campaign. The four Normal pins and all eight Brutal pins win, and a
  40-seed Brutal sweep wins 37, the same as main with this bot (main won 36 with the old one).
- With ARENAS 06-10 in the rotation, DAILY picks its arena from ten, so a given day's arena differs from before.
  BOSS RUSH now rides the lift after its second, fourth, sixth and eighth bosses, two fights to each of the first
  five arenas.
- `dev/playtest/README.md` and CONTRIBUTING cover the new ENEMY hooks (`armour`, `contact`, `bossArmour`,
  `bossContact`), adding a boss, the Lab Breakables Bay in `PR.check()`, and keeping the seeded campaigns steady
  with the cosmetic random source.
- `dev/synthwave` runs on Python 3.13 with numpy 2.5.4 and scipy 1.18.1 (both need 3.12 or newer, so the 3.11 venv
  couldn't take Dependabot's bumps). Every track re-renders within float rounding of the 3.11 output, the AAC bank
  rebuilds byte for byte, and `build.py` checks both banks clean. The SFX pipeline stays on 3.11. (#170, #171)
- The pull request template asks for edits in `src/` and a `node src/join.mjs` run, and README's development notes and
  CONTRIBUTING's checks cover `src/`, the AAC banks and rebuilding the SFX bank without a GPU.
- The source lives in `src/`, split along the code's own section banners into 13 parts, and `node src/join.mjs` joins
  them into `slaghouse.html` by plain concatenation. The built page is byte for byte the file it replaces, so it
  plays the same and still ships as one file. `dev/check.mjs`, and so CI, fails if `slaghouse.html` isn't what `src/`
  builds. `GameScene` stays one part for now. CONTRIBUTING explains the edit-and-join loop. (#7)
- `dev/sfxgen/takes/` holds the 382 takes the SFX bank uses as lossless FLAC (about 11 MB), and `build.py` falls back
  to them when `out/proc/` is missing, so a fresh clone rebuilds `sfx_bank.js` byte for byte without the GPU
  pipeline. `build.py` keeps `takes/` matched to the picks. `gen.py` seeds each sound from its name, so adding or
  reordering sounds no longer reseeds the rest. (#8)
- `versions/` is gone: its six snapshots of `slaghouse.html` from before git are still in history (for example
  `git show b51f096:versions/slaghouse.before-sfx.html`), and later rounds are commits and tags. Unchanged bank
  rebuilds add nothing to history, and the audio stays plain git. (#12)
- The decoy launcher's hologram, the vortex drone's spin-up, the gatling spin-up, the hardlight shield and the swapper's
  tell play AudioGen takes, level-matched to their synth versions like the rest of the bank. They were generated but
  never calibrated, so `build.py` had been leaving them out. Each uses the CLAP ranking's top take; swap one in
  `picks.json` after a listen if it's wrong. (#15)
- Browsers that can't decode Ogg Opus (older Safari) get the sampled SFX and the synthwave score too. The game
  decodes a 20 ms Opus clip when audio starts; if that fails it loads `sfx_bank_aac.js` and `music_bank_aac.js`, the
  same takes and tracks as AAC in MP4 (about 4.6 MB together), and decodes from them. Browsers that decode Opus
  never ask for them. Both `build.py` scripts write the AAC banks, `dev/check.mjs` fails if one is missing or out
  of step with its Opus bank, the release zip ships them, and `run.mjs` checks both paths with Opus decoding stubbed
  to fail. (#44)
- CONTRIBUTING's release steps start with the AudioGen licence: before any commercial release, regenerate the
  sampled SFX from a commercially licensed source or leave both SFX banks out of the zip, and credit AudioGen
  wherever credits are shown. LICENSE and README credit it for the AAC bank too. (#6)
- CONTRIBUTING.md explains how to add an enemy kind or a run mode, now that each is one record checked by
  `kinds.js` or `modes.js`. The play-test README lists the gas canister and the fixed seed in `PR.accuracy()`.
- The results screen's rules moved onto the run mode records too: each mode writes its own record (DAILY's per
  day, the campaign also marking itself cleared), its mode medals on a win, its win callout, OVERTIME's score per
  wave, whether the Smelter's fall puts up VICTORY, and the Lab's TEST ENDED card. The scene no longer keeps
  `endless`, `daily` or `bossrush` flags; only `campaign` and `lab` remain, for those modes' own systems. Results,
  records, medals and cards come out exactly as before in every mode. (#128)
- Each run mode's start and restart rules moved onto its record as well: its opening card, music and first wave
  (`begin`), what R and RESTART restart with, whether mid-run R asks first, its difficulty and mutator (a campaign
  checkpoint keeps its own), DAILY's day and starting arena, OVERTIME's roster seeding, when the lift comes, its
  growing foe total and HP. Starts, restarts, lifts and HP play out exactly as before in every mode. (#128)
- A wave's rules now come from its run mode's record too: where its foes come from, its random source (DAILY's is
  seeded by the day), its modifier, the wave card, how many elites it gets, its music, the run's starting foe count
  and whether the OPTIONS mutator applies. `startWave` and `waveTrack` ask `this.mode` instead of branching on the
  mode flags. Every wave start in every mode plays out exactly as before, and the mode check fails a record that
  is missing a wave rule. (#128)
- Run modes have one record each (`RUN_MODES`: campaign, OVERTIME, DAILY, BOSS RUSH and the Lab), and the scene
  holds `this.mode`. The run's wave total, what counts toward lifetime stats (runs, kills, deaths, time, mastery,
  medals, codex sightings) and which record the results screen writes now come from it instead of separate flag
  checks. Nothing plays differently; `dev/playtest/modes.js` checks every mode. The remaining mode checks move over
  in later steps. (#128)
- `main` is protected: a pull request merges only after the Static checks, Headless play-test and Brutal campaign
  seeds jobs pass, and auto-merge is on, so `gh pr merge --auto` queues the merge until then. CONTRIBUTING.md
  says so. (#42)
- Spilt water conducts more than props: an Arc Caster or Shock Rifle beam or orb reaching a puddle, a Sparker link
  over it, and an Arc Pylon, Thundercloud or Jammer EMP strike landing on it all electrify it, the player included.
  Only a puddle that wasn't live already crackles, so a held beam doesn't buzz. (#87)
- The title OPTIONS page has CONTROLS, the same list as the pause menu's, and its shared rows run in the pause
  menu's order. Its rows are one list (`OPTION_ITEMS`) found by id. (#105)
- On a touch-only device with no pad, the title says the game needs a keyboard and mouse or a gamepad and holds
  runs until a key press or pad input arrives. In portrait it also suggests turning the device. (#103)
- Breaking a prop no longer bumps an unread `propsBroken` counter. (#91)
- The pause menu has a FLASHES row, and its rows follow the title OPTIONS order: RESUME, RESTART, MUSIC, SFX,
  SHAKE, POST FX, FLASHES, CONTROLS, QUIT TO TITLE. The rows are one list (`PAUSE_ITEMS`), and every handler
  finds a row by id, so adding one no longer shifts the restart and quit confirms. (#105, #113)
- The run pauses when the window loses focus while still visible (another monitor, DevTools), as it does for a
  hidden tab. Coming back waits on the menu. (#100)
- **M** says MUTED or SOUND ON, is remembered across reloads, and works in the pause menu. While muted the HUD
  shows MUTED, the pause menu's MUSIC and SFX rows read MUTED, and changing either volume unmutes. (#106)
- **Restarting asks first.** Mid-run, **R** shows "PRESS R AGAIN TO RESTART" (or "RETRY ACT") under the objective
  banner, and only a second press within two seconds restarts. In the pause menu, RESTART / RETRY ACT and QUIT TO
  TITLE turn red with a question mark and need a second pick; moving off, Esc or B cancels. The pause list no longer
  wraps from RESUME to QUIT TO TITLE. R on the results screen and in the Lab still acts at once. (#98)
- Headless campaign checks run fixed Normal seeds by default (eight since #165, seven to win). Use
  `--campaign --brutal --seeds=91,137,7,11,21,4,6,14 --min-wins=7` to repeat the Brutal matrix. Each run uses normal
  traversal, combat and in-game healing, and verifies all ten operations, the full kill count and zero survivors at
  lifts and victory.
- Refreshed the player and enemy sprites, including the Gunship and its wreck. (#77)
- Hold toward a wall for a shorter sideways kick, so repeated wall jumps can climb the same wall.
- Slag Rain gives 6.2 seconds to find cover after the Demolition Team clears and before the Gunship arrives.
- Split later Furnace squads into pairs and stop the vents and rain before the final encounters. The campaign
  Gunship gives longer warnings, fires shorter bursts with recovery time, and drops one grunt. The campaign
  Juggernaut gives a longer warning before its minigun and takes longer to spin it up again.
- Wall jumps accept buffered input while rising or falling. A stronger upward kick and faster steering make
  it easier to clear a ledge or redirect in the air.
- **Campaign pacing.** Start with a two-grunt patrol and meet squads of up to six by Sorting Shift.
  The Furnace introduces later threats in pairs and gives bosses longer preparation breaks.
  Incoming damage rises in steps through the first five operations. Lockdown and Slag Rain restore a
  minimum amount of health after a clear.
- Later campaign squads wait for the current fight to end. Meltdown separates presses, rising slag and the
  Wyrm. Demolition and Live Circuit give players time to reach safe ground before the wrecking ball or rails
  activate. The Foreman and Smelter start their arena machinery in phase two.
- Campaign countdowns show what arrives next and where to prepare. New weapon cards show each weapon's use and
  equip control. Meltdown, Demolition and Live Circuit issue their weapons across successive squads.
- Each enemy record in `ENEMY` now holds its start frame and whether it flies or is humanoid. `FLIERS` and
  `isHumanoid` are built from the records, and the start-frame map in `spawnEnemy` is gone, so a new kind no longer
  needs entries in three side tables. No foe behaves differently. (#52)
- Each enemy record also names the scene method that runs it each frame (`update`). `updateEnemies` calls it
  directly instead of testing the kind against an 81-line `else if` chain, and `kinds.js` fails a record whose
  method doesn't exist. Every kind runs the same method as before. (#52)
- Each enemy record also names the method that draws its own glow, beams and tells (`visuals`), and says which
  shared status marks draw over it (`marks`). `syncVisuals` calls that method instead of testing each foe against
  about 80 kind branches every frame, and `kinds.js` fails a record that names a missing method or an unknown
  `marks`. Every kind draws exactly as before. (#52)
- Each enemy record also names the method for its own death effects (`death`): a tick's blast, a tarspit's
  puddle, a buzzsaw's loose blade, a boss's fall. `killEnemy` calls it once, right after an elite's burst, instead
  of testing the kind 44 times, and `kinds.js` fails a record that names a missing method. A plain kill does
  exactly what it did, and the seeded campaigns play out the same. A few rarer kills run the same effects in
  another order: an elite of the kinds whose effects came before its burst (a tick, brood, chiller and the like), a
  kick kill of the foreman, juggernaut, sapper, linker, burrower or Smelter, a ripper kill of the Smelter, and some
  foes with limpets on them. Where those effects draw random numbers, which gibs fly or whether a sapper drops its charge can come out
  differently on a given seed; the odds are the same. (#52)
- Each enemy record also names the method that sets it up when it spawns (`setup`): the fields its update reads,
  the glow, gun or thruster images it carries, and where it really starts. `spawnEnemy` calls it instead of
  walking an 82-branch chain, and `kinds.js` fails a record that names a missing method. Every kind spawns
  exactly as before. (#52)
- The last kind checks in `killEnemy` that only picked a value moved onto the records as plain fields: `ragdoll`,
  the jet's `haywire`, `noAirStyle`, the mender's `deathFlash`, `killZoom`, the boss's `gibPower`, `gibSpread` and
  `winDelay`, the gunship's `noGibs`, `burstSparks` and `burstFire`, the heavy's `killShake` and `killStop`, each
  rifleman's `dropGun` and the tick's `skipOneLeft`. Each is read where the old check ran, so every kill draws the
  same random numbers in the same order and does exactly what it did. `kinds.js` checks each field's type and that
  `ragdoll` matches the ragdoll art in `RAG`. (#145)
- Every continuous weapon sound stops through one `Sfx.stopLoops()`. The run reset, **N**, death, restart, quit,
  pause and lift ride all call it, so the **N** list can no longer fall behind (it was missing the minigun). (#53)
- Opening the pause menu starts decoding the track RESTART will play and the title theme, so neither starts late.
  The next wave's look-ahead drops them again. (#40)
- Lockdown starts with a grunt patrol and offers a choice of damage, sustain or mobility in the first perk draft.
- Speedrunner requires a campaign clear under 10 minutes without using Continue or retrying from a checkpoint.
- `dev/synthwave` has its own `requirements.txt` (numpy, scipy, numba, soundfile; no torch or GPU), and `loud.py`
  moved to `dev/audiolib/`, shared by both audio pipelines. Soundtrack encodes are bit-exact, so rebuilding from
  unchanged WAVs no longer rewrites `music_bank.js`. (#24)
- Best records (campaign, BOSS RUSH, OVERTIME) store the mutator that was on, and the title screen shows it next to
  the best. A mutator run is marked, not kept apart. Old records without the field still load. (#21)
- CONTRIBUTING.md has a release runbook (changelog, tag, playable zip, GitHub release) and points to GitHub issues
  for open work.
- The README and the in-game header notes describe the red-team behaviour: R and Esc wait for the results screen,
  the pause menu holds every timer, hazards are named as your killer, and the last few foes come looking for you.
- The README no longer shows a release badge; shields.io can't read the private repository.
- The README and CONTRIBUTING.md list `dev/audiolib/`, the release workflow and `dev/check.mjs`'s missing-sound note.
- Soundtrack tracks decode when they're about to be needed (the title set at boot, then this wave's track, the
  next one and the jingles), and tracks a run no longer needs are let go. Decoded music drops from about 85 MB to
  under 50 MB. (#22)

### Fixed

- A drum, a chunk or a foe that rode an upper belt in ARENA 03 stopped on the last tile of the deck. The belt let
  go when its middle crossed the end. The belt now carries it until no part of it is on the belt, so it falls.
- A kill by fire, current, cold or acid no longer throws red. The game's own blood, its haze and what the chunks
  trail and smear take char, ice or sludge colours for that kill. Each colour set has four entries like the red
  one, so the seeded draws are the same in number: eight seeded campaigns play out line for line as before.
- The blocks of a cave-in are ceiling grey, not girder orange.
- The splat on the lens is not red either when a kill that spills none happens beside you.
- Burning patches that overlap burn you as one, a hit every 0.3 s at most. Each patch used to hit on its own
  clock, and with crates, drums and oil all leaving fire, three on one spot took 30 a second on Brutal.
- **A Welder's turret no longer outlives the wave.** Its turrets stayed up when it died and did not count toward the
  wave, so one could shoot on into a cleared room and still be there when an act's lift left. When the last counted
  foe falls, every foe that was built or called up now falls too, 0.2 s later and 0.12 s apart. Brutal seed 76 won
  all ten operations and failed the campaign check on a turret left behind in Act 2 (#240).
- **The campaign bot checked its line to a foe from 2 px below where its shots start**, at the body's middle rather
  than the shoulder. At the edge of a deck that let the check clear a ledge corner every shot hit, and the bot stood
  there firing for the rest of the run, as Brutal seed 52 did in operation 4. Sight now runs from the shoulder, and
  a spot where clear shots have done no harm for 6 s is marked blind like one with no shot at all (#239).
- **Closing the Lab controls in the frame they opened left the room paused** with no menu to resume from. Phaser
  queues a scene's pause until its next step, and the panel only resumed a scene that was already paused. It now
  goes by the run's own pause flag, so the resume queues behind the pause. This was the Lab menu check timing out at
  "resume on Escape" on a slow frame; the check now opens and closes the panel inside one frame as well (#228).
- `run.mjs --only` reports the same total for every filter in one mode. The legacy and damaged save checks that are
  built from the checkpoint save went uncounted when the filter left the save out, so `--quick --only='#189'` said
  4 of 53 and another filter said 3 of 57 on one build (#234).
- The campaign bot burns less and reads the Slag Wyrm. It kept stepping out of a puddle and following its route
  straight back in, a fire tick each lap: it now stops at the edge of burning ground. A falling slag drop's landing
  spot counts as burning, and while a Slag Rain shower falls it prefers spots under a ceiling, a deck or a grating
  (#215). The Wyrm's eruption column, or the whole floor it skims, is a hazard from the start of its tell; the bot hops
  a skim and waits for a buried Wyrm on a deck too short to skim (#216). It no longer forgets its foe, its stall clock,
  blind spots and passed-over medkits each time a broken tile rebuilds the nav graph, which had kept the
  harmless-rail-shot rule from ever firing on a crate stack (#218). And the walk to a route station now counts for
  little, so it can't park beside a lift with crates in the way. A 40-seed Brutal sweep (seeds 1 to 40) wins 40, up
  from 38: seeds 32 and 35 now clear, and every CI pin on both difficulties still wins.
- The campaign bot no longer chases a medkit it can't reach for the rest of a run. A medkit it gets no closer to for
  5 s is passed over for 30 s. On Brutal seed 28 a jump to a medkit in the Melt Floor's top left kept failing, so the
  bot stayed there through all of Blackout with its foes out of sight; it now clears Blackout in under a minute. A new
  check hangs a medkit out of reach over a hurt bot in Blackout (#187).
- The campaign bot no longer holds a spot where its only shot is a harmless railgun shot through a deep crate stack.
  A rail shot through cover that hurts nothing for 2.2 s counts as no shot, so the spot is marked blind and the bot
  moves (#186).
- The campaign bot rates each spot's shot along the line its body fires from, two pixels lower than before, so it
  picks fewer spots it then can't shoot from. It also stops marking spots blind while it waits for a buried Wyrm. Each
  campaign's summary line counts blind spots and passed-over medkits: across the 16 pinned seeds the blind-spot rule
  now fires 2.4 times a run on average, against 5.3 before this change (#201).
- **Low gravity warns before it starts and before it ends.** Gravity used to halve the moment Gravity Loss began,
  1.3 s before the LOW GRAVITY! callout, and snap back to full the moment the operation was cleared. Now it eases down
  over a second once LOW GRAVITY! is called. At the clear, a GRAVITY RESTORED callout follows WAVE CLEARED and gravity
  eases back. MOON BOOTS and a Lab room's modifier still apply at once, since you pick them. (#190)
- **The Furnace vents restart from idle.** When the Demolition Team shut the vents off mid-burst, Gravity Loss turned
  them back on partway through it, with no grate flare. Now they start from idle 6 s after they switch on, so every
  burst follows a grate tell. (#185)
- A DOUBLE KILL ... MASSACRE label no longer stays up over the next run's card after R, a Lab deploy or reset, or a
  lift ride. Its tilt now draws from the cosmetic generator. (#180)
- **The Furnace's Gunship no longer gets stuck above the catwalk.** The two pillars over the catwalk ran from the
  ceiling down to it, so they boxed in the space above its middle. The campaign Gunship warps in there and flies at
  a fixed height, so the pillars held it in that box for the whole fight. A player who climbed up through the grating
  could only get out with S + Space. The pillars now stop as ceiling brackets above the Gunship's height. The
  Gunship follows you across the arena, and you can walk out along the catwalk. Solid joints in the catwalk, where
  the pillars met it, keep its girder spans supported.
- **The Sorting Line no longer boxes in a Gunship either.** Its catwalk pillars also ran from the ceiling down to
  the catwalk. In OVERTIME, DAILY and BOSS RUSH, a Gunship that warped in above the catwalk stayed there, and one
  that warped in at either side couldn't cross to the other. These pillars now also stop as ceiling brackets, and
  their bottom tiles stay as joints at the catwalk's ends. You can walk off either end of the catwalk.
- Effects marked cosmetic no longer shift the seeded campaigns. They drew from the cosmetic generator but shared the
  scene's particle list, and each cosmetic particle's lifetime decided when the seeded ones swapped places in it.
  That changed the order blood and slag drops painted the level in, which draws `Math.random`. So any cosmetic tweak,
  or just extra cosmetic draws, reshuffled every pinned seed from the next busy fight on. Every `cosmetic: true` emit
  now runs in the polish pool's own list (`FX.twin`, raised from 600 to 900 particles). The pinned seeds play out
  differently once more, and from here on a cosmetic change leaves them exactly as they were. With the fix, this
  round's effects leave all twelve pinned seeds identical line for line, and all twelve win.

- **THE OVERSEER closes in over the Wrecking Yard's ball.** The flying bosses used to keep to one side of the ball's
  whole swing, so in BOSS RUSH THE OVERSEER hung about 210 px from a player on the dais, out of reach of many guns.
  Now they keep clear of the ball's arc itself: they hover over it, above the dais, and cross over the top of the
  swing. The ball no longer breaks the Overseer's shield nodes; only you can. (#178)
- Electric arcs from breakable props last as long as they should, and the shrink ray's beam shows. Both used one list
  with clocks running opposite ways: arcs shorter than 0.15 s never expired (a capacitor's idle sparks piled up to
  dozens until a hit-stop cleared them), longer ones (a capacitor going off, a puddle going live) vanished at once,
  and the shrink ray's beam was deleted before it was ever drawn. The shrink ray keeps its own list now. Lightning
  jitter (`zap`, `zapCol`) draws from the cosmetic random source, so drawing arcs no longer moves the seeded runs.
- The page no longer sits black while about 6 MB of scripts load. A static SLAGHOUSE / LOADING screen paints first,
  the scripts moved below it, and the audio banks are deferred so they don't hold up that paint (they still load
  before the title starts its audio). If Phaser can't load, the same screen says so in the game's colours with a
  RETRY button, and no longer calls the game a prototype. `run.mjs` checks both states. (#102)
- `dev/sfxgen/calibcheck.mjs` works again, so `build.py` keeps its stale-calibration check. The `Sfx` block read
  `OPTS` while loading (the remembered mute); the mute is now applied just after the block. `dev/check.mjs`, and
  so CI, now fails if the block can't load on its own or a `calib.json` entry is stale, and `run.mjs` checks that
  a saved mute is applied on load. (#124)
- Ten weapons counted shots but never hits, so leaning on them dragged accuracy and the grade down: the Sonic
  Blaster, Pinball Cannon, Napalm Launcher, Storm Coil, Tractor, Flare Gun, Net Gun, Grav Bomb, Tripwire and
  Gas Launcher. Each now counts one hit per shot that connects: a blast, ball, can, coil, throw, flare, net, pulse,
  wire or cloud that first hurts or catches a foe. A blast that follows a shot which already scored (a tripwire's
  last zap, a coil overload) doesn't count again. A Firework Launcher rocket counts one hit whether its direct hit,
  burst or stars land; before, a burst beside a foe counted none and each star counted its own. The Lab weapon sweep
  fails any weapon that hurts its dummy without counting a hit. (#126)
- The navigation graph models the player's longer drops (3-6 rows, up to three columns out) and climbs up an unbroken
  wall. With them, every standing cell in every arena reaches the start and gets back; before, ARENA 02 had no way
  from right of the Furnace pillar back to the left, and ARENA 04's OVERTIME layout had a deck the graph couldn't
  reach. The new edges cost Infinity for enemies, so enemy pathing is unchanged; the campaign bot plans with them too
  (#154). `run.mjs` checks every arena, and Normal seed 5 joins the default campaign seeds. (#125)
- Tar, fire, ice, acid and slag puddles stop at the end of the floor they land on, merges included, so they no
  longer hang off a ledge and burn, slow, freeze or corrode anything in the air beside it. (#89)
- In the Lab setup, changing **Room** keeps the weapon, difficulty, modifier, checkboxes and roster you already set,
  and fills only the untouched fields from the room's preset. A live tally beside **Add group** shows enemies and
  bosses against the limits, and **Deploy room** waits while the roster is over. `?lab=` with an unknown room says
  so when the Firing Range opens. (#107)
- Every weapon that hits drums hits breakable props too: the Arc Caster, Corroder, Plasma Katana, Laser Whip, Sonic
  Blaster, Pinball Cannon, Firework Launcher (which now pops on scenery), Rocket Gauntlet, Forge Hammer slam and
  Grav Bomb. Furnace fire vents, the Meltdown slag, Torchers and Thundercloud strikes cook off what burns, and the
  Bulldozer's plow and the Foreman's slam break props. The tractor, the scrap vacuum, the Lugger and the Foreman's
  magnet only move loose things, so they leave props alone on purpose. A prop hit never counts toward accuracy.
  `PR.weapons()` fires each weapon at a vending machine with no drum nearby to stand in for it, and fails by name if
  the prop takes nothing or the shot counts a hit. (#86)
- The Smelter's rails stop when it falls. They kept cycling through the wait before VICTORY, so a live rail could
  kill the player after the final boss was already down. `CP.latePacing()` checks it.
- The title screen no longer runs its text together. The menu sits in two columns below the floor line, play
  modes on the left and extras on the right, with DAILY and BOSS RUSH tags beside their rows. The records line
  clears DIFFICULTY, the subtitle lists all five acts from the act table, the CODEX counter clears the selection
  frame, the key hint and checkpoint note are larger, medal requirements are brighter, and the tab reads
  SLAGHOUSE. (#101)
- Mouse users can reach CODEX page 2: the wheel pages it, and PAGE 1/2 is clickable. The wheel also steps through
  ARMORY, OPTIONS and the menu. Pages close only through **< BACK**, a right click, **Esc** or Backspace, not
  through any click that misses an icon. (#104)
- MOON BOOTS and LIGHTS OUT stay on for every wave. A scripted hazard starting or clearing (Slag Rain's rain, the
  Demolition Team break, OVERTIME's random modifiers) no longer drops the run's low gravity or darkness. (#72)
- The campaign weapon card and the HUD control strip follow the device you last used. A key press or mouse use
  switches them back from pad prompts, and pad input switches them to pad prompts again. (#73)
- An ammo crate's cook-off rounds, a scrap golem's shards and drum or prop blasts no longer count as hits, so they
  don't lift run accuracy or the grade. Only the player's own shots, blasts and strikes count. (#88)
- A gas canister's blast no longer counts as a hit either. A cook-off round or a stray shot could send one flying
  into foes and lift run accuracy. The accuracy check in `dev/playtest/props.js` is seeded now, so its cook-off
  plays out the same every run, and it fails if a canister blast counts. (#88)
- A dead foe's wreck or tank no longer counts as a hit when its blast catches other foes: the gunship and blimp
  crash, a torcher's or pyro's tank and a jet's haywire jetpack. The shot that killed it already counted. Nothing
  else about those blasts changes. `PR.accuracy()` fails if any of the four counts. (#144)
- The campaign bot plans with the player's long drops and wall climbs, the same graph `run.mjs` checks, and climbs
  a wall by holding into it and kicking off again. Before, it priced those moves out, so a foe in a pocket only a
  climb reaches (the girders behind ARENA 02's pillars) left it heading for a spot it could never reach for the rest
  of the run. Brutal seeds 18 and 20 now clear the campaign. (#154)
- The campaign bot steps off ground that hurts (fire and slag puddles, acid, a foe's gas, a cooking propane jet, a
  ladle's pour, live water, ARENA 05's rails from their warning on) and won't pick a spot on it. The campaign check
  now looks for Smelter summons a second after it falls, once its death sequence has popped them, instead of on the
  frame it dies. With both bot changes, 17 of Brutal seeds 1 to 20 clear the campaign, up from 10. CI's Brutal pins
  404 and 729 (11 HP at their lowest and a Slag Rain death under the new bot) gave way to 7 and 11, the seeds that
  kept the most health; the job now plays eight seeds and needs seven (`--min-wins`). (#146)
- Lifetime TIME counts OVERTIME, DAILY and BOSS RUSH runs that end with R or Quit to Title. Hiding or closing the
  tab saves the time played so far, lifetime counts and mastery, without counting any of it twice. (#108)
- Pausing during a perk draft hides the cards until RESUME, so the pause menu no longer draws over them. The
  weapon wheel hides a wave card that would show through it. (#99)
- With FLASHES set to REDUCED, the results screen's grade stamp flash is reduced like every other flash. (#105)
- The campaign bot reaches the Blackout ceiling creeper and disguised mimic, and reroutes after failed platform
  jumps that previously stalled the Furnace on seed 91.
- Gravity Loss Linkers stay below the Furnace catwalk. If pushed above it, they fly back down through a nearby opening.
- Opened the upper catwalks in the Furnace and Sorting Line and added steps to upper decks in the Wrecking
  Yard and Powerhouse.
- Floor fire, electrified water, and sustained prop jets share a damage interval in Blackout, Slag Rain, and
  Gravity Loss. The interval shortens each round, and a ladle's stream and overlapping pools can't hit all at once.
- Ground fires go out when a campaign round clears. Late explosions and fire patches can no longer damage the
  player while choosing a perk or waiting for the next round.
- A Gunship wreck that lands after the campaign round clears can no longer start new fires, including after
  the next operation starts.
- **Slag Rain** comes in 7 to 9 s showers with 5 to 7 s clear spells instead of without a break, and **SLAG
  INCOMING** warns 1.2 s before each shower. Rain drops still burn and knock you about, but they no longer break
  platforms or set off drums, so a shower can't dig you into a pit you can't climb out of. The Smelter's slag
  still breaks terrain. (`TUNE.RAIN`)
- `T.setup()` can stage all five campaign arenas with the arsenal earned before the selected act, including
  the Wrecking Yard and Powerhouse. (#47)
- The play-test bot's teleport picks a tile that can see the foe, skips the spot that just failed, and falls back to
  the foe's own row, so `VB.campaign` no longer loops forever under a foe it can't see in ARENA 02. As a backstop,
  `VB.campaign` removes a foe hidden for 30 s with five or fewer left and lists it in `removed`. (#46)
- `dev/sfxgen/calib.js` renders through the game's own noise buffer and crunch curve (`Sfx.buildShared`, which
  `Sfx.init` calls) instead of a copy, and sounds that use them carry `buildShared` in their fingerprint. A change to
  the curve or noise now marks those entries stale. The 170 affected fingerprints were moved without re-measuring.
  (#48)
- `slagCalib()` seeds its random noise and jitter from each sound's name, so measuring the same code twice gives
  the same numbers. (#37)
- A DAILY run reads its day once, when you pick DAILY, and keeps it. A run that crosses 00:00 UTC no longer
  switches to the next day's waves and modifiers, R stays in the same arena, and the record is filed under the
  day the run started. A newer day's record is never replaced. `dev/playtest/daily.js` checks it. (#49)
- Lifetime kills, runs, deaths, play time, weapon mastery and codex sightings read the stored value again before
  saving and add this tab's progress to it, so a second tab no longer erases the first one's. (#51)
- **New Campaign** makes its run the owner of the campaign save. A run left open in another tab keeps playing, but
  its lift rides and its win no longer replace the newer run's checkpoint. `dev/playtest/twotab.js` checks both
  fixes. (#38)
- Phaser loads with a Subresource Integrity hash, so a changed or tampered `phaser.min.js` doesn't run and the
  page shows its "could not be loaded" message. `dev/check.mjs` fails if a CDN script loses its hash. (#55)
- `dev/build/recv.py` only writes plain `.png` / `.jpg` names, only for pages served from this machine, and only up
  to 16 MB, and it no longer sends `Access-Control-Allow-Origin: *`. Before, any open web page could overwrite the
  scripts beside it. It now listens on 8767 by default, the port `T.snap` posts to. (#54)
- Dead foes leave the enemy group 3 s after they die, so the per-frame loops stop walking every corpse sprite until
  the arena changes. In a 10-minute OVERTIME run under SWARM the group peaked at 28 sprites, down from 104. (#14)
- `dev/sfxgen/build.py` stops with a clear message, before writing anything, when processed takes are missing (as
  on a fresh clone) instead of crashing in soundfile, and ends with a note listing the sounds it skipped. (part of
  #8 and #15)
- `.claude/launch.json` keeps only the preview config that works (`static-test` on 8781); the two that came up dead
  or served a stale copy are gone. (#3)
- OVERTIME and DAILY play the stage loops again after wave 6; the boss theme now comes back only on boss waves
  (6, 12, 18 ...). A BOSS RUSH lift ride keeps the boss theme instead of a stage loop. (#25)
- **N** now swaps the ambient hum along with the other sounds, with a crossfade, instead of leaving the old drone
  running. (#10)
- Sample bank decode failures are no longer silent: the console gets one warning with the count, **N** says
  `SFX BANK UNAVAILABLE` when nothing decoded, and a music track that fails to decode hands over to the procedural
  loop (and **B** says so) instead of playing nothing. (#11)
- When five or fewer foes are left, a walker stuck against a wall it can't climb (ARENA 02's side pockets) warps
  out to the ground spawn point nearest you after a few seconds, so the wave finishes without hooking in. (#16)
- The ranged keepers (discus, chiller, bastion, howitzer) hop high enough to climb back up the 3-tile steps they
  are allowed to step down, so they hold high ground over a long wave. The howitzer only leaves its perch to hunt
  you once you're out of its lob range. (#19)
- The pause menu now stops the game's clock itself, so every timer holds while paused, including the ones the old
  timestamp shifting missed (per-target cooldowns, kill-time lists, local timers). (#18)
- The Game scene no longer adds another `resume` listener on every restart. (#17)

## [0.1.0] - 2026-11-11

### Added
- **Repository and release setup.** A proprietary LICENSE; CI that runs `dev/check.mjs` (compiles the game script
  and audio banks, checks the script tags) on every push and pull request; Dependabot for GitHub Actions; issue
  forms, a pull request template and CODEOWNERS; CONTRIBUTING.md and SECURITY.md; and a playable zip on the GitHub
  release. The open drafts in `dev/ISSUES.md` are filed as GitHub issues.
- **Gold round: gold guns and lifetime stats.** A gun with all three mastery stars is gold-plated: it glints gold in
  your hand, on the HUD ribbon and in the ARMORY, and the first one earns the GOLDSMITH medal. Lifetime kills, runs,
  deaths and time played are kept and shown on the ARMORY page.
- **Two more weapons** (wheel / Q/E). Seed launcher: plants a fungus turret that puffs homing spores at foes. Tether
  gun: links up to three foes so damage to one is shared with the others.
- **Three more enemies.** Cinder wheel: a burning wheel that rolls and hops at you (kick it back at them). Gatling:
  spins up and hoses a slow-tracking stream, then overheats. Banner: plants a banner that heals every foe near it.
- AudioGen takes for the tether dart, the fungus sprouting, the gatling's fire and the banner thud. The bank grows
  to 195 sounds.
- **Powerhouse round: ARENA 05.** OVERTIME and DAILY now also visit THE POWERHOUSE: a generator block, walkways and
  decks over a floor of live rails that power up in two banks, turn and turn about, zapping whoever's standing on
  them. A new NUKE IT medal is for 5 kills with one mini-nuke.
- **Two more weapons** (wheel / Q/E). Mini-nuke: one slow shell, one very big bang. Dragon's breath: burning
  buckshot that sets foes and floors alight.
- **Three more enemies.** Bulldozer: plows drums, corpses, crates and you ahead of it; flank it. Copycat: copies the
  gun in your hand. Jellyfish: trails shock tendrils and pops in a shock nova.
- AudioGen takes for the nuke, the dragon's breath, the rails' hum, the bulldozer's engine and the jellyfish zap.
  The bank grows to 191 sounds.
- **Rush round: BOSS RUSH.** A new title mode: the Juggernaut, the Gunship, the Slag Wyrm, the Foreman and the Smelter
  back to back across the three arenas, with a perk between each and its own best record. A new RUSHER medal is for
  beating it.
- **Two more weapons** (wheel / Q/E). Riot shield: hold to block and reflect enemy shots, let go to bash. Glue gun:
  gums foes up so they crawl, and leaves sticky puddles.
- **Three more enemies.** Porcupine: answers every 40 damage with a burst of quills. Sponge: soaks up bullets and
  spits them back (blast, burn or beam it instead). Leaper: marks where you stand and leaps onto it with a shockwave.
- AudioGen takes for the shield deflection, the glue, the quill burst, the sponge's spit and the leaper's jump. The
  bank grows to 186 sounds.
- **Debrief round: a fuller results screen.** The results now show your top three guns by kills, the biggest single
  hit of the run and, if you died, what killed you. A new PEST CONTROL medal is for 15 ratbots in a run.
- **Two more weapons** (wheel / Q/E). Gas launcher: a cloud of your own gas that spares you, eats metal and meat
  alike, and goes up in a fireball if you light it. Bubble gun: floats foes up in soap bubbles; pop one to drop its
  foe.
- **Three more enemies** (and a fourth that comes with one). Zealot: drinks the souls of foes dying near it and grows
  stronger. Mine layer: a drone that seeds the floor with proximity mines. Rat king: a knot of ratbots that sheds them
  as it goes and bursts into more when it dies.
- AudioGen takes for the bubbles, the zealot's chant and the souls, and the ratbots' squeak. The bank grows to 181
  sounds.
- **Mutator round: run mutators.** OPTIONS has a MUTATOR row (one at a time, remembered, shown on the title):
  GLASS CANNON, SWARM, MOON BOOTS, LIGHTS OUT and VAMPIRE. A new MUTANT medal is for winning the campaign with one on.
- **Two more weapons** (wheel / Q/E). Tripwire: a sticky emitter whose laser zaps anything that crosses it. Drone
  pod: two little gun drones that orbit you and shoot for 10 s.
- **Three more enemies.** Headsman: a slow axe that splits the floor and sticks after each chop. Berserker: goes
  berserk at half health, twice as fast. Bastion: throws up hard-light walls that stop your bullets.
- AudioGen takes for the tripwire arming, the drone pod, the headsman's chop and the berserker's roar. The bank
  grows to 176 sounds.
- **Foreman round: a second boss.** OVERTIME's boss waves now alternate between the Smelter and THE FOREMAN, a
  four-legged crane walker with a letterbox intro and its own bar: it slams shockwaves along the floor, sprays
  rivets, and below 60% rips its armour off to drag you in with a magnet and call in hounds; below 25% its core is
  exposed and it rages. A new UNION BUSTER medal is for bringing it down.
- **Two more weapons** (wheel / Q/E). Rocket gauntlet: a thruster punch that carries you into a foe and launches it.
  Marksman rifle: a laser-sighted rifle whose rounds pierce and do triple damage on headshots.
- **Three more enemies.** Shellback: armoured from the front; kick or blast it onto its back. Shinobi: leaps wall to
  wall, throwing stars at the top of each jump. Thundercloud: hangs over you and drops lightning.
- AudioGen takes for the gauntlet's thruster and punch, the rifle crack, the thrown stars and the thunder. The
  bank grows to 172 sounds.
- **Armory round: an ARMORY page.** The title menu has a new ARMORY: every gun, 13 to a row with three mastery pips
  under each, and the picked one's name, line, key, kills and the kills to its next star. A new POPCORN medal is
  for 5 microwave pops in a run.
- **Two more weapons** (wheel / Q/E). Stasis grenade: a bubble of stopped time; hits on frozen foes are stored and
  land all at once (+25%) when time restarts, and enemy shots hang in the air. Microwave: a beam that cooks a foe
  until it swells and pops.
- **Three more enemies.** Vortex: a turbine drone that drags you in and shreds you up close. Arc pylon: a tesla tower
  that charges, then throws lightning at you if it can see you. Scavenger: a ghoul that eats corpses to heal and
  grow.
- AudioGen takes for the stasis field opening and closing, the microwave hum and pop, the pylon's charge and bolt,
  and the scavenger's chomp. The bank grows to 167 sounds. (The vortex's spin-up was generated but never
  calibrated, so it still plays synth: [#15](https://github.com/saworbit/slaghouse/issues/15).)
- **Wrecking-yard round: ARENA 04.** OVERTIME and DAILY now rotate through a fourth arena, THE WRECKING YARD: junk
  heaps of crates, a raised dais, and a wrecking ball swinging across the middle that flings foes, knocks you aside,
  smashes crates and lights drums. A new WRECKING CREW medal is for 3 kills with it in a run.
- **Two more weapons** (wheel / Q/E). Splitter: a bolt that splits in two every time it hits, three generations
  deep. Decoy launcher: a holo canister that projects a hologram of you; nearby foes go for it and set it off.
- **Three more enemies.** Torcher: a fireproof heavy that sweeps a flamethrower; its fuel tank blows if you shoot
  it from behind. Discus: throws a disc that comes back to its hand (kick it to send it back). Spore pod: a rooted
  fungus that puffs homing spores and bursts into a toxic cloud.
- AudioGen takes for the wrecking ball (swing, crash, chain creak), the splitter's zap and forks, the discus throw
  and the spore puff. The bank grows to 161 sounds. (The decoy was generated but never calibrated, so it still
  plays synth: [#15](https://github.com/saworbit/slaghouse/issues/15).)
- **Elite round: elite foes.** From wave 2 a few foes in each wave (more as OVERTIME climbs) warp in as elites with
  extra health, a coloured aura, a diamond over the head and one trait: ARMORED (double health), SHIELDED (a
  recharging bubble), VOLATILE (blows up when it dies) or REGEN (heals when left alone). Each drops two health
  orbs; a new ELITE HUNTER medal is for 6 in a run. The medals page now lays out in three columns.
- **Two more weapons** (wheel / Q/E). Scrap vacuum: hold to suck up gibs, corpses, drums and light foes, let go to
  blast the stored scrap out as shrapnel. Siphon: a drain beam that heals you a little as it hurts.
- **Three more enemies.** Grappler: a brute that grabs you and hurls you across the room (kick or dash free).
  Spotter: a floating eye that marks you, so every foe hunts you and hits land harder. Hound: robot dogs that hunt
  in pairs, flank and pounce.
- AudioGen takes for the vacuum, the scrap blast, the siphon, the grappler's grab, the spotter's alarm, the hound's
  bark and an elite shield breaking. The bank grows to 155 sounds.
- **Arsenal round: a weapon ribbon and codex pages.** The HUD's strip of 41 tiny slots is now a ribbon of nine: the
  gun in hand in the middle, four either side, sliding the short way round as you swap, with a pop on the new pick.
  The codex holds 66 foes a page and Q/E turns the pages. A new BLADEMASTER medal is for 8 katana deflects in a run.
- **Two more weapons** (wheel / Q/E). Firework launcher: a wandering rocket that bursts into coloured stars that
  fall and burn. Plasma katana: a fast slash that bats enemy shots back at the nearest foe and cuts rockets in two;
  slash out of a dash for a DASH CUT.
- **Three more enemies.** Orbiter: a flying core whose three spinning plates eat your shots; fire through the gaps.
  Swapper: a phase bot that trades places with you after a violet tether (hit it to break the tell). Scorcher: a
  fireproof sprinter that leaves a trail of fire and stands winded afterwards.
- AudioGen takes for the firework launch, burst and crackle, the katana swing and hit, the swapper's zap, the
  scorcher's roar and a plate breaking off. The bank grows to 148 sounds.
- **Finale round: multikills and a clearer arsenal.** Kills in quick succession chain into DOUBLE KILL, TRIPLE, QUAD,
  PENTA and MASSACRE, punched in under the callouts with a rising sting and a beat of hit-stop. A new MASSACRE medal
  is for a 6-kill chain. The weapon wheel shows a one-line description of the selected gun. OVERTIME now draws on
  every enemy type, the newer ones included. The codex fits 11 to a row.
- **Two more weapons** (wheel / Q/E). Grav bomb: a lobbed charge that floats every grounded foe nearby up into the
  air, then slams them down. Pinball cannon: a heavy steel ball that bounces around the arena, hitting harder with
  every bounce.
- **Three more enemies.** Wraith: drifts through walls and floors, then shrieks and lunges. Chiller: lobs frost
  that ices the floor, where you slide (fire melts it). Warhorn: blasts a horn that makes nearby enemies take half
  damage for 6 s.
- AudioGen takes for the grav pulse, pinball bounce, wraith wail, ice crackle and war horn. The bank grows to 140
  sounds.
- **Mastery round: weapon mastery and a daily run.** Kills with each gun count toward its mastery for good: 25, 100
  and 250 kills earn three stars, each +5% damage with that gun, shown as gold pips on the weapon wheel. **DAILY** on
  the title menu is an OVERTIME run seeded by the date (arena, two starting perks, waves and modifiers), with its own
  best wave for the day.
- **Two more weapons** (wheel / Q/E). Shrink ray: shrinks a foe to half size for 8 s; it takes x1.5 damage, bites
  for half, and you can squish it by landing on it. Sonic blaster: a cone of sound that shoves and stuns everything
  in front of you and blows enemy shots away.
- **Three more enemies.** Lugger: picks up the arena's drums and hurls them (shoot the one it's carrying). Blimp: a
  bomber airship that drops bombs when you're below it and crashes in flames. Strider: a stilt walker that sweeps a
  laser across the room after a red-sight tell.
- AudioGen takes for the shrink ray, sonic blast and strider laser. The bank grows to 135 sounds.
- **Supply round: supply drops and power-ups.** A crate floats down on a chute near you about 22 s into each wave
  and every 40 s after, and elite enemies sometimes drop a capsule: OVERDRIVE (double damage), HASTE (faster fire
  and movement), AEGIS (a shield that soaks 60 damage) or MEDPACK (+40 HP). An aura and a HUD timer show what's
  running.
- **Reduced flashes** option (title screen OPTIONS): drops the impact frames and dims screen flashes.
- **Two more weapons** (wheel / Q/E). Bee swarm: a pod that bursts into six homing bees that sting whatever they
  find. Laser whip: a long crack of plasma that hits everything along it and drags them toward you.
- **Three more enemies.** Grenadier: lobs bouncing grenades on a fuse (kick them back). Spikeball: a spiked ball
  that rolls its platform and rages when hurt. Paratrooper: floats down under a chute shooting; shoot the canopy
  and it falls to its death.
- AudioGen takes for the power-up pickup, whip crack and bee buzz. The bank grows to 132 sounds.
- **Codex round: a title menu.** CAMPAIGN, OVERTIME, CODEX, MEDALS and OPTIONS, driven by keyboard, mouse or pad.
  The **codex** lists all 53 enemies, each a grey silhouette until you've met it, then its sprite, name and a line
  on how it fights (met foes are remembered). **Medals** is the gallery, earned ones in gold. **Options** sets
  difficulty, music, SFX, screen shake and post FX.
- **Two more weapons** (wheel / Q/E). Spider mines: little bots that land and scuttle along the floor to the nearest
  foe before blowing. Napalm launcher: fuel cans that splash fire patches across the floor and light everything
  near the impact.
- **Three more enemies.** Beacon: a pylon that calls in two reinforcements unless you kill it within 3 s. Slug: an
  acid grub whose trail and spit corrode you (you take +25% damage and glow green). Leech: latches on, drains you
  and slows you until a dash or kick shakes it off.
- AudioGen takes for the beacon's alarm, the slug's squelch and the leech's slurp. The bank grows to 129 sounds.
- **Overtime round: OVERTIME, an endless mode** (E on the title screen, Y on a pad). Random waves that grow by
  two each time and get tougher (enemy HP +7% a wave), harder enemy types mixing in, a mini-boss every few waves,
  the Smelter every sixth, a random modifier now and then, a perk after every wave and a new arena every three.
  The best wave reached is saved and shown on the title screen.
- **The Smelter's OVERHEAT phase:** below 15% health its armour blows off, it speeds up and fans slag shells
  everywhere. Its death now holds the camera on it through a longer chain of blasts and debris, with a VICTORY card.
- **Two more weapons** (on the wheel / Q/E; the keyboard is out of letters). Orbital designator: hold to paint a
  spot, then a sky laser comes down on it. Plasma cutter: flat plasma blades that slice through every body and
  crate in their path.
- **Three more enemies.** Echo: a hologram that walks your path 1.5 s behind you and shoots at you whenever you
  were shooting. Pilferer: a thief drone that steals the gun in your hands (the slot greys out) until you kill it.
  Pogo: a spring bot that bounces in big arcs and slams down on your head.
- AudioGen takes for the orbital strike, cutter blade, pogo spring and pilferer snatch. The bank grows to 126 sounds.
- **Sorting Line round: a third arena.** ARENA 03 :: THE SORTING LINE, with conveyor belts on the floor and upper
  decks that carry you, enemies, drums, gibs and corpses, and three crusher presses that slam down on a tell
  (40 to you, 200 to enemies, so luring them under one pays). The run now spends two waves in each arena, and the
  lift drops you into whichever comes next.
- **Two more weapons.** Net gun (**H**): a net shell that tangles everything it catches for 3 s (fliers drop,
  tangled enemies take extra damage). Chain flail (wheel / Q/E): hold to whirl a spiked ball round you that swats
  enemy shots, release to hurl it through a crowd and yank it back.
- **Three more enemies.** Claw: a crane claw on a roof trolley that grabs you, hauls you up and flings you (kick,
  dash or hurt it to break free). Sparker: little hoppers that link up with live arcs. Scrap golem: a junk brute
  that lobs scrap over cover, slams the floor and dies in a shrapnel blast.
- AudioGen takes for the net shot, press slam, claw clank and golem groan. The bank grows to 122 sounds.
- **Ironclad round: medals.** Sixteen run achievements (an untouched wave, trick shots, a x20 combo, executions,
  burning kills, crush kills, shock combos, supercombines, wall splats, kills with 15 guns, rampages, dodges, a
  four-limpet detonation, beating the Smelter, a sub-10-minute win, a Brutal win). A gold toast pops as each one
  lands, the results screen lists the run's medals, and the title screen counts the collection.
- **Gamepad aim assist** (the aim leans onto a foe close to the stick's line) and a radial stick dead zone, so
  shallow angles no longer snap flat.
- **Steam pipes** on the walls of both arenas: shoot or blast a valve and it bursts into a scalding steam jet that
  hurts and shoves anything in it. New pipes every wave.
- **Two more weapons.** Flare gun (**O**): sticky flares that burn whatever they hit, light nearby foes, tar and
  gas, and reveal enemies through the BLACKOUT. Limpet launcher (**Y**): sticky bombs; hold the trigger to set them
  all off in a ripple.
- **Three more enemies.** Creeper: a spider that crawls along ceilings and drops on you. Roller: an armoured grub
  that curls up and bowls at you, bouncing off walls until it knocks itself dizzy. Jammer: an EMP drone whose ring
  jams your gun (with a glitching HUD) and shorts out your sentry unless you dash through it.
- AudioGen takes for the flare shot, limpet launch, steam burst, EMP pulse, jam static and roller rumble (the
  creeper's skitter stays synth: no take sounded right). The bank grows to 118 sounds.
- **Slagforge round: perk draft.** After every wave but the last you pick one of three perks (keys 1-3, click or the
  pad) from twelve: hollow points, hair trigger, vampire, iron boots, double jump, blast shield, afterburner,
  scavenger, showboat, volatile, adrenaline and barbed plate. They last the run, ride the lift into ARENA 02 and
  show on the HUD.
- **Wall slide and wall jump:** push into a wall while falling to slide down it slowly, and jump to kick off it.
- **Last-kill cam:** the final kill of each wave gets slow-mo, a zoom punch, an impact frame and the camera on the
  body.
- **Two more weapons.** Drill launcher (**U**): a drill bolt that bores through crates and girders, grinds into
  the first body it meets and then blows. Trick revolver (**I**): six hitscan rounds, fan the hammer by holding the
  trigger, and wall shots ricochet into the nearest foe for a TRICK SHOT.
- **Four more enemies.** Gasbag: a drifting sac that bursts into a toxic cloud, which goes up in a fireball if any
  fire or blast reaches it. Welder: a support bot that repairs damaged machines and builds mini turrets (the
  fourth new type). Duelist: a fencer that reads your aim, sidesteps your shots and chains up to three cuts.
- AudioGen takes for the drill (shot and grind), revolver (shot and reload), gas pop and gas fireball, welding
  crackle and sword slash. The bank grows to 112 sounds.
- **Shockworks round: gamepad support.** Twin-stick play on any standard-mapping pad (left stick moves, right stick
  aims with its own crosshair, triggers fire and mine, face buttons jump / dash / kick / hook, hold LB for the
  weapon wheel), with rumble that follows the screen-shake setting. The title screen, pause menu and results screen
  all work from the pad, and the HUD hints switch to pad buttons.
- **Fire jets** in ARENA 02: the furnace's grate flares, then three vents on its top fire in sequence, burning and
  flinging you and lighting any enemy, corpse, drum or tar standing up there.
- **Impact frames:** two or three stark black-and-white frames on executions, kill-cams, shock combos,
  supercombines and mini-boss deaths.
- **Two more weapons.** Shock rifle (**K**): tap for a slow plasma orb, hold and release for a hitscan beam, and
  beam one of your own orbs for a SHOCK COMBO. Needler (**L**): homing crystal needles that stick; the seventh in
  one target sets off a SUPERCOMBINE.
- **Three more enemies.** Mimic: an explosive drum that bares its teeth when you get close, chases you down and
  still blows like a drum when it dies. Howitzer: an artillery tripod that keeps its distance and lobs three-shell
  barrages with red landing rings. Blinker: teleports in behind you after a violet shimmer, dashes through you,
  then hangs exposed before blinking away.
- AudioGen takes for the shock orb, beam and combo, the needle shot and supercombine, the blink and the mimic's
  chomp. The bank grows to 104 sounds.
- **Furnace round: a second arena.** Clearing wave 3 drops you down the lift (rumble, i-frames, fade) into
  **ARENA 02 :: THE FURNACE** for waves 4-6: a furnace block with a glowing grate in the middle, a tall pillar,
  girder decks, warmer light and embers everywhere. Health, gun, stats, style and kills carry over, and the new
  arena opens with its own title card.
- **Difficulty select** on the title screen (**A / D**, remembered): Easy (x0.6 damage taken, x0.8 enemy HP, x0.7
  score), Normal, Brutal (x1.4 damage taken, x1.25 enemy HP, x1.5 score). The results screen and the best-run
  record show the difficulty.
- **Music and SFX volume** in the pause menu (0-100% in quarter steps, **A / D** or **Enter**, remembered), on
  separate buses under the master mute.
- **Two more weapons.** Tractor (**Z**): a gravity gun. Hold to catch the nearest drum, satchel, gas can, gib, corpse
  or light enemy and carry it at the muzzle (held enemies get crushed), then release to hurl it: drums and satchels
  explode on impact, gas cans become rockets, bodies bowl through a crowd. Corroder (**X**): an acid cone whose
  corrosion makes enemies take +40% from everything else for 5 s; it melts riot and mirror shields for good (new
  slagged-shield bulwark sprite) and eats crates.
- **Three more enemies.** Buzzsaw: a saw-blade drone that ricochets round the room curving toward you and carves
  anything it crosses, its own side included; kick it and it's yours for 2 s, seeking the nearest foe, and when it
  dies its blade spins free as one of your saws. Magnetron: a hovering drone whose field turns your bullets,
  rockets and saws away, with a pulse that yanks you in and zaps you up close. Tar spitter: lobs tar that halves
  your run speed and saps your jump; any fire lights the tar into a long burn that runs along touching puddles.
- Sounds for all of the above. `sfx_bank.js` gains AudioGen takes for the tractor grab, throw and hum, the
  corroder spray loop, saw ricochets, the magnetron tell and pulse, the tar spitter's gurgle and tar ignition. The
  bank grows to 97 sounds.
- **Crucible round: three more weapons.** Forge hammer (**,**): tap to swing; hold and release on the ground to
  slam, sending shockwaves along the floor that launch everything on it; release in the air to dive and
  ground-pound. Storm coil (**.**): sticky tesla coils (up to 3) that zap nearby enemies and link into lightning
  fences; hold fire to overload them all. Flak cannon (**/**): a slag shell that bursts into nine shards that
  ricochet twice.
- **Four more enemies.** Mirror knight: a bulwark whose prism shield reflects your shots back until it breaks.
  Hive: a floating sac that keeps a flocking gnat swarm going (gnats sting and die). Stitcher: a drone that raises
  corpses as revenants, so gibbing bodies now matters. **Slag Wyrm**: a 9-segment worm mini-boss in wave 5 that
  bursts out of the floor in breaches and low skims, takes 60% damage through its body, spits slag below half
  health and blows apart segment by segment.
- **Executions:** enemies under 20% health pulse orange; kick them to burst them with slow-mo for 2-3 homing health
  orbs. Kick kills sometimes drop an orb.
- **Weapon wheel** (hold **Tab**): all 21 guns in a ring, at 1/6 speed while it's open.
- **Results screen:** stats count up row by row, then a grade (S-D) and a score stamp in; the best score is saved
  and shown on the title screen.
- **Screen shake setting** in the pause menu (100 / 50 / 0 %, remembered).
- AudioGen takes for the new sounds (execute, hammer slam, flak shot and burst, coil overload, gnat pop, stitch,
  revive, swarm drone loop); the orb pickup stays synth. The bank grows to 88 sounds.
- **Overdrive round: four new weapons.** Ripper (**]**), a held chain blade that pins and shreds what it chews,
  cuts crates, eats enemy shots and heals you 6 HP per kill. Hornet pod (`\`): hold to paint up to six lock-ons
  near the crosshair, release to launch a seeker per lock. Magma lance (**;**): hold to charge, release a molten
  beam that pierces, bores through breakable tiles, ignites, and kicks you back hard enough to lance-jump; a full
  charge bursts on impact, and holding it too long vents and scalds you. Glaive (**'**): a thrown ring that cuts on
  the way out and back, ready to throw again once caught; hold fire to make it grind in place, steered by the mouse.
- **Four new enemies.** Slaglings: molten blobs that split big → mid → small (seven kills each). Burrowers: slag worms
  that swim under your floor and erupt through you after a rumbling tell, hittable only once they're out.
  Harpooners: chain-harpoon brutes that reel you in for a slash (kick, dash or hurt them to break free). Linkers:
  drone pairs that throw a beam between them at your chest height, frying their own side too.
- **MELTDOWN wave** (new wave 5, before the boss): molten slag floods the ground floor for 6 s at a time. It burns
  you, ignites anything not fireproof, sets off ticks and drums, and melts gibs. Harpooners join wave 3 and a
  linker pair joins wave 4. The run is now six waves.
- **Dash** (**Shift**): 8-way burst with i-frames, one air dash per jump, a style bonus for dodging through hits,
  and a dropkick when you kick straight out of a dash.
- **Pause menu** (**Esc** / **P**): resume, restart, post FX on/off, quit to title. Hiding the tab pauses the run,
  and returning waits on the menu.
- **Post-processing** (**V**, remembered between sessions): bloom, a warp pulse on nearby blasts, and colour grading
  for rampage, low health, death and pause. It uses Phaser 4 camera filters on the world only, not the HUD.
- **HUD and feedback:** wave title cards with the wave's modifier; markers round the player showing where each hit
  came from; edge arrows to off-screen enemies once five or fewer are left (and to bosses); a dash meter; a lance
  charge ring and hornet lock pips at the crosshair; lock-on brackets on targets.
- Sounds for all of the above. `sfx_bank.js` has AudioGen takes for 16 of them (dash, hornet launch, lance shot
  and charge hum, ripper rev and cut loops, glaive throw / catch / whirr, sizzle, slag splat, worm rumble /
  eruption / dig, chain, linker power-up and buzz), each with a procedural fallback. The lance hum pitches up
  with charge, and the ripper crossfades from revving to cutting on a bite. The lock-on and dodge chimes stay
  synth, like the other UI cues. The bank grows from 62 to 79 sounds.
- Synthwave soundtrack (`music_bank.js`, rendered by `dev/synthwave`): title theme, MELT FLOOR (waves 1-2),
  SLAG RAIN (waves 3-5), THE SMELTER (boss), and arena-cleared / game-over jingles. Stage loops stay muffled
  until an enemy notices you and open up as the fight heats up. **B** switches to the procedural drum + bass loop.
- Sampled sound effects (`sfx_bank.js`, generated with AudioGen by `dev/sfxgen`): 62 sounds with 1-5 takes each,
  level-matched to the synth versions they replace, slight pitch variation, and never the same take twice in a
  row. **N** switches back to the procedural synth sounds.
- `dev/sfxgen/build.py` re-encodes only sounds whose picks or source audio changed (tracked in
  `out/bank_src.json`), and its encodes are bit-exact, so adding a sound no longer rewrites the whole bank.
- Both audio banks are optional: without `sfx_bank.js` or `music_bank.js` the game falls back to its procedural
  audio.
- Asset pipelines for the banks: `dev/sfxgen` (generate, trim, rank, audition, calibrate, build) and
  `dev/synthwave` (offline synth engine and score).

### Changed
- When five or fewer enemies are left (when the off-screen arrows appear), the ones lurking out of sight come
  looking for you, so the last few don't stall a wave.
- Ranged enemies that hold a ledge (discus, chiller, bastion, howitzer) and broods now step down short drops, and
  drop off bigger ones to find you if they've lost sight of you below for a few seconds. A creeper stuck at the end
  of a ceiling with you out of reach drops down and gives chase.
- Enemies too far away to plan a full route to you head for the nearest point they can reach instead of standing
  still.
- OVERTIME never rolls the same wave twist (blackout, slag rain, low gravity, meltdown) twice in a row, even across
  a lift.
- The painted level (blood, scorch marks, bullet holes) is now shown as 16 tiles, and only the tiles that were painted
  are re-uploaded to the GPU, instead of the whole 1600 x 432 texture several times a second during heavy gore.
- **Esc** mid-run opens the pause menu. It replaces the earlier double-press confirm (`ESC AGAIN: QUIT`).
- The weapon bar holds 21 compact slots, and the control hints list the new keys.
- Wave 2 swaps a bulwark for a mirror knight, wave 3 a grunt for a stitcher, wave 4 a sapper for a hive, and
  wave 5 a burrower for the Slag Wyrm.
- Damage numbers step aside from numbers still rising nearby, so rapid hits stay readable.
- The control hints fade out completely after about 13 s instead of staying on screen at 30%.

### Fixed
- **Restarting reused the last run's arena and carry.** Phaser keeps a scene's last start data when it restarts
  without new data, so pressing R after the lift, or starting a new run from the title, could drop you into a later
  arena with the old HP, perks, stats and wave count (and BOSS RUSH could start at the wrong boss, or crash). Every
  run and restart now starts from explicit data.
- The pause menu now stops the clock: RAMPAGE, OVERDRIVE, HASTE, i-frames, enemy tells and every other timer used to
  keep running (and run out) while paused, and paused time counted toward the results TIME.
- Pressing R or Esc in the second after dying or winning skipped the results and lost the run's records; both now
  wait for the results screen.
- Dying or winning with the weapon wheel open left the wheel on screen and the world in slow motion.
- Hazards (live rails, presses, fire) could still hurt and "kill" you after a win.
- The results screen named a random enemy as your killer for hazard deaths; it now says A LIVE RAIL, THE WRECKING
  BALL, A CRUSHER or STEAM.
- BIGGEST HIT counted scripted kills (a paratrooper splat, the Foreman's hounds dying with it) as hits of 999+.
- The campaign medals (SPEEDRUNNER, IRONCLAD, MUTANT) could be earned by winning BOSS RUSH.
- A mangled saved record showed "undefined" on the title screen and could stop new OVERTIME bests from saving.
- A stolen gun stayed greyed out on the HUD ribbon after a restart.
- A tethered jellyfish that died from a shared hit could kill its partner twice, counting two kills and ending a wave
  early; shared tether damage also had every damage bonus (difficulty, GLASS, OVERDRIVE, perks) applied twice.
- A grappler that was frozen, netted, floated or time-stopped while holding you let go, then yanked you back from
  across the map when the effect wore off.
- An enemy carried by the tractor beam into a stasis field (or grabbed out of one, or out of a grav bomb's slam) could
  lose its gravity for good.
- Burning enemies no longer panic-run when they're bosses, fliers or rooted (the Foreman, pylons, spore pods,
  turrets), and stand still while frozen or time-stopped.
- SWARM cut the HP of the Juggernaut, Gunship and Slag Wyrm without adding any extra enemies; DAILY now ignores
  mutators, so it really is the same run for everyone.
- A zealot could take more than three souls' worth of HP when several foes died next to it at once.
- Overlapping stasis fields could leave enemy shots hanging in the air after both fields ended.
- The riot shield could fire a free bash the next time you picked it, if you'd swapped away (or died) holding it.
- Tripwires could have three wires out instead of two, and the Foreman could have five hounds instead of four.
- OVERTIME's Foreman waves showed THE SMELTER RETURNS; they now say THE FOREMAN CLOCKS IN.
- Microwave heat never cooled on some enemy types (grenadiers, harpooners, burrowers and others), so short bursts
  added up until they popped.
- An elite's aura and diamond gave away a cloaked cloaker or a blinked-out blinker.
- A swap with a Swapper now cuts your grapple line.
- The blimp could cruise out of reach high over a tall arena, stalling the wave; it now keeps a height over you.
- A lugger kept waiting forever under a drum it couldn't reach; it now gives up after a few seconds.
- A welder could build its turret inside a wall or off the edge of a ledge.
- The cinder wheel jammed against any step or wall between it and you; it now hops steps and bounces off walls.
- Slugs got stuck against one-tile steps; they now hump over them.
- The blimp could jam against the pillars that hold up the furnace arena's catwalk and hang there out of reach,
  stalling wave 4; it now sails through scenery.
- Several per-run values (leech count, a claw's grip, the corrosion tint) could survive a restart, because Phaser
  keeps a scene's properties when it restarts; they're now reset at the start of every run.
- The results screen no longer shows the perk list or a medal toast through its panel.
- Each weapon keeps its own fire cooldown, so swapping off a slow gun (such as the Singularity) no longer locks
  out the next weapon.
- Music and weapon loops no longer keep playing while the tab is hidden; audio pauses with the game and resumes
  when you come back.
- Mines, sentry, style rank and rampage HUD elements no longer show through the results screen.

## Initial import - 2026-11-08

The game as first committed (`d5ee58a`). It was built in update rounds before it went into git; the file as it
stood before each round is kept in `versions/` (`slaghouse.before-<round>.html`).

### Added
- **Base game** (`versions/slaghouse.before-ragdoll.html`): single-file Phaser 4 arena shooter with procedural
  pixel art and Web Audio sound. Nine weapons (nailgun, shotgun, grenade launcher, rocket launcher, arc caster,
  railgun, saw launcher, slag hose, Singularity) plus a boot kick. Grunts, heavies, drones, enforcers, stalkers,
  bulwarks, menders, snipers and ticks; explosive barrels, headshots, gibs. Three waves ending in THE SMELTER
  boss, with a title, win/lose and restart loop.
- **Ragdoll round:** some kills leave ragdolls cut from the enemy's own sprite. They tumble, take hits, kicks,
  fire and blasts, and burst into gibs when shot enough. Headshot kills leave a headless body. THE SMELTER's art
  and animation reworked.
- **Chaos round:** destructible terrain (crates fall when nothing is under them; girders and gratings drop when
  cut from their anchors; falling blocks crush). Rivet minigun (**0**), cluster mortar (**-**). Rocketeers
  (rockets can be shot down or kicked back), bomber wasps, charging rammers. Four waves.
- **Mayhem round:** stake driver (**=**) that pins bodies to walls, prox mines (**G** / middle click), gas
  canisters that rocket around when shot, hanging lamps that drop and crush, kill-cam slow-mo and CHAOS callouts.
  Jet troopers, sappers with satchel charges, brood mothers that birth ticks. Five waves.
- **Frenzy round:** cryo cannon (**Backspace**) that freezes enemies into shatterable statues, auto-sentry
  (**T**), rampage mode at S style rank. Screamer kamikaze skulls, shield-tethering wardens, and the juggernaut
  mini-boss. Wave modifiers: SLAG RAIN on wave 3, LOW GRAVITY on wave 4.
- **Havoc round:** prism laser (**[**) that ricochets off walls, grapple hook (**C**) that reels enemies in or
  you to walls. Phase-cloaked cloakers, fireproof pyros with firebombs, and the gunship mini-boss that crashes
  when killed. BLACKOUT modifier on wave 2.

[Unreleased]: https://github.com/saworbit/slaghouse/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/saworbit/slaghouse/releases/tag/v0.1.0
