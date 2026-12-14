// Deterministic screenshot scenes behind ?shot=…&seed=N. Each scene puts
// the real game into a real state — a fish on the line, a bite, a counted
// catch, and the log that shows what the night was worth.

import { SPECIES, HORIZON } from './config.js';

function species(id) { return SPECIES.find((s) => s.id === id); }

function stockNight(world) {
  world.coins = 214;
  world.earned = 286;
  world.catches = 11;
  world.timeLeft = 148;
  world.gear = { rod: 1, line: 1, lure: 2 };
  world.journal = {
    minnow: { count: 3, bestKg: 0.24, totalValue: 15 },
    perch: { count: 2, bestKg: 0.71, totalValue: 21 },
    pike: { count: 2, bestKg: 1.9, totalValue: 44 },
    bream: { count: 1, bestKg: 1.1, totalValue: 16 },
    trout: { count: 2, bestKg: 1.6, totalValue: 52 },
    koi: { count: 1, bestKg: 2.3, totalValue: 96 },
  };
  world.bestCatch = { species: species('koi'), kg: 2.3, value: 96, isNew: false };
}

export function applyShot(world, name, seed) {
  world.resetNight(seed);
  world.screen = 'playing';
  stockNight(world);

  if (name === 'fight') {
    // A Starfall Trout on the line in the Comet Channel, tension high.
    world.phase = 'fight';
    world.weather = { id: 'rain', name: 'Soft Rain', bite: 1.5, rare: 1.45 };
    world.hooked = {
      species: species('trout'), kg: 1.74, dist: 690, tension: 0.72,
      slack: 0, runTimer: 2, running: 0.9, x: 928, y: HORIZON + 150, splashT: 0,
    };
    world.lure = { x: 928, y: HORIZON + 136, zone: 'deep', jig: 0 };
    world.ripples.push(
      { x: 928, y: HORIZON + 120, r: 34, a: 0.7 },
      { x: 928, y: HORIZON + 120, r: 58, a: 0.45 },
      { x: 1050, y: HORIZON + 90, r: 22, a: 0.5 },
    );
    world.say('It runs! Ease off the reel!', 9);
  } else if (name === 'bite') {
    // Lure in the Reed Beds, shadows closing in, bite prompt up.
    world.phase = 'bite';
    world.biteTimer = 0.8;
    world.lure = { x: 782, y: HORIZON + 96, zone: 'reeds', jig: 0.6 };
    const koi = world.fish.find((f) => f.species.id === 'koi') || world.fish[0];
    koi.species = species('koi'); koi.x = 716; koi.y = HORIZON + 168; koi.dir = 1;
    koi.state = 'approach'; koi.interest = 1;
    world.biteFish = koi;
    world.ripples.push({ x: 782, y: HORIZON + 84, r: 26, a: 0.8 }, { x: 782, y: HORIZON + 84, r: 48, a: 0.5 });
    world.say('BITE! Strike now — SPACE or click!', 9);
  } else if (name === 'caught') {
    world.phase = 'aim';
    world.lastCatch = { species: species('koi'), kg: 2.3, value: 96, isNew: true };
    world.screen = 'caught';
  } else if (name === 'log') {
    world.phase = 'aim';
    world.screen = 'journal';
  } else if (name === 'shop') {
    world.phase = 'aim';
    world.screen = 'shop';
  } else if (name === 'title') {
    world.screen = 'title';
  }
  world.frozen = true;
  window.__shotReady = true;
}
