import { WAVE_SPEED, sample, type TideWater } from "./tide";

export type TideSize = { width: number; height: number };
export type TideColors = { front: string; deep: string; back: string; foam: string };

/** Depth of the water at rest, in px. */
const REST_DEPTH = 56;
const SAMPLE_PX = 4;
/** How far a crest leans over its front, per px of height. */
const LEAN = 1.5;
/** The lean fades out this close to a wall, in basin widths: there the water goes up. */
const WALL_ZONE = 0.1;
/** Two more surfaces behind the front one, a moment late and a little higher. */
const BACK_LAYERS = [
  { delay: 0.24, lift: 20, phase: 4.1, alpha: 0.5 },
  { delay: 0.12, lift: 9, phase: 2, alpha: 1 },
];

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/** Px per unit of simulated level: tall on a wide pane, low on a phone. */
export const levelScale = ({ width, height }: TideSize) =>
  Math.min(height * 0.62, width * 0.5);

/** Px above rest. A trough eases towards the floor instead of leaving it dry. */
export const toPx = (level: number, scale: number) =>
  level >= 0 ? level * scale : -34 * (1 - Math.exp((level * scale) / 34));

const ripple = (x: number, seconds: number, phase: number) =>
  Math.sin(x / 88 + phase - seconds * 1.6) * 3.4 +
  Math.sin(x / 37 + phase * 2 + seconds * 2.3) * 1.5;

/** Px position of the surface at `share` of the width. `strength` 0 is calm water. */
export const surfaceAt = (
  water: TideWater,
  share: number,
  size: TideSize,
  strength: number
): number =>
  size.height -
  REST_DEPTH -
  toPx(water.levelAt(share) * strength, levelScale(size)) -
  ripple(share * size.width, water.time * strength, 0);

/** Stable pseudo-random number for a cell, so foam keeps its texture between frames. */
const grain = (seed: number) => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

type Point = { x: number; y: number; foam: number };

/** Draws the water; keeps a short history so the layers behind trail the front one. */
export class TidePainter {
  private history: { time: number; level: Float32Array }[] = [];

  remember(water: TideWater): void {
    const oldest = water.time - BACK_LAYERS[0].delay;
    this.history = this.history.filter(({ time }) => time >= oldest);
    this.history.push({ time: water.time, level: water.surface.slice() });
  }

  forget(): void {
    this.history = [];
  }

  paint(
    context: CanvasRenderingContext2D,
    water: TideWater,
    size: TideSize,
    colors: TideColors,
    strength: number
  ): void {
    const { width, height } = size;
    context.clearRect(0, 0, width, height);
    this.paintBack(context, water, size, colors, strength);

    const points = this.surface(water, size, strength);
    const crestY = Math.min(...points.map((point) => point.y));

    const body = context.createLinearGradient(0, Math.min(crestY, height - 90), 0, height);
    body.addColorStop(0, colors.front);
    body.addColorStop(1, colors.deep);
    context.beginPath();
    trace(context, points);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fillStyle = body;
    context.fill();
    context.save();
    context.clip();
    this.paintSheen(context, points, colors, height);
    context.restore();

    this.paintFoam(context, points, colors, strength, water.time);
    this.paintDrops(context, water, size, colors, strength);
  }

  private surface(water: TideWater, size: TideSize, strength: number): Point[] {
    const steps = Math.ceil(size.width / SAMPLE_PX);
    const restY = size.height - REST_DEPTH;
    return Array.from({ length: steps + 1 }, (_, index) => {
      const share = index / steps;
      const y = surfaceAt(water, share, size, strength);
      // A height field cannot overhang, so the crest is pushed the way its water moves:
      // the faster and higher it is, the further it leans over its own front.
      const push = clamp(water.velocityAt(share) / WAVE_SPEED, -0.7, 0.7);
      const wall = clamp(Math.min(share, 1 - share) / WALL_ZONE, 0, 1);
      const lean = Math.max(0, restY - y) * push * wall * LEAN * strength;
      return {
        x: clamp(share * size.width + lean, 0, size.width),
        y,
        foam: water.foamAt(share) * strength,
      };
    });
  }

