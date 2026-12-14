// Comet Creel tuning: view size, water zones, species, gear, weather.

export const VIEW = { w: 1280, h: 720 };
export const HORIZON = 318;          // waterline y
export const DOCK = { x: 238, y: 402 };   // fisher stands here
export const ROD_TIP = { x: 318, y: 300 };

export const ZONES = [
  { id: 'shallows', name: 'Lantern Shallows', x0: 380, x1: 610, color: '#2e7f86' },
  { id: 'reeds', name: 'Reed Beds', x0: 610, x1: 900, color: '#2f8f6a' },
  { id: 'deep', name: 'Comet Channel', x0: 900, x1: 1260, color: '#274b9f' },
];
export function zoneAt(x) {
  for (const z of ZONES) if (x >= z.x0 && x < z.x1) return z;
  return x < ZONES[0].x0 ? ZONES[0] : ZONES[2];
}

// 14 original species. zone: where they mostly live; rarity 0 common..3 legend.
export const SPECIES = [
  { id: 'minnow', name: 'Candle Minnow', zone: 'shallows', rarity: 0, kg: [0.05, 0.3], value: 4, strength: 0.25, body: '#e8d38a', fin: '#c9a84c', pattern: 'plain', len: 46 },
  { id: 'perch', name: 'Ember Perch', zone: 'shallows', rarity: 0, kg: [0.2, 0.9], value: 9, strength: 0.4, body: '#e08a4e', fin: '#b85c2e', pattern: 'stripes', len: 66 },
  { id: 'darter', name: 'Glass Darter', zone: 'shallows', rarity: 1, kg: [0.1, 0.5], value: 16, strength: 0.45, body: '#a8e6e0', fin: '#5fb8b0', pattern: 'spots', len: 58 },
  { id: 'frogfish', name: 'Pond Lanternfish', zone: 'shallows', rarity: 2, kg: [0.4, 1.4], value: 42, strength: 0.55, body: '#f2c14e', fin: '#d98e2b', pattern: 'glow', len: 74 },
  { id: 'pike', name: 'Reed Pike', zone: 'reeds', rarity: 0, kg: [0.6, 2.4], value: 18, strength: 0.65, body: '#7fae5a', fin: '#55793a', pattern: 'stripes', len: 96 },
  { id: 'bream', name: 'Velvet Bream', zone: 'reeds', rarity: 0, kg: [0.4, 1.6], value: 14, strength: 0.5, body: '#9a7fc4', fin: '#6e559c', pattern: 'plain', len: 78 },
  { id: 'catfish', name: 'Whisker Sage', zone: 'reeds', rarity: 1, kg: [1.2, 4.5], value: 34, strength: 0.8, body: '#5a6b8a', fin: '#3e4c66', pattern: 'whiskers', len: 108 },
  { id: 'koi', name: 'Moonspot Koi', zone: 'reeds', rarity: 2, kg: [0.8, 3.0], value: 68, strength: 0.7, body: '#f4ede0', fin: '#e2574c', pattern: 'spots', len: 92 },
  { id: 'eel', name: 'Storm Eel', zone: 'reeds', rarity: 3, kg: [1.0, 3.6], value: 150, strength: 1.0, body: '#3ec6c6', fin: '#1f8a94', pattern: 'glow', len: 124 },
  { id: 'trout', name: 'Starfall Trout', zone: 'deep', rarity: 0, kg: [0.5, 2.0], value: 22, strength: 0.6, body: '#7fb2e0', fin: '#4a7fb8', pattern: 'spots', len: 84 },
  { id: 'bass', name: 'Midnight Bass', zone: 'deep', rarity: 1, kg: [1.0, 4.0], value: 40, strength: 0.85, body: '#4a5f9e', fin: '#2e3d6e', pattern: 'stripes', len: 102 },
  { id: 'sturgeon', name: 'Old Comet Sturgeon', zone: 'deep', rarity: 2, kg: [3.0, 9.0], value: 95, strength: 1.1, body: '#8a93a8', fin: '#5c6478', pattern: 'plates', len: 136 },
  { id: 'angler', name: 'Abyss Lantern', zone: 'deep', rarity: 2, kg: [1.5, 5.0], value: 88, strength: 0.95, body: '#4a3a6e', fin: '#2e2450', pattern: 'glow', len: 104 },
  { id: 'cometfish', name: 'Cometfin Leviathan', zone: 'deep', rarity: 3, kg: [5.0, 14.0], value: 320, strength: 1.35, body: '#ffd76a', fin: '#ff9a3c', pattern: 'glow', len: 158 },
];
export const RARITY = [
  { name: 'Common', color: '#b8c4d4' },
  { name: 'Uncommon', color: '#6fe08a' },
  { name: 'Rare', color: '#5ab8ff' },
  { name: 'Legendary', color: '#ffb03c' },
];

// Shop tracks; level 0 is what you start with. Effects are read by world.js.
export const GEAR = [
  { id: 'rod', name: 'Rod', levels: [
    { name: 'Bamboo Rod', cost: 0, power: 1.0 },
    { name: 'Willow Rod', cost: 60, power: 1.18 },
    { name: 'Cometwood Rod', cost: 160, power: 1.38 },
    { name: 'Starfall Rod', cost: 340, power: 1.62 },
  ] },
  { id: 'line', name: 'Line', levels: [
    { name: 'Twine Line', cost: 0, strength: 1.0 },
    { name: 'Silk Line', cost: 50, strength: 1.35 },
    { name: 'Moonthread Line', cost: 140, strength: 1.8 },
    { name: 'Cometwire Line', cost: 300, strength: 2.4 },
  ] },
  { id: 'lure', name: 'Lure', levels: [
    { name: 'Bread Crumb', cost: 0, charm: 1.0 },
    { name: 'Firefly Spoon', cost: 55, charm: 1.4 },
    { name: 'Glow Minnow', cost: 150, charm: 1.9 },
    { name: 'Comet Shard Lure', cost: 320, charm: 2.6 },
  ] },
];

export const WEATHER = [
  { id: 'calm', name: 'Calm', bite: 1.0, rare: 1.0 },
  { id: 'breeze', name: 'Breeze', bite: 1.25, rare: 1.1 },
  { id: 'rain', name: 'Soft Rain', bite: 1.5, rare: 1.45 },
];

export const NIGHT_SECONDS = 300;   // one night of fishing
export const QUOTA = 400;           // coins to earn before dawn
