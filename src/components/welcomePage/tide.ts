/**
 * The Welcome tide's water: the one-dimensional shallow water equations on a staggered
 * grid (heights in cells, velocities on the faces between them), after Matthias Müller,
 * "Fast Water Simulation for Games Using Height Fields" (GDC 2008).
 *
 * The basin runs from x = 0 (left) to x = 1 (right). It gets shallower and narrower to the
 * right, so a wave that enters on the left grows as it travels (Green's law), steepens
 * into a breaker, hits the closed right wall and comes back, spreading out and shrinking.
 * None of that is keyframed; it follows from the equations and the shape of the basin.
 *
 * Heights are in units of the left end's still depth, lengths in basin widths.
 */

export const TIDE_DURATION_S = 9;
/** The water and the floats ease back to their resting state over the last seconds. */
const CALM_DURATION_S = 2.5;

const CELLS = 240;
const DX = 1 / CELLS;
const STEP_S = 1 / 300;
/** Wave speed in depth 1, in basin widths per second. */
export const WAVE_SPEED = 0.36;
const GRAVITY = WAVE_SPEED ** 2;
const DRAG = 0.15;
const MIN_DEPTH = 0.04;

/** The one swell let in at the left edge. */
const SWELL = { duration: 1.5, height: 0.2 };

const RIGHT_DEPTH = 0.5;
const RIGHT_BREADTH = 0.16;

/** A front steeper than this (height per basin width) breaks and makes white water. */
const BREAKING_SLOPE = 6.2;
const FOAM_HALF_LIFE_S = 1.15;
/** How long the wall-crash energy lingers after the bore hits the right wall. */
const IMPACT_HALF_LIFE_S = 0.58;

/** Droplets: gravity in height units per second squared. */
const DROP_GRAVITY = 3.5;
const MAX_DROPS = 560;

export type Drop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Relative size, 0.4 to 1. */
  size: number;
};

export type Float = { home: number; x: number; v: number; level: number };

const smoothstep = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

/** Resting places, spread over the width with a gap in the middle. */
export const floatHomes = (count: number): number[] =>
  Array.from({ length: count }, (_, index) => {
    const share = count === 1 ? 0.5 : index / (count - 1);
    return 0.07 + 0.86 * share;
  });

export class TideWater {
  time = 0;
  /** Water level above rest, per cell. */
  readonly level = new Float32Array(CELLS);
  /** Horizontal velocity on the CELLS + 1 faces; the last face is the right wall. */
  readonly velocity = new Float32Array(CELLS + 1);
  /** `level` and `velocity`, softened for display: a breaking front is one cell thin. */
  readonly surface = new Float32Array(CELLS);
  private readonly flow = new Float32Array(CELLS + 1);
  /** White water per cell, 0 to 1. */
  readonly foam = new Float32Array(CELLS);
  /** Smoothed intensity (0 to 1) of the wave crashing into the right wall. */
  wallImpact = 0;
  drops: Drop[] = [];
  readonly floats: Float[];

  private readonly depth = new Float32Array(CELLS);
  private readonly breadth = new Float32Array(CELLS + 1);
  private readonly flux = new Float32Array(CELLS + 1);
  private readonly random: () => number;
  private pending = 0;

  constructor(floatCount: number, random: () => number = Math.random) {
    this.random = random;
    this.floats = floatHomes(floatCount).map((home) => ({ home, x: home, v: 0, level: 0 }));
    for (let i = 0; i < CELLS; i++) {
      this.depth[i] = 1 + (RIGHT_DEPTH - 1) * smoothstep((i + 0.5) / CELLS);
    }
    for (let i = 0; i <= CELLS; i++) {
      this.breadth[i] = RIGHT_BREADTH ** smoothstep(i / CELLS);
    }
  }

  /** 1 while the tide runs, easing to 0 at its end. */
  get calm(): number {
    return smoothstep((TIDE_DURATION_S - this.time) / CALM_DURATION_S);
  }

  /** `minGap` and `margin` keep the floats apart and off the walls, in basin widths. */
  advance(seconds: number, minGap = 0, margin = 0): void {
    // A tab that was in the background resumes where it was instead of leaping ahead.
    const dt = Math.min(Math.max(seconds, 0), 0.05);
    this.pending += dt;
    while (this.pending >= STEP_S) {
      this.pending -= STEP_S;
      this.time += STEP_S;
      this.stepWater();
      this.stepFoam();
    }
    soften(this.level, this.surface);
    soften(this.velocity, this.flow);
    this.stepDrops(dt);
    this.stepFloats(dt, minGap, margin);
  }

