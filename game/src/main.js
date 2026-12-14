// Boot and the one game loop: read input, advance the world, draw it.

import { VIEW } from './config.js';
import { World } from './world.js';
import { Input } from './input.js';
import { render, shopBoxes } from './render.js';
import { applyShot } from './shots.js';
import { setMuted, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = new World();
const input = new Input(canvas, VIEW);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(world, shot, Number(params.get('seed') || 7));

function freshSeed() {
  return Math.floor(Math.random() * 900000) + 1000;
}

function pressAction() {
  // The one big button: start / charge / strike / continue.
  if (world.screen === 'title') { sfx.click(); world.newNight(freshSeed()); }
  else if (world.screen === 'caught') { sfx.click(); world.screen = 'playing'; }
  else if (world.screen === 'dawn') { sfx.click(); world.newNight(freshSeed()); }
  else if (world.screen === 'playing') {
    if (world.phase === 'aim') world.startCharge();
    else if (world.phase === 'bite') world.strike();
  }
}

function handleAction(key) {
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (world.screen === 'title') {
    if (key === 'enter' || key === 'space') pressAction();
    return;
  }
  if (world.screen === 'caught' || world.screen === 'dawn') {
    if (key === 'enter' || key === 'space') pressAction();
    return;
  }
  if (world.screen === 'shop') {
    if (key === 'b' || key === 'escape') world.screen = 'playing';
    if (key === '1') world.buy('rod');
    if (key === '2') world.buy('line');
    if (key === '3') world.buy('lure');
    if (key === 'l') world.screen = 'journal';
    return;
  }
  if (world.screen === 'journal') {
    if (key === 'l' || key === 'escape') world.screen = 'playing';
    if (key === 'b') world.screen = 'shop';
    return;
  }
  if (world.screen === 'paused') {
    if (key === 'p' || key === 'escape' || key === 'enter') world.screen = 'playing';
    if (key === 'r') world.newNight(freshSeed());
    return;
  }
  // playing
  if (key === 'space') pressAction();
  else if (key === 'j') world.jig();
  else if (key === 'p' || key === 'escape') world.screen = 'paused';
  else if (key === 'b' && world.phase === 'aim') world.screen = 'shop';
  else if (key === 'l' && world.phase === 'aim') world.screen = 'journal';
  else if (key === 'x' && (world.phase === 'waiting')) world.retrieveLure('Lure retrieved. Cast again.');
}

function handleClick({ x, y }) {
  if (world.screen === 'shop') {
    for (const box of shopBoxes) {
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        world.buy(box.track);
        return;
      }
    }
    return;
  }
  pressAction();
}

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  for (const key of input.takeActions()) handleAction(key);
  for (const click of input.takeClicks()) handleClick(click);
  // Releasing the charge button casts.
  const chargeHeld = input.held('space') || input.mouse.down;
  if (world.screen === 'playing' && world.phase === 'charging' && !chargeHeld) {
    world.releaseCast();
  }
  world.update(dt, input);
  render(ctx, world, nowMs / 1000);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