  private paintBack(
    context: CanvasRenderingContext2D,
    water: TideWater,
    { width, height }: TideSize,
    colors: TideColors,
    strength: number
  ): void {
    const scale = levelScale({ width, height });
    const steps = Math.ceil(width / (SAMPLE_PX * 2));
    context.fillStyle = colors.back;
    for (const { delay, lift, phase, alpha } of BACK_LAYERS) {
      const level = this.history.find(({ time }) => time >= water.time - delay)?.level;
      context.globalAlpha = alpha;
      context.beginPath();
      context.moveTo(0, height);
      for (let index = 0; index <= steps; index++) {
        const share = index / steps;
        const past = level ? sample(level, share * level.length - 0.5) : 0;
        const rise = toPx(past * strength * 0.92, scale);
        const wobble = ripple(share * width, water.time * strength, phase) * 1.4;
        context.lineTo(share * width, height - REST_DEPTH - lift - rise - wobble);
      }
      context.lineTo(width, height);
      context.closePath();
      context.fill();
    }
    context.globalAlpha = 1;
  }

  /** Two faint lines under the surface give the body of the wave some depth. */
  private paintSheen(
    context: CanvasRenderingContext2D,
    points: Point[],
    colors: TideColors,
    height: number
  ): void {
    context.strokeStyle = colors.foam;
    context.lineWidth = 1.5;
    for (const [share, alpha] of [
      [0.2, 0.32],
      [0.45, 0.18],
    ]) {
      context.globalAlpha = alpha;
      context.beginPath();
      trace(
        context,
        points.map(({ x, y, foam }) => ({ x, y: y + (height - y) * share, foam }))
      );
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  private paintFoam(
    context: CanvasRenderingContext2D,
    points: Point[],
    colors: TideColors,
    strength: number,
    seconds: number
  ): void {
    context.strokeStyle = colors.foam;
    context.fillStyle = colors.foam;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 3;
    context.beginPath();
    trace(context, points);
    context.stroke();

    points.forEach(({ x, y, foam }, index) => {
      if (foam < 0.04) return;
      const bubbles = Math.ceil(foam * 6);
      for (let b = 0; b < bubbles; b++) {
        const seed = index * 6 + b;
        const depth = grain(seed) ** 1.8 * foam * 90;
        const sway = Math.sin(seconds * 5 + seed) * 2;
        const radius = (1.2 + grain(seed + 0.5) * 9 * foam) * (1 - depth / 130);
        context.globalAlpha = clamp(foam * 1.5, 0, 0.9) * (1 - depth / 110) * strength;
        context.beginPath();
        context.arc(x + (grain(seed + 0.3) - 0.5) * 16 + sway, y + depth, radius, 0, 7);
        context.fill();
      }
    });
    context.globalAlpha = 1;
  }

  private paintDrops(
    context: CanvasRenderingContext2D,
    water: TideWater,
    size: TideSize,
    colors: TideColors,
    strength: number
  ): void {
    const scale = levelScale(size);
    context.globalAlpha = 0.9 * strength;
    for (const drop of water.drops) {
      // White alone would vanish against the light canvas, so part of the spray is water.
      context.strokeStyle = drop.size > 0.62 ? colors.front : colors.foam;
      const x = drop.x * size.width;
      const y = size.height - REST_DEPTH - drop.y * scale;
      // A short streak along the flight path reads as motion blur.
      context.lineWidth = drop.size * clamp(scale / 80, 2.5, 6);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(
        x - drop.vx * size.width * 0.016,
        y + drop.vy * scale * 0.016
      );
      context.stroke();
    }
    context.globalAlpha = 1;
  }
}

const trace = (context: CanvasRenderingContext2D, points: readonly Point[]) => {
  points.forEach(({ x, y }, index) =>
    index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)
  );
};