  levelAt(x: number): number {
    return sample(this.surface, x * CELLS - 0.5);
  }

  velocityAt(x: number): number {
    return sample(this.flow, x * CELLS);
  }

  foamAt(x: number): number {
    return sample(this.foam, x * CELLS - 0.5);
  }

  /**
   * Velocity at the open left edge: it sends the swell in, and lets the returning wave
   * run out instead of bouncing back and forth forever.
   */
  private leftEdgeVelocity(): number {
    const phase = this.time / SWELL.duration;
    const incoming = phase < 1 ? SWELL.height * Math.sin(Math.PI * phase) ** 2 : 0;
    return WAVE_SPEED * (2 * incoming - this.level[0]);
  }

  private stepWater(): void {
    const { level, velocity: u, depth, breadth, flux } = this;
    const column = (i: number) => Math.max(MIN_DEPTH, depth[i] + level[i]);

    // Momentum: gravity pulls water down the surface slope; velocity carries itself along.
    let behind = u[0];
    for (let i = 1; i < CELLS; i++) {
      const here = u[i];
      const advection = here > 0 ? here * (here - behind) : here * (u[i + 1] - here);
      const slope = level[i] - level[i - 1];
      u[i] = (here - (STEP_S / DX) * (advection + GRAVITY * slope)) / (1 + DRAG * STEP_S);
      behind = here;
    }
    // The left face is open; the right face is a wall, which is what sends the wave back.
    u[0] = this.leftEdgeVelocity();
    u[CELLS] = 0;

    // Mass: what leaves one cell enters the next, so water is never created on the way.
    flux[0] = u[0] * column(0) * breadth[0];
    for (let i = 1; i < CELLS; i++) {
      flux[i] = u[i] * breadth[i] * column(u[i] > 0 ? i - 1 : i);
    }
    flux[CELLS] = 0;
    for (let i = 0; i < CELLS; i++) {
      const cellBreadth = (breadth[i] + breadth[i + 1]) / 2;
      level[i] -= (STEP_S / (DX * cellBreadth)) * (flux[i + 1] - flux[i]);
      level[i] = Math.max(level[i], MIN_DEPTH - depth[i]);
    }
  }

  private stepFoam(): void {
    const { level, velocity, foam } = this;
    const decay = 0.5 ** (STEP_S / FOAM_HALF_LIFE_S);
    const impactDecay = 0.5 ** (STEP_S / IMPACT_HALF_LIFE_S);
    let previous = foam[0];
    for (let i = 1; i < CELLS - 1; i++) {
      const u = velocity[i];
      const old = foam[i];
      const upwind = u > 0 ? old - previous : foam[i + 1] - old;
      const steepness = (Math.abs(level[i + 1] - level[i - 1]) / (2 * DX)) - BREAKING_SLOPE;
      const born = steepness > 0 ? Math.min(18, steepness * 2.1) * STEP_S : 0;
      foam[i] = Math.min(1, (old - (u * STEP_S * upwind) / DX) * decay + born);
      previous = old;
    }

    // Track the slam against the closed right wall so the crash plume outlives the 1-frame spike.
    const wall = level[CELLS - 1];
    const incoming = Math.max(0, velocity[CELLS - 6]);
    const impact = incoming * Math.max(0, wall);
    this.wallImpact = Math.max(this.wallImpact * impactDecay, Math.min(1, impact * 12));
    if (impact > 0.008 || (this.wallImpact > 0.35 && wall > 0.25)) {
      const span = 28;
      const boil = (impact * 65 + this.wallImpact * 2.2) * STEP_S;
      for (let i = CELLS - span; i < CELLS; i++) {
        const weight = ((i - (CELLS - span)) / (span - 1)) ** 1.4;
        foam[i] = Math.min(1, foam[i] + boil * weight);
      }
    }

    foam[CELLS - 1] = foam[CELLS - 2];
    foam[0] = foam[1];
  }

  private stepDrops(dt: number): void {
    this.throwSpray(dt);
    this.drops = this.drops.filter((drop) => {
      drop.vy -= DROP_GRAVITY * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      if (drop.x > 1) {
        drop.x = 2 - drop.x;
        drop.vx *= -0.35;
      }
      return drop.x > 0 && (drop.vy > 0 || drop.y > this.levelAt(drop.x));
    });
  }

