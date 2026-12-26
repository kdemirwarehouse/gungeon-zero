export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

export const ENEMY_TYPES = {
  BASIC: 'basic',
  FAST: 'fast',
  TANK: 'tank',
  BOSS: 'boss',
};

export const ENEMY_STATS = {
  basic: {
    hp: 30,
    speed: 85,
    damage: 10,
    score: 100,
    color: 0xe84040,
    size: 14,
    texture: 'enemy_basic',
  },
  fast: {
    hp: 15,
    speed: 165,
    damage: 15,
    score: 150,
    color: 0xff8c00,
    size: 11,
    texture: 'enemy_fast',
  },
  tank: {
    hp: 120,
    speed: 45,
    damage: 25,
    score: 300,
    color: 0x8844cc,
    size: 20,
    texture: 'enemy_tank',
  },
  boss: {
    hp: 500,
    speed: 60,
    damage: 40,
    score: 1000,
    color: 0xcc2222,
    size: 28,
    texture: 'enemy_boss',
  },
};

// Each level: array of waves. Each wave: { count, types[], spawnInterval }
export const LEVELS = [
  // Level 1 — basics only
  {
    waves: [
      { count: 6, types: ['basic'], spawnInterval: 1800 },
      { count: 8, types: ['basic'], spawnInterval: 1600 },
      { count: 10, types: ['basic'], spawnInterval: 1400 },
    ],
  },
  // Level 2 — fast enemies join
  {
    waves: [
      { count: 8, types: ['basic', 'fast'], spawnInterval: 1400 },
      { count: 10, types: ['basic', 'fast'], spawnInterval: 1200 },
      { count: 10, types: ['fast'], spawnInterval: 1000 },
      { count: 12, types: ['basic', 'fast'], spawnInterval: 1000 },
    ],
  },
  // Level 3 — tanks appear
  {
    waves: [
      { count: 10, types: ['basic', 'fast'], spawnInterval: 1200 },
      { count: 8, types: ['basic', 'tank'], spawnInterval: 1400 },
      { count: 12, types: ['fast', 'tank'], spawnInterval: 1000 },
      { count: 14, types: ['basic', 'fast', 'tank'], spawnInterval: 900 },
    ],
  },
  // Level 4 — heavy mix, faster
  {
    waves: [
      { count: 12, types: ['basic', 'fast'], spawnInterval: 900 },
      { count: 10, types: ['fast', 'tank'], spawnInterval: 850 },
      { count: 14, types: ['basic', 'fast', 'tank'], spawnInterval: 800 },
      { count: 16, types: ['fast', 'tank'], spawnInterval: 750 },
      { count: 18, types: ['basic', 'fast', 'tank'], spawnInterval: 700 },
    ],
  },
  // Level 5 — boss + swarm
  {
    waves: [
      { count: 1, types: ['boss'], spawnInterval: 0 },
      { count: 12, types: ['basic', 'fast'], spawnInterval: 800 },
    ],
  },
];

export const PLAYER = {
  maxHp: 100,
  speed: 200,
  fireRate: 150,
  bulletDamage: 10,
  dashSpeed: 620,
  dashDuration: 140,
  dashCooldown: 900,
  knockbackDuration: 120,
  invulnerableAfterHit: 250,
};

export const HEALTH_PACK = { dropChance: 0.2, heal: 25, lifetime: 8000 };

export const BOSS_ATTACK = { interval: 2600, bullets: 14, speed: 170, damage: 12 };

export const FONT = "'Press Start 2P'";
