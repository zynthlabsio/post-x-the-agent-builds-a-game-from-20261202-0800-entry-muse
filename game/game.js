// METEOR DODGE — one-prompt tiny browser game.
// The one prompt that built it:
//   "Build me a tiny browser game: a little rocket dodges falling meteors,
//    3 lives, +10 points for every meteor dodged, win at 500 points.
//    Arrow keys to steer, one screen, no installs."
//
// This module is the whole game logic: no DOM, no network, no clock reads.
// The browser page (game.html) and the headless video renderer both step
// the same functions, so the footage in the video is the real game.
// Deterministic: every run with the same seed and inputs plays identically.

export const WORLD = {
  width: 960,
  height: 540,
  rocketY: 470,
  rocketHalfWidth: 26,
  rocketHalfHeight: 20,
  rocketSpeed: 430,
  winScore: 500,
  pointsPerDodge: 10,
  startLives: 3,
};

// Small seeded RNG (mulberry32) so replays are byte-identical.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGame(seed = 20261202) {
  const rng = makeRng(seed);
  return {
    seed,
    time: 0,
    score: 0,
    lives: WORLD.startLives,
    dodged: 0,
    hits: 0,
    rocketX: WORLD.width / 2,
    meteors: [],
    spawnIn: 0.4,
    invulnerableUntil: -1,
    status: 'playing', // 'playing' | 'won' | 'lost'
    statusAt: -1,
    rng,
  };
}

function spawnMeteor(game) {
  const r = game.rng;
  const radius = 14 + r() * 16;
  game.meteors.push({
    x: radius + r() * (WORLD.width - radius * 2),
    y: -radius - 4,
    radius,
    speed: 130 + r() * 90 + game.dodged * 1.2,
    wobble: (r() - 0.5) * 40,
    phase: r() * Math.PI * 2,
  });
}

// input: { left: boolean, right: boolean }. dt in seconds.
export function stepGame(game, input, dt) {
  if (game.status !== 'playing') return game;
  game.time += dt;

  // Steer the rocket; clamp inside the screen.
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  game.rocketX += dir * WORLD.rocketSpeed * dt;
  game.rocketX = Math.max(
    WORLD.rocketHalfWidth,
    Math.min(WORLD.width - WORLD.rocketHalfWidth, game.rocketX),
  );

  // Spawn meteors faster as the dodge count climbs.
  game.spawnIn -= dt;
  if (game.spawnIn <= 0) {
    spawnMeteor(game);
    const gap = Math.max(0.42, 0.95 - game.dodged * 0.008);
    game.spawnIn = gap * (0.75 + game.rng() * 0.5);
  }

  const invulnerable = game.time < game.invulnerableUntil;
  const rx = game.rocketX;
  const ry = WORLD.rocketY;

  for (let i = game.meteors.length - 1; i >= 0; i--) {
    const m = game.meteors[i];
    m.y += m.speed * dt;
    m.x += Math.sin(game.time * 1.7 + m.phase) * m.wobble * dt;

    // Dodged: it fell past the bottom edge.
    if (m.y - m.radius > WORLD.height) {
      game.meteors.splice(i, 1);
      game.dodged += 1;
      game.score += WORLD.pointsPerDodge;
      if (game.score >= WORLD.winScore) {
        game.status = 'won';
        game.statusAt = game.time;
      }
      continue;
    }

    // Hit: circle (meteor) vs box (rocket), generous but honest.
    if (!invulnerable) {
      const dx = Math.abs(m.x - rx);
      const dy = Math.abs(m.y - ry);
      if (
        dx < WORLD.rocketHalfWidth + m.radius * 0.8 &&
        dy < WORLD.rocketHalfHeight + m.radius * 0.8
      ) {
        game.meteors.splice(i, 1);
        game.lives -= 1;
        game.hits += 1;
        game.invulnerableUntil = game.time + 1.5;
        if (game.lives <= 0) {
          game.status = 'lost';
          game.statusAt = game.time;
        }
      }
    }
  }
  return game;
}

// A simple honest autopilot used by the video renderer and the playtest:
// score every candidate rocket position by how much danger sits above it
// and steer toward the safest one. It only reads the game state — no
// lookahead beyond the meteors already on screen.
export function autopilotInput(game) {
  const rocketHalf = WORLD.rocketHalfWidth;
  let bestX = game.rocketX;
  let bestRisk = Infinity;
  for (let x = rocketHalf; x <= WORLD.width - rocketHalf; x += 16) {
    let risk = 0;
    for (const m of game.meteors) {
      if (m.y < WORLD.rocketY + 40 && m.y > -40) {
        // How soon this meteor reaches the rocket's height, and how close
        // its path passes to this candidate position.
        const timeToRow = Math.max(0.05, (WORLD.rocketY - m.y) / Math.max(1, m.speed));
        const clearance = Math.abs(m.x - x) - (m.radius + rocketHalf);
        const closeness = Math.max(0, 140 - clearance);
        risk += closeness / (0.4 + timeToRow);
      }
    }
    // Prefer not to hug the walls unless it is safer there.
    risk += Math.min(x - rocketHalf, WORLD.width - rocketHalf - x) * -0.001;
    if (risk < bestRisk) {
      bestRisk = risk;
      bestX = x;
    }
  }
  const dx = bestX - game.rocketX;
  if (dx > 8) return { left: false, right: true };
  if (dx < -8) return { left: true, right: false };
  return { left: false, right: false };
}