  /** Spray comes off breaking crests, and off the right wall while water climbs it. */
  private throwSpray(dt: number): void {
    const { level, velocity } = this;
    const wall = level[CELLS - 1];
    // Water still moving into the wall has nowhere to go but up and back.
    const impact = Math.max(0, velocity[CELLS - 6]) * Math.max(0, wall);
    this.emit(impact * 4200 * dt, () => ({
      x: 1 - this.random() ** 2 * 0.045,
      y: wall * (0.72 + this.random() * 0.34),
      vx: -(0.04 + this.random() * 0.24),
      vy: 0.55 + this.random() * (0.95 + impact * 5.2),
      size: 0.45 + this.random() * 0.85,
    }));
    // Lingering bursts while the wall crash plume erupts and folds back left.
    if (this.wallImpact > 0.22 && wall > 0.15) {
      this.emit(this.wallImpact * 210 * dt, () => ({
        x: 1 - this.random() ** 1.6 * 0.08,
        y: wall * (0.75 + this.random() * 0.42),
        vx: -(0.06 + this.random() * 0.26),
        vy: 0.25 + this.random() * (0.85 + this.wallImpact * 0.7),
        size: 0.4 + this.random() * 0.75,
      }));
    }

    let steepest = 0;
    let crest = 0;
    for (let i = 2; i < CELLS - 4; i++) {
      const slope = (level[i - 1] - level[i + 1]) / (2 * DX);
      if (slope * Math.sign(velocity[i]) > steepest) {
        steepest = Math.abs(slope);
        crest = i;
      }
    }
    if (steepest <= BREAKING_SLOPE) return;
    const u = velocity[crest];
    // Plunging spray shoots forward and curves downward off the curling lip.
    this.emit((steepest - BREAKING_SLOPE) * 22 * dt, () => ({
      x: Math.min(0.995, (crest + Math.sign(u) * (this.random() * 6 - 2)) / CELLS),
      y: Math.max(level[crest - 1], level[crest + 1]) * (0.9 + this.random() * 0.16),
      vx: u * (1.2 + this.random() * 0.9),
      vy: 0.05 + this.random() * 0.62,
      size: 0.4 + this.random() * 0.65,
    }));
  }

  /** Emits `amount` drops on average; the fraction left over waits for the next frame. */
  private emit(amount: number, create: () => Drop): void {
    let count = Math.floor(amount + this.random());
    while (count-- > 0 && this.drops.length < MAX_DROPS) this.drops.push(create());
  }

  private stepFloats(dt: number, wantedGap: number, margin: number): void {
    const { floats } = this;
    // On a very narrow pane they may overlap a little rather than leave it.
    const minGap = Math.min(wantedGap, (1 - 2 * margin) / Math.max(1, floats.length - 1));
    // The pull home is slight while the water moves and firm once it calms down.
    const pull = 0.3 + (1 - this.calm) * 5;
    for (const float of floats) {
      const drift = this.velocityAt(float.x) * 2.4;
      float.v += ((drift - float.v) * 5 + (float.home - float.x) * pull) * dt;
      float.x += float.v * dt;
      float.level += (this.levelAt(float.x) - float.level) * Math.min(1, dt * 18);
    }
    // They bump into each other and the walls, but never pass or overlap.
    for (let i = 0; i < floats.length; i++) {
      const least = i === 0 ? margin : floats[i - 1].x + minGap;
      if (floats[i].x < least) floats[i].x = least;
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      const most = i === floats.length - 1 ? 1 - margin : floats[i + 1].x - minGap;
      if (floats[i].x > most) floats[i].x = most;
    }
  }
}

const SOFTEN_PASSES = 12;

/** Repeated [1 2 1] averaging, which tends to a Gaussian blur; the ends are mirrored. */
const soften = (source: Float32Array, target: Float32Array): void => {
  target.set(source);
  const last = target.length - 1;
  for (let pass = 0; pass < SOFTEN_PASSES; pass++) {
    let previous = target[0];
    for (let i = 0; i <= last; i++) {
      const here = target[i];
      target[i] = (previous + 2 * here + target[Math.min(last, i + 1)]) / 4;
      previous = here;
    }
  }
};

/** Reads between two entries, so the drawn line has no steps. */
export const sample = (values: Float32Array, position: number): number => {
  const p = Math.min(values.length - 1, Math.max(0, position));
  const i = Math.floor(p);
  const next = Math.min(values.length - 1, i + 1);
  return values[i] + (values[next] - values[i]) * (p - i);
};
