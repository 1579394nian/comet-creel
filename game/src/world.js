// Comet Creel world: one night of fishing — cast, tempt, strike, fight,
// sell, upgrade, and fill the creel before dawn.

import { DOCK, ROD_TIP, HORIZON, SPECIES, GEAR, WEATHER, ZONES, zoneAt, NIGHT_SECONDS, QUOTA } from './config.js';
import { makeRng } from './random.js';
import { sfx } from './audio.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class World {
  constructor() {
    this.screen = 'title';      // title | playing | paused | shop | journal | caught | dawn
    this.rng = makeRng(7);
    this.frozen = false;
    this.resetNight(7);
  }

  resetNight(seed) {
    this.rng = makeRng(seed);
    this.coins = 25;
    this.earned = 0;
    this.quota = QUOTA;
    this.timeLeft = NIGHT_SECONDS;
    this.elapsed = 0;
    this.weather = WEATHER[0];
    this.weatherTimer = 50;
    this.gear = { rod: 0, line: 0, lure: 0 };
    this.journal = {};          // speciesId -> {count, bestKg, totalValue}
    this.catches = 0;
    this.bestCatch = null;
    this.message = 'Hold SPACE or mouse to charge your cast.';
    this.messageT = 6;
    this.phase = 'aim';         // aim | charging | flying | waiting | bite | fight
    this.angle = -0.72;         // radians, up-right
    this.power = 0;
    this.powerDir = 1;
    this.lure = null;           // {x,y,vx,vy,depth,zone}
    this.fish = [];             // shadows in the water
    this.hooked = null;         // fight state
    this.lastCatch = null;
    this.ripples = [];
    this.splashes = [];
    this.spawnTimer = 0;
    this.seedFish();
  }

  newNight(seed) {
    this.resetNight(seed);
    this.screen = 'playing';
  }

  gearStat(track, key) {
    const g = GEAR.find((t) => t.id === track);
    return g.levels[this.gear[track]][key];
  }

  say(text, seconds = 4) { this.message = text; this.messageT = seconds; }

  seedFish() {
    this.fish = [];
    for (let i = 0; i < 9; i++) this.spawnFish(true);
  }

  spawnFish(anywhere = false) {
    const zone = this.rng.pick(ZONES);
    const pool = SPECIES.filter((s) => s.zone === zone.id);
    // Rarity weights, softened by lure charm and weather when a lure is out.
    const charm = this.gearStat('lure', 'charm') * this.weather.rare;
    const weights = pool.map((s) => [100, 42, 15, 3.2][s.rarity] * (s.rarity >= 2 ? charm : 1));
    let roll = this.rng.next() * weights.reduce((a, b) => a + b, 0);
    let species = pool[0];
    for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { species = pool[i]; break; } }
    const x = anywhere ? this.rng.range(zone.x0 + 30, zone.x1 - 30)
      : (this.rng.chance(0.5) ? zone.x0 + 24 : zone.x1 - 24);
    this.fish.push({
      species, zone: zone.id,
      x, y: this.rng.range(HORIZON + 70, 640),
      dir: this.rng.chance(0.5) ? 1 : -1,
      speed: this.rng.range(14, 34) * (1 + species.strength * 0.4),
      phase: this.rng.range(0, Math.PI * 2),
      interest: 0, state: 'cruise', // cruise | approach | nibble
    });
  }

  // ---- casting ----------------------------------------------------------
  startCharge() {
    if (this.phase !== 'aim') return;
    this.phase = 'charging';
    this.power = 0; this.powerDir = 1;
  }

  releaseCast() {
    if (this.phase !== 'charging') return;
    const speed = (330 + this.power * 6.4) * this.gearStat('rod', 'power');
    this.lure = {
      x: ROD_TIP.x, y: ROD_TIP.y,
      vx: Math.cos(this.angle) * speed,
      vy: Math.sin(this.angle) * speed,
      depth: 0, zone: null, jig: 0,
    };
    this.phase = 'flying';
    sfx.cast();
  }

  landLure() {
    const zone = zoneAt(this.lure.x);
    this.lure.zone = zone.id;
    this.lure.depth = clamp((this.lure.y - HORIZON) / 300, 0.15, 1);
    this.phase = 'waiting';
    this.waitTime = 0;
    this.ripples.push({ x: this.lure.x, y: HORIZON + 26 + this.lure.depth * 40, r: 6, a: 0.8 });
    for (let i = 0; i < 14; i++) {
      this.splashes.push({
        x: this.lure.x + this.rng.range(-8, 8), y: HORIZON + 20,
        vx: this.rng.range(-50, 50), vy: this.rng.range(-150, -50), t: 0,
      });
    }
    sfx.splash();
    this.say(`${zone.name}. Reel slowly (hold R) or jig (tap J) to tempt them.`, 5);
  }

  retrieveLure(reason) {
    this.lure = null;
    this.phase = 'aim';
    for (const f of this.fish) { f.state = 'cruise'; f.interest = 0; }
    if (reason) this.say(reason);
  }

  // ---- bite & fight -----------------------------------------------------
  startBite(fish) {
    this.phase = 'bite';
    this.biteFish = fish;
    this.biteTimer = 0.85;
    fish.state = 'nibble';
    this.ripples.push({ x: this.lure.x, y: HORIZON + 30, r: 4, a: 1 });
    sfx.bite();
    this.say('BITE! Strike now — SPACE or click!', 1.2);
  }

  strike() {
    if (this.phase !== 'bite') return;
    const fish = this.biteFish;
    const kg = this.rng.range(fish.species.kg[0], fish.species.kg[1]);
    this.hooked = {
      fish, species: fish.species, kg,
      dist: clamp(this.lure.x - DOCK.x, 180, 980),
      tension: 0.35, slack: 0, runTimer: this.rng.range(1.2, 2.4), running: 0,
      x: this.lure.x, y: fish.y, splashT: 0,
    };
    this.fish = this.fish.filter((f) => f !== fish);
    this.phase = 'fight';
    sfx.splash();
    this.say('Hooked! Hold R / mouse to reel — ease off when it runs!', 4);
  }

  landFish() {
    const h = this.hooked;
    const sizeBonus = 1 + (h.kg - h.species.kg[0]) / Math.max(0.01, h.species.kg[1] - h.species.kg[0]) * 0.9;
    const value = Math.round(h.species.value * sizeBonus);
    this.coins += value;
    this.earned += value;
    this.catches++;
    const j = this.journal[h.species.id] || { count: 0, bestKg: 0, totalValue: 0 };
    j.count++; j.bestKg = Math.max(j.bestKg, h.kg); j.totalValue += value;
    this.journal[h.species.id] = j;
    this.lastCatch = { species: h.species, kg: h.kg, value, isNew: j.count === 1 };
    if (!this.bestCatch || value > this.bestCatch.value) this.bestCatch = this.lastCatch;
    this.hooked = null;
    this.lure = null;
    this.phase = 'aim';
    this.screen = 'caught';
    sfx.catchJingle(h.species.rarity);
    sfx.coin();
  }

  loseFish(how) {
    this.hooked = null;
    this.lure = null;
    this.phase = 'aim';
    if (how === 'snap') { sfx.snap(); this.say('The line snapped! A stronger line would hold that one.'); }
    else { sfx.escape(); this.say('It shook the hook and slipped into the dark.'); }
  }

  // ---- shop -------------------------------------------------------------
  buy(trackId) {
    const track = GEAR.find((t) => t.id === trackId);
    const level = this.gear[trackId];
    if (level >= track.levels.length - 1) { sfx.denied(); return; }
    const cost = track.levels[level + 1].cost;
    if (this.coins < cost) { sfx.denied(); this.say('Not enough coins yet — catch and sell more fish.'); return; }
    this.coins -= cost;
    this.gear[trackId]++;
    sfx.buy();
    this.say(`${track.levels[level + 1].name} equipped!`);
  }

  // ---- update -----------------------------------------------------------
  update(dt, input) {
    if (this.frozen || this.screen !== 'playing') return;
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.messageT > 0) this.messageT -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = 'dawn';
      sfx.dawn();
      return;
    }
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = this.rng.range(40, 65);
      const next = this.rng.pick(WEATHER);
      if (next.id !== this.weather.id) {
        this.weather = next;
        this.say(next.id === 'rain' ? 'Soft rain stipples the water — fish rise!' :
          next.id === 'breeze' ? 'A breeze ruffles the comet reflections.' : 'The night goes calm and glassy.');
      }
    }

    // Aim follows the mouse; arrow keys nudge.
    if (this.phase === 'aim' || this.phase === 'charging') {
      const dx = input.mouse.x - ROD_TIP.x;
      const dy = input.mouse.y - ROD_TIP.y;
      if (dx > 30) this.angle = clamp(Math.atan2(dy, dx), -1.25, -0.12);
      if (input.held('arrowup', 'w')) this.angle = clamp(this.angle - dt * 0.7, -1.25, -0.12);
      if (input.held('arrowdown', 's')) this.angle = clamp(this.angle + dt * 0.7, -1.25, -0.12);
    }
    if (this.phase === 'charging') {
      this.power += this.powerDir * dt * 95;
      if (this.power >= 100) { this.power = 100; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    }

    // Fish shadows cruise their zones.
    this.spawnTimer -= dt;
    if (this.fish.length < 9 && this.spawnTimer <= 0) { this.spawnFish(); this.spawnTimer = 2.5; }
    for (const f of this.fish) {
      f.phase += dt * 3;
      if (f.state === 'cruise') {
        f.x += f.dir * f.speed * dt;
        const zone = ZONES.find((z) => z.id === f.zone);
        if (f.x < zone.x0 + 26) f.dir = 1;
        if (f.x > zone.x1 - 26) f.dir = -1;
        f.y += Math.sin(f.phase) * 6 * dt;
      }
    }

    if (this.phase === 'flying' && this.lure) {
      const l = this.lure;
      l.vy += 620 * dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      if (l.y >= HORIZON + 34 && l.vy > 0) {
        l.x = clamp(l.x, 400, 1245);
        l.y = HORIZON + 34 + clamp((l.x - 400) / 845, 0, 1) * 120;
        this.landLure();
      }
    } else if (this.phase === 'waiting' && this.lure) {
      this.updateWaiting(dt, input);
    } else if (this.phase === 'bite') {
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) {
        this.biteFish.state = 'cruise';
        this.biteFish.interest = 0.25;
        this.phase = 'waiting';
        this.say('Too slow — it spat the lure. Tempt it again.');
      }
    } else if (this.phase === 'fight' && this.hooked) {
      this.updateFight(dt, input);
    }

    for (const r of this.ripples) { r.r += dt * 46; r.a -= dt * 0.55; }
    this.ripples = this.ripples.filter((r) => r.a > 0);
    for (const s of this.splashes) { s.t += dt; s.vy += 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
    this.splashes = this.splashes.filter((s) => s.t < 0.65);
  }

  updateWaiting(dt, input) {
    const l = this.lure;
    this.waitTime += dt;
    const reeling = input.held('r') || input.mouse.down;
    if (reeling) {
      l.x -= 52 * dt;
      l.jig = Math.max(l.jig, 0.35);
      if (this.rng.chance(dt * 7)) sfx.reel();
      if (l.x < 392) { this.retrieveLure('Reeled all the way in. Cast again — farther for bigger fish.'); return; }
      const zone = zoneAt(l.x);
      if (zone.id !== l.zone) { l.zone = zone.id; this.say(`Lure drifting into the ${zone.name}.`, 2.5); }
    }
    l.jig = Math.max(0, l.jig - dt * 1.6);
    l.y = HORIZON + 34 + clamp((l.x - 400) / 845, 0, 1) * 120 + Math.sin(this.elapsed * 2.2) * 3 - l.jig * 16;

    // Nearby fish gain interest; the keenest one eventually bites.
    const charm = this.gearStat('lure', 'charm') * this.weather.bite;
    let keenest = null;
    for (const f of this.fish) {
      const d = Math.hypot(f.x - l.x, (f.y - l.y) * 1.6);
      const inZone = f.zone === l.zone;
      if (d < 300) {
        const gain = (inZone ? 0.16 : 0.05) * charm * (0.55 + l.jig) * (1 - d / 340);
        f.interest = clamp(f.interest + gain * dt * 2.4, 0, 1);
        if (f.interest > 0.35) {
          f.state = 'approach';
          const sp = 46 + f.interest * 60;
          f.x += clamp(l.x - f.x, -1, 1) * sp * dt;
          f.y += clamp(l.y + 46 - f.y, -1, 1) * sp * 0.5 * dt;
          f.dir = l.x >= f.x ? 1 : -1;
        }
      } else {
        f.interest = Math.max(0, f.interest - dt * 0.05);
        if (f.state === 'approach') f.state = 'cruise';
      }
      if (!keenest || f.interest > keenest.interest) keenest = f;
    }
    if (keenest && keenest.interest >= 1 && Math.hypot(keenest.x - l.x, keenest.y - l.y) < 130) {
      this.startBite(keenest);
    }
  }

  jig() {
    if (this.phase === 'waiting' && this.lure) {
      this.lure.jig = 1;
      sfx.plip();
      this.ripples.push({ x: this.lure.x, y: HORIZON + 30, r: 4, a: 0.7 });
    }
  }

  updateFight(dt, input) {
    const h = this.hooked;
    const reeling = input.held('r', 'space') || input.mouse.down;
    const lineStrength = this.gearStat('line', 'strength');
    const rodPower = this.gearStat('rod', 'power');

    h.runTimer -= dt;
    if (h.running > 0) h.running -= dt;
    else if (h.runTimer <= 0) {
      h.running = this.rng.range(0.7, 1.5);
      h.runTimer = this.rng.range(1.4, 3.0) / (0.6 + h.species.strength);
      if (h.species.strength > 0.7) this.say('It runs! Ease off the reel!', 1.4);
    }

    const pull = h.species.strength * (h.running > 0 ? 0.62 : 0.2);
    if (reeling) {
      h.tension += (0.34 + pull) * dt / lineStrength;
      h.dist -= 118 * rodPower * dt * (h.running > 0 ? 0.25 : 1);
      if (this.rng.chance(dt * 9)) sfx.reel();
    } else {
      h.tension -= 0.42 * dt;
      h.dist += (h.running > 0 ? 86 : 16) * h.species.strength * dt;
    }
    h.tension = clamp(h.tension, 0, 1.05);
    h.dist = clamp(h.dist, 0, 1050);

    if (h.tension < 0.12 && !reeling) h.slack += dt; else h.slack = Math.max(0, h.slack - dt * 2);
    h.x = DOCK.x + h.dist;
    h.y = HORIZON + 60 + clamp(h.dist / 980, 0, 1) * 130 + Math.sin(this.elapsed * 5) * 10;
    h.splashT -= dt;
    if (h.splashT <= 0) {
      h.splashT = 0.28;
      this.ripples.push({ x: h.x, y: HORIZON + 34 + clamp(h.dist / 980, 0, 1) * 90, r: 5, a: 0.75 });
      if (h.running > 0) sfx.splash();
    }

    if (h.tension >= 1) { this.loseFish('snap'); return; }
    if (h.slack > 2.2) { this.loseFish('escape'); return; }
    if (h.dist <= 46) this.landFish();
  }

  quotaMet() { return this.earned >= this.quota; }
  speciesFound() { return Object.keys(this.journal).length; }
}
