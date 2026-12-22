import { sample, type TideWater } from "./tide";

export type TideSize = { width: number; height: number };
export type TideColors = { front: string; deep: string; back: string; foam: string };

/** Depth of the water at rest, in px. */
const REST_DEPTH = 56;
const SAMPLE_PX = 4;
/** Peak horizontal speed of the simulated swell, used to normalize visual lean and curl. */
const PEAK_SPEED = 0.145;
/** Two more surfaces behind the front one, a moment late and a little higher. */
const BACK_LAYERS = [
  { delay: 0.24, lift: 22, phase: 4.1, alpha: 0.5 },
  { delay: 0.12, lift: 10, phase: 2, alpha: 1 },
];

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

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

/** Sub-cell offset (-0.5..0.5) of a discrete peak via three-point quadratic fit. */
const parabolicPeak = (y0: number, y1: number, y2: number): number => {
  const denom = y0 - 2 * y1 + y2;
  return Math.abs(denom) > 1e-6 ? clamp((0.5 * (y0 - y2)) / denom, -0.5, 0.5) : 0;
};

type Point = { x: number; y: number; foam: number };

type Cubic = {
  x0: number;
  y0: number;
  cx1: number;
  cy1: number;
  cx2: number;
  cy2: number;
  x1: number;
  y1: number;
};

type CurlGeometry = {
  backIndex: number;
  toeIndex: number;
  backX: number;
  backY: number;
  crestX: number;
  crestY: number;
  toeX: number;
  toeY: number;
  tipX: number;
  peakY: number;
  lipX: number;
  lipY: number;
  lipDrop: number;
  ceilX: number;
  ceilY: number;
  height: number;
  curl: number;
  hit: number;
  arch: Cubic;
  hook: Cubic;
  throat: Cubic;
  face: Cubic;
};

const cubicAt = (c: Cubic, t: number) => {
  const u = 1 - t;
  const x =
    u * u * u * c.x0 +
    3 * u * u * t * c.cx1 +
    3 * u * t * t * c.cx2 +
    t * t * t * c.x1;
  const y =
    u * u * u * c.y0 +
    3 * u * u * t * c.cy1 +
    3 * u * t * t * c.cy2 +
    t * t * t * c.y1;
  return { x, y };
};

type CurlState = {
  time: number;
  crestShare: number;
  height: number;
  curl: number;
  hit: number;
  toeY: number;
};

/** Draws the water; keeps a short history so the layers behind trail the front one. */
export class TidePainter {
  private history: { time: number; level: Float32Array }[] = [];
  private curlState: CurlState | null = null;
  private wallEnergy = 0;
  private lastEnergyTime = -1;

  remember(water: TideWater): void {
    const oldest = water.time - BACK_LAYERS[0].delay;
    this.history = this.history.filter(({ time }) => time >= oldest);
    this.history.push({ time: water.time, level: water.surface.slice() });
  }

  forget(): void {
    this.history = [];
    this.curlState = null;
    this.wallEnergy = 0;
    this.lastEnergyTime = -1;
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
    const curl = this.buildCurl(water, points, size, strength);
    const topY = Math.min(
      curl ? curl.peakY : Infinity,
      ...points.map((point) => point.y)
    );

    // Build ONE seamless silhouette so the curling crest merges into the wave body with no seam.
    const body = context.createLinearGradient(0, Math.min(topY, height - 90), 0, height);
    body.addColorStop(0, colors.front);
    body.addColorStop(1, colors.deep);

    context.beginPath();
    if (curl) {
      traceCurlBody(context, points, curl, size);
    } else {
      trace(context, points);
    }
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fillStyle = body;
    context.fill();

    // Everything shaded inside the wave is clipped cleanly to that single silhouette.
    context.save();
    context.clip();
    this.paintSheen(context, points, curl, colors, height);
    if (curl) {
      this.paintCurlInterior(context, curl, colors, strength);
    }
    this.paintFoamBody(context, points, curl, colors, strength, water.time);
    context.restore();

    // Crisp crest line, organic whitewater lip, wall crash plume and airborne spray.
    this.paintFoamCrest(context, points, curl, colors, strength, water.time);
    if (curl) {
      this.paintCurlLipFoam(context, curl, size, colors, strength, water.time);
    }
    // Bridge the curling nose contact into the main wall surge so impact never lags or stalls.
    this.updateWallEnergy(water, curl?.hit ?? 0, strength);
    const impactY = curl
      ? Math.min(
          surfaceAt(water, 1, size, strength),
          curl.peakY + curl.height * 0.25
        )
      : surfaceAt(water, 1, size, strength);
    this.paintWallCrash(context, water, size, colors, strength, impactY);
    this.paintDrops(context, water, size, colors, strength);
  }

  private updateWallEnergy(water: TideWater, curlHit: number, strength: number): void {
    const dt =
      this.lastEnergyTime >= 0 && water.time >= this.lastEnergyTime
        ? Math.min(0.05, water.time - this.lastEnergyTime)
        : 0;
    this.lastEnergyTime = water.time;
    if (water.time <= 0.01) {
      this.wallEnergy = 0;
      return;
    }
    // Start rising smoothly as soon as the curling lip strikes the wall, handing off to wallImpact.
    const lipStrike = smoothstep((curlHit - 0.08) / 0.72) * 0.82;
    const target = Math.max(water.wallImpact, lipStrike) * strength;
    const rate = target > this.wallEnergy ? 14 : 6.5;
    const k = dt > 0 ? 1 - Math.exp(-dt * rate) : 1;
    this.wallEnergy += (target - this.wallEnergy) * k;
  }

  private surface(water: TideWater, size: TideSize, strength: number): Point[] {
    const steps = Math.ceil(size.width / SAMPLE_PX);
    const restY = size.height - REST_DEPTH;
    const raw = Array.from({ length: steps + 1 }, (_, index) => {
      const share = index / steps;
      const y = surfaceAt(water, share, size, strength);
      // Gentle forward tilt; the deep overhang comes from the unified curl geometry below.
      const push = clamp(water.velocityAt(share) / PEAK_SPEED, -0.75, 0.75);
      const lean = Math.max(0, restY - y) * push * 0.28 * strength;
      return {
        x: clamp(share * size.width + lean, 0, size.width),
        y,
        foam: water.foamAt(share) * strength,
      };
    });
    for (let i = 1; i < raw.length; i++) {
      if (raw[i].x < raw[i - 1].x) raw[i].x = raw[i - 1].x;
    }
    return raw;
  }

  /**
   * Locates the dominant steep forward-moving crest with sub-cell precision, smoothly tracks
   * it over time so the moving curl never snaps to simulation cells, and builds four cubic
   * Bezier segments joining seamlessly between `backX` and `toeX`.
   */
  private buildCurl(
    water: TideWater,
    points: Point[],
    size: TideSize,
    strength: number
  ): CurlGeometry | null {
    if (strength <= 0.02 || size.width <= 0 || points.length < 16) {
      this.curlState = null;
      return null;
    }
    const { width, height } = size;
    const scale = levelScale(size);
    const restY = height - REST_DEPTH;
    const cells = water.surface.length;
    const dx = 1 / cells;
    let steepest = 0;
    let slopeIdx = -1;

    const slopeAtCell = (i: number) =>
      (water.surface[Math.max(0, i - 1)] - water.surface[Math.min(cells - 1, i + 1)]) /
      (2 * dx);

    for (let i = 2; i < cells - 2; i++) {
      const u = water.velocityAt((i + 0.5) * dx);
      if (u <= 0.015) continue;
      const slope = slopeAtCell(i);
      if (slope > steepest) {
        steepest = slope;
        slopeIdx = i;
      }
    }

    // Refine the steepest slope peak to a continuous sub-cell position.
    let targetCrestShare = this.curlState?.crestShare ?? 0;
    let targetH = 0;
    let targetCurl = 0;
    if (slopeIdx >= 0 && steepest >= 3.2) {
      const sOff = parabolicPeak(
        slopeAtCell(slopeIdx - 1),
        steepest,
        slopeAtCell(slopeIdx + 1)
      );
      const slopeRefined = slopeIdx + sOff;
      const peakSearchStart = Math.max(1, slopeIdx - 70);
      let crestIdx = Math.min(cells - 2, Math.max(1, slopeIdx));
      for (let i = Math.min(cells - 2, slopeIdx); i >= peakSearchStart; i--) {
        if (water.surface[i] > water.surface[crestIdx]) crestIdx = i;
      }
      const cOff = parabolicPeak(
        water.surface[Math.max(0, crestIdx - 1)],
        water.surface[crestIdx],
        water.surface[Math.min(cells - 1, crestIdx + 1)]
      );
      targetCrestShare = clamp((crestIdx + cOff + 0.5) * dx, 0, 1);

      // Drive curl size from the un-rippled simulated level so the arch never pulses nervously.
      const simHeight = toPx(water.levelAt(targetCrestShare) * strength, scale);
      targetH = clamp(simHeight, 0, height * 0.45);
      const speed = water.velocityAt((slopeRefined + 0.5) * dx);
      targetCurl =
        smoothstep((steepest - 4.0) / 6.8) *
        smoothstep((targetH - 18) / 62) *
        smoothstep((speed - 0.02) / 0.07) *
        strength;
    }

    // Smooth state frame-to-frame (frame-rate independent; starts at curl = 0 so it morphs from the wave).
    const prev = this.curlState;
    const dt =
      prev && water.time >= prev.time ? Math.min(0.05, water.time - prev.time) : 0;
    if (!prev || water.time < prev.time) {
      if (targetCurl < 0.005) {
        this.curlState = null;
        return null;
      }
      this.curlState = {
        time: water.time,
        crestShare: targetCrestShare,
        height: targetH,
        curl: 0,
        hit: 0,
        toeY: NaN,
      };
    } else {
      const kPos = 1 - Math.exp(-dt * 28);
      const kShape = 1 - Math.exp(-dt * 12);
      prev.time = water.time;
      // Keep the crest advancing smoothly even as slope fades during wall collision.
      if (targetCurl > 0.005) {
        prev.crestShare += (targetCrestShare - prev.crestShare) * kPos;
        prev.height += (targetH - prev.height) * kShape;
      }
      prev.curl += (targetCurl - prev.curl) * kShape;
    }

    const state = this.curlState;
    if (!state || state.height < 14) {
      return null;
    }
    if (state.curl < 0.004) {
      if (targetCurl < 0.004) this.curlState = null;
      return null;
    }

    const { crestShare, height: h, curl } = state;
    // Stage the morph so the wave first steepens & rises, then pitches over into a hollow C-hook.
    const ease = smoothstep(curl);
    const pitch = smoothstep((curl - 0.12) / 0.88);
    const hookAmt = smoothstep((curl - 0.25) / 0.75);

    const leanAt = (share: number) => {
      const y = surfaceAt(water, share, size, strength);
      const push = clamp(water.velocityAt(share) / PEAK_SPEED, -0.75, 0.75);
      return clamp(share * width + Math.max(0, restY - y) * push * 0.28 * strength, 0, width);
    };

    // Continuous floating-point anchors eliminate all 4px / 5px snapping!
    const crestX = leanAt(crestShare);
    const crestY = restY - h;

    const backShare = Math.max(0, crestShare - (h * 0.96) / width);
    const backX = leanAt(backShare);
    const backY = surfaceAt(water, backShare, size, strength);

    // Wide centered difference gives a rock-steady incoming tangent with zero kink.
    const dShare = Math.max(0.01, Math.min(0.04, 24 / width));
    const sL = Math.max(0, backShare - dShare);
    const sR = Math.min(1, backShare + dShare);
    const dxBack = Math.max(1, leanAt(sR) - leanAt(sL));
    const backSlope = clamp(
      (surfaceAt(water, sR, size, strength) - surfaceAt(water, sL, size, strength)) / dxBack,
      -1.2,
      0.3
    );

    const toeShare = Math.min(1, crestShare + (h * (0.5 + 0.16 * ease)) / width);
    const toeX = Math.max(backX + 12, leanAt(toeShare));
    const rawToeY = surfaceAt(water, toeShare, size, strength);
    const kToe = dt > 0 ? 1 - Math.exp(-dt * 16) : 1;
    state.toeY = Number.isNaN(state.toeY)
      ? rawToeY
      : state.toeY + (rawToeY - state.toeY) * kToe;
    const toeY = state.toeY;

    // Natural un-curled front slope points in monotonic order (0.20 -> 0.42 -> 0.65 -> 1.00)
    // so when hookAmt = 0 the 4 Bezier segments lie flush along the wave face with zero fold.
    const natMidX = crestX + (toeX - crestX) * 0.42;
    const natMidShare = Math.min(1, crestShare + (toeShare - crestShare) * 0.42);
    const natMidY = surfaceAt(water, natMidShare, size, strength);
    const natLowX = crestX + (toeX - crestX) * 0.56;
    const natLowShare = Math.min(1, crestShare + (toeShare - crestShare) * 0.56);
    const natLowY = surfaceAt(water, natLowShare, size, strength);

    // Indices are ONLY used to skip interior polyline vertices behind the smooth Bezier span.
    let backIndex = 0;
    while (backIndex < points.length - 1 && points[backIndex].x < backX) backIndex++;
    backIndex = Math.max(0, backIndex - 1);
    let toeIndex = backIndex;
    while (toeIndex < points.length - 1 && points[toeIndex].x <= toeX) toeIndex++;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    // Never clamp the curling arch/lip horizontally against `x = width` or rewind `hookAmt`:
    // let the full, un-squished barrel strike straight into the canvas wall and clip naturally
    // like water hitting an aquarium pane while the impact splash erupts upward.
    const curlReach = h * (0.58 + 0.76 * pitch);
    const tipX = lerp(crestX + (toeX - crestX) * 0.2, crestX + curlReach, pitch);
    const targetHit =
      smoothstep((tipX - width) / Math.max(1, h * 0.65)) * hookAmt;
    const kHit = dt > 0 ? 1 - Math.exp(-dt * 18) : 1;
    state.hit += (targetHit - state.hit) * kHit;
    const hit = state.hit;

    // Slight upward lift as energy meets the wall — zero horizontal compression!
    const peakY = Math.max(12, crestY - h * (0.28 * pitch) - h * 0.14 * hit);
    const lipDrop = h * (0.92 * hookAmt);
    const hookBack = h * (0.41 * hookAmt);

    const curlLipX = tipX - hookBack;
    const curlLipY = Math.min(
      height - 8,
      Math.min(Math.max(toeY - 6, crestY + h * 0.22), peakY + lipDrop)
    );
    const lipX = lerp(natMidX, curlLipX, hookAmt);
    const lipY = lerp(natMidY, curlLipY, hookAmt);

    const curlCeilX = Math.max(backX + h * 0.3, crestX + (tipX - crestX) * 0.52);
    const curlCeilY = peakY + h * (0.28 + 0.1 * (1 - ease));
    const ceilX = lerp(natLowX, curlCeilX, hookAmt);
    const ceilY = lerp(natLowY, curlCeilY, hookAmt);
    const faceMidX = Math.max(backX + 8, crestX + h * 0.1);

    const arch: Cubic = {
      x0: backX,
      y0: backY,
      cx1: lerp(backX + (tipX - backX) * 0.45, backX + (tipX - backX) * 0.36, ease),
      cy1: backY + backSlope * (tipX - backX) * 0.36 - h * 0.08 * ease,
      cx2: lerp(crestX, tipX + h * 0.06, pitch),
      cy2: lerp(crestY, peakY - h * 0.08, pitch),
      x1: tipX,
      y1: lerp(lerp(crestY, natMidY, 0.45), peakY + lipDrop * 0.28, pitch),
    };
    const hook: Cubic = {
      x0: arch.x1,
      y0: arch.y1,
      cx1: lerp(arch.x1, tipX + h * 0.04, hookAmt),
      cy1: lerp(lerp(arch.y1, lipY, 0.35), peakY + lipDrop * 0.74, hookAmt),
      cx2: lerp(lipX, lipX + h * 0.22, hookAmt),
      cy2: lerp(lerp(arch.y1, lipY, 0.75), lipY + h * 0.07, hookAmt),
      x1: lipX,
      y1: lipY,
    };
    const throat: Cubic = {
      x0: lipX,
      y0: lipY,
      cx1: lerp(lipX, lipX + h * 0.09, hookAmt),
      cy1: lerp(lerp(lipY, ceilY, 0.35), lipY - h * 0.16, hookAmt),
      cx2: lerp(ceilX, tipX - h * 0.11, hookAmt),
      cy2: lerp(lerp(lipY, ceilY, 0.7), ceilY + h * 0.16, hookAmt),
      x1: ceilX,
      y1: ceilY,
    };
    const face: Cubic = {
      x0: ceilX,
      y0: ceilY,
      cx1: Math.min(ceilX, lerp(lerp(ceilX, toeX, 0.35), faceMidX - h * 0.12 * ease, hookAmt)),
      cy1: ceilY + (toeY - ceilY) * lerp(0.35, 0.24, hookAmt),
      cx2: Math.min(toeX, lerp(lerp(ceilX, toeX, 0.7), Math.max(faceMidX - h * 0.06, toeX - h * 0.38), hookAmt)),
      cy2: toeY - (toeY - ceilY) * lerp(0.28, 0.06, hookAmt),
      x1: toeX,
      y1: toeY,
    };

    return {
      backIndex,
      toeIndex,
      backX,
      backY,
      crestX,
      crestY,
      toeX,
      toeY,
      tipX,
      peakY,
      lipX,
      lipY,
      lipDrop,
      ceilX,
      ceilY,
      height: h,
      curl,
      hit,
      arch,
      hook,
      throat,
      face,
    };
  }

  /** Deep barrel pocket shadow and curved flow ribs clipped inside the unified wave body. */
  private paintCurlInterior(
    context: CanvasRenderingContext2D,
    c: CurlGeometry,
    colors: TideColors,
    strength: number
  ): void {
    const { height: h, curl } = c;
    const shadowFade = smoothstep((curl - 0.18) / 0.6);
    if (shadowFade < 0.01) return;
    context.save();

    // Soft radial shading anchored inside the hollow curve avoids any straight seam edge.
    const rOuter = h * 1.15;
    const pocket = context.createRadialGradient(
      c.ceilX + h * 0.08,
      c.ceilY + h * 0.14,
      h * 0.08,
      c.ceilX - h * 0.04,
      c.ceilY + h * 0.24,
      rOuter
    );
    pocket.addColorStop(0, colors.deep);
    pocket.addColorStop(0.22, colors.deep);
    pocket.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = pocket;
    context.globalAlpha = (0.24 + 0.14 * curl) * shadowFade * strength;
    context.beginPath();
    context.arc(c.ceilX, c.ceilY + h * 0.2, rOuter, 0, Math.PI * 2);
    context.fill();

    // Soft deep rim hugging the concave throat and inner face curve for crisp 3D volume.
    context.strokeStyle = colors.deep;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = Math.max(8, h * 0.16);
    context.globalAlpha = (0.18 + 0.1 * curl) * shadowFade * strength;
    context.beginPath();
    context.moveTo(c.throat.x0, c.throat.y0);
    context.bezierCurveTo(
      c.throat.cx1,
      c.throat.cy1,
      c.throat.cx2,
      c.throat.cy2,
      c.throat.x1,
      c.throat.y1
    );
    context.bezierCurveTo(c.face.cx1, c.face.cy1, c.face.cx2, c.face.cy2, c.face.x1, c.face.y1);
    context.stroke();

    // Sweeping motion ribs following the curl arch.
    context.strokeStyle = colors.foam;
    context.lineCap = "round";
    for (let rib = 0; rib < 4; rib++) {
      const f = 0.22 + rib * 0.18;
      context.globalAlpha = (0.36 - rib * 0.07) * shadowFade * strength;
      context.lineWidth = Math.max(1.2, 2.8 - rib * 0.45);
      context.beginPath();
      context.moveTo(c.backX + h * 0.06 * rib, c.backY + (c.toeY - c.backY) * f * 0.55);
      context.bezierCurveTo(
        c.crestX + h * 0.1,
        c.crestY - h * 0.12 * curl + h * f * 0.36,
        c.tipX - h * (0.06 + f * 0.16),
        c.peakY + h * f * 0.34,
        c.lipX - h * f * 0.08,
        c.peakY + c.lipDrop * (0.6 + f * 0.24)
      );
      context.stroke();
    }
    context.restore();
  }

  /** Rich churning whitewater lip that blossoms organically out of the crest as curl builds. */
  private paintCurlLipFoam(
    context: CanvasRenderingContext2D,
    c: CurlGeometry,
    size: TideSize,
    colors: TideColors,
    strength: number,
    time: number
  ): void {
    const { width, height } = size;
    const { height: h, curl, hit, arch, hook, lipX, lipY, peakY } = c;
    const scale = clamp(h / 120, 0.6, 1.25);
    // Whitewater puffs bloom smoothly from 0 as the lip begins turning over (no pop-in).
    const foamIn = smoothstep((curl - 0.12) / 0.52);
    const hookFoam = smoothstep((curl - 0.28) / 0.5);

    const drawPuffBand = (color: string, radiusBoost: number, alphaScale: number) => {
      context.fillStyle = color;
      // Crest arch ridge (calm wobble; starts seamlessly from the incoming wave crest).
      const archCount = 24;
      for (let i = 0; i <= archCount; i++) {
        const t = i / archCount;
        const p = cubicAt(arch, t);
        const wAmt = (0.28 + 0.72 * smoothstep(t / 0.52)) * foamIn;
        const wob = Math.sin(time * 3.8 + i * 1.9) * 1.1;
        const r = (3.5 + grain(i * 3.7 + 1) * (9 + 7 * curl)) * wAmt * scale + radiusBoost * foamIn;
        if (r < 0.8) continue;
        context.globalAlpha = clamp(0.55 + 0.42 * wAmt, 0, 0.96) * foamIn * alphaScale * strength;
        context.beginPath();
        context.arc(
          p.x + (grain(i * 5.3) - 0.5) * 6,
          p.y - r * 0.12 + wob * 0.5,
          r,
          0,
          Math.PI * 2
        );
        context.fill();
      }
      // Overturning hook clumps hug the outer edge and plunging tip so the hollow C stays crisp.
      const hookCount = 20;
      for (let i = 0; i <= hookCount; i++) {
        const t = i / hookCount;
        const p = cubicAt(hook, t);
        const spread = 4 + t * (10 + 7 * curl);
        const r =
          (3.2 + grain(i * 7.1 + 9) * (6.2 + 5.4 * curl + 4.5 * hit)) *
            (0.62 + 0.48 * Math.sin(t * Math.PI * 0.9)) *
            scale *
            hookFoam +
          radiusBoost * hookFoam;
        if (r < 0.8) continue;
        const ox = (grain(i * 4.3 + 2) - 0.15) * spread;
        const oy = (grain(i * 6.9 + 4) - 0.1) * spread * 0.55 + Math.sin(time * 4.2 + i) * 1.1;
        context.globalAlpha = clamp(0.72 + 0.25 * grain(i + 3), 0, 0.98) * hookFoam * alphaScale * strength;
        context.beginPath();
        context.arc(p.x + ox, Math.min(height, p.y + oy), r, 0, Math.PI * 2);
        context.fill();
      }
      // Fixed-count wall impact burst fades smoothly in with `hit` (no popping circles).
      if (hit > 0.04) {
        const burstCount = 28;
        for (let i = 0; i < burstCount; i++) {
          const up = grain(i * 9.7 + 1) * h * (0.45 + 0.7 * hit);
          const back = grain(i * 3.1 + 5) * h * (0.24 + 0.32 * hit);
          const r = (4 + grain(i * 4.7) * 11.5 * hit) * scale + radiusBoost;
          context.globalAlpha = (0.55 + 0.4 * grain(i * 6.3)) * hit * alphaScale * strength;
          context.beginPath();
          context.arc(
            width - back,
            Math.max(8, peakY + h * 0.3 - up),
            r,
            0,
            Math.PI * 2
          );
          context.fill();
        }
      }
      // Compact splash cushion right beneath the plunging tip without plugging the C-hollow.
      const apronCount = 9;
      for (let i = 0; i < apronCount; i++) {
        const spread = (grain(i * 11.3) - 0.28) * (24 + 22 * curl) * (1 - hit * 0.35);
        const rise = grain(i * 5.9 + 2) * (9 + 18 * hit);
        const r = (3 + grain(i * 8.1) * (5.5 + 4.5 * curl)) * scale * hookFoam + radiusBoost * hookFoam;
        if (r < 0.8) continue;
        context.globalAlpha = (0.48 + 0.4 * grain(i * 2.3)) * hookFoam * alphaScale * strength;
        context.beginPath();
        context.arc(
          lipX + spread,
          Math.min(height, lipY + 6 - rise + Math.cos(time * 4 + i) * 1.1),
          r,
          0,
          Math.PI * 2
        );
        context.fill();
      }
    };

    context.save();
    if (foamIn > 0.01) {
      // Soft aqua mist backing so bright white foam stands out crisply on the light cream canvas.
      drawPuffBand(colors.back, 2.4, 0.78);
      // Crisp bright whitewater core.
      drawPuffBand(colors.foam, 0, 1);
    }

    // Continuous crest line thickens seamlessly from the base 3.5px stroke as curl forms.
    context.strokeStyle = colors.foam;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 3.5 + 2.3 * foamIn;
    context.globalAlpha = (0.9 + 0.06 * foamIn) * strength;
    context.beginPath();
    context.moveTo(arch.x0, arch.y0);
    context.bezierCurveTo(arch.cx1, arch.cy1, arch.cx2, arch.cy2, arch.x1, arch.y1);
    context.bezierCurveTo(hook.cx1, hook.cy1, hook.cx2, hook.cy2, hook.x1, hook.y1);
    context.stroke();
    context.restore();
  }

  /** Exploding splash fan climbing the right wall and arcing leftward on impact. */
  private paintWallCrash(
    context: CanvasRenderingContext2D,
    water: TideWater,
    size: TideSize,
    colors: TideColors,
    strength: number,
    anchorY: number
  ): void {
    const crash = this.wallEnergy * strength;
    if (crash < 0.03 || size.width <= 0) return;

    const { width } = size;
    const scale = clamp(levelScale(size) / 360, 0.55, 1.15);
    const wallY = anchorY;
    const plumeH = clamp((58 + 125 * crash) * scale, 42, 165);
    const plumeW = clamp((66 + 128 * crash) * scale, 46, Math.min(225, width * 0.34));
    const time = water.time;

    context.save();

    // 1. Contrast-backed billowing whitewater crown erupting UP above `wallY` (never below it).
    const drawCrashClouds = (color: string, boost: number, alphaMul: number) => {
      context.fillStyle = color;
      const count = 44;
      for (let i = 0; i < count; i++) {
        const lift = 0.08 + grain(i * 13.7 + 2) ** 0.72 * 0.92;
        const spreadX = (0.02 + grain(i * 7.3 + 4) ** 1.2) * plumeW * (0.28 + 0.88 * lift);
        const flutter = Math.sin(time * 4.5 + i * 1.9) * 1.8;
        const px = width - spreadX + flutter * 0.4;
        const py = Math.max(
          10,
          Math.min(wallY + 6, wallY + 4 - lift * plumeH * 1.05 + (grain(i * 4.1) - 0.5) * 14)
        );
        const r =
          (4.5 + grain(i * 9.1 + 7) * 16 * crash) *
            (0.6 + 0.45 * (1 - lift * 0.35)) *
            scale +
          boost;
        context.globalAlpha = clamp((0.46 + 0.5 * (1 - lift * 0.4)) * crash * 1.25, 0, 0.96) * alphaMul;
        context.beginPath();
        context.arc(px, py, r, 0, Math.PI * 2);
        context.fill();
      }
    };

    drawCrashClouds(colors.back, 3.2, 0.72);
    drawCrashClouds(colors.foam, 0, 1);

    context.restore();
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
    curl: CurlGeometry | null,
    colors: TideColors,
    height: number
  ): void {
    context.strokeStyle = colors.foam;
    context.lineWidth = 1.6;
    for (const [share, alpha] of [
      [0.2, 0.3],
      [0.45, 0.16],
    ]) {
      context.globalAlpha = alpha;
      context.beginPath();
      if (curl) {
        // Keep the sheen flowing smoothly behind the curl instead of following the un-curled cliff.
        trace(
          context,
          points
            .slice(0, curl.backIndex + 1)
            .map(({ x, y, foam }) => ({ x, y: y + (height - y) * share, foam }))
        );
        const endY = curl.toeY + (height - curl.toeY) * share;
        const startY = curl.backY + (height - curl.backY) * share;
        const spanX = curl.toeX - curl.backX;
        context.bezierCurveTo(
          curl.backX + spanX * 0.45,
          startY,
          curl.backX + spanX * 0.55,
          endY,
          curl.toeX,
          endY
        );
        for (let i = curl.toeIndex + 1; i < points.length; i++) {
          const { x, y } = points[i];
          context.lineTo(x, y + (height - y) * share);
        }
      } else {
        trace(
          context,
          points.map(({ x, y, foam }) => ({ x, y: y + (height - y) * share, foam }))
        );
      }
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  /** Connected, organic whitewater foam sheet & lace webbing clipped inside the wave body. */
  private paintFoamBody(
    context: CanvasRenderingContext2D,
    points: Point[],
    curl: CurlGeometry | null,
    colors: TideColors,
    strength: number,
    seconds: number
  ): void {
    context.save();
    context.fillStyle = colors.foam;

    // Fade the flat-surface blanket out gently as curl deepens (zero sudden hole at onset).
    const curlWeight = curl ? smoothstep(curl.curl / 0.45) : 0;
    const curlFade = (x: number) => {
      if (!curl || curlWeight <= 0.001) return 1;
      if (x <= curl.backX - 18) return 1;
      if (x >= curl.toeX) return 1;
      const base = x < curl.backX + 18 ? smoothstep((curl.backX + 18 - x) / 36) : 0;
      return 1 - (1 - base) * curlWeight;
    };

    // 1. Solid undulating whitewater blanket hanging down from the surface line (no polka dots).
    context.globalAlpha = 0.86 * strength;
    context.beginPath();
    points.forEach(({ x, y }, i) => (i === 0 ? context.moveTo(x, y - 2) : context.lineTo(x, y - 2)));
    for (let i = points.length - 1; i >= 0; i--) {
      const { x, y, foam } = points[i];
      const f = foam * curlFade(x);
      const wobble =
        Math.sin(x * 0.08 + seconds * 3.4) * 4.5 +
        Math.sin(x * 0.19 - seconds * 2.4) * 2.6;
      const thickness = f > 0.04 ? Math.max(0, f * 34 + wobble * f) : 0;
      context.lineTo(x, y + thickness);
    }
    context.closePath();
    context.fill();

    // 2. Lacy secondary translucent foam apron pulling deeper down the turbulent face.
    context.globalAlpha = 0.34 * strength;
    context.beginPath();
    points.forEach(({ x, y }, i) => (i === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
    for (let i = points.length - 1; i >= 0; i--) {
      const { x, y, foam } = points[i];
      const f = foam * curlFade(x);
      const wobble =
        Math.sin(x * 0.055 - seconds * 2.6) * 8 +
        Math.cos(x * 0.14 + seconds * 2.1) * 5;
      const depth = f > 0.06 ? Math.max(0, f * 72 + wobble * f) : 0;
      context.lineTo(x, y + depth);
    }
    context.closePath();
    context.fill();

    // 3. Fine sea-lace streaks & tiny bubbles inside the turbulent apron.
    points.forEach(({ x, y, foam }, index) => {
      const f = foam * curlFade(x);
      if (f < 0.14 || index % 2 !== 0) return;
      const specks = Math.ceil(f * 4);
      for (let s = 0; s < specks; s++) {
        const seed = index * 7 + s;
        const depth = (0.15 + grain(seed) * 0.85) * f * 80;
        const sway = Math.sin(seconds * 3.5 + seed) * 1.4;
        const r = 1.2 + grain(seed + 0.5) * 4 * f;
        context.globalAlpha = clamp(f * 0.9, 0, 0.72) * (1 - depth / 110) * strength;
        context.beginPath();
        context.arc(x + (grain(seed + 0.3) - 0.5) * 12 + sway, y + depth, r, 0, Math.PI * 2);
        context.fill();
      }
    });

    context.restore();
  }

  /** Crisp bright white ridge tracing the wave surface outside the curled lip. */
  private paintFoamCrest(
    context: CanvasRenderingContext2D,
    points: Point[],
    curl: CurlGeometry | null,
    colors: TideColors,
    strength: number,
    seconds: number
  ): void {
    context.save();
    context.strokeStyle = colors.foam;
    context.fillStyle = colors.foam;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 3.5;
    context.beginPath();
    if (curl) {
      trace(context, points.slice(0, curl.backIndex + 1));
      context.stroke();
      context.beginPath();
      trace(context, points.slice(curl.toeIndex));
      context.stroke();
    } else {
      trace(context, points);
      context.stroke();
    }

    // Small organic scalloped foam bumps along foamy flat/washback sections.
    for (let i = 0; i < points.length; i += 2) {
      if (curl && i >= curl.backIndex && i <= curl.toeIndex) continue;
      const { x, y, foam } = points[i];
      if (foam < 0.08) continue;
      const r = 2 + foam * 6.5 * (0.65 + 0.5 * grain(i * 2.7)) + Math.sin(seconds * 3.8 + i) * 0.5;
      context.globalAlpha = clamp(foam * 1.4, 0, 0.94) * strength;
      context.beginPath();
      context.arc(x, y - r * 0.14, Math.max(1, r), 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  private paintDrops(
    context: CanvasRenderingContext2D,
    water: TideWater,
    size: TideSize,
    colors: TideColors,
    strength: number
  ): void {
    const scale = levelScale(size);
    context.lineCap = "round";
    for (const drop of water.drops) {
      const x = drop.x * size.width;
      const y = size.height - REST_DEPTH - drop.y * scale;
      // Blend water-tinted streaks with crisp white bursts so spray reads clearly on both themes.
      const isWaterArc = drop.size > 0.72;
      context.strokeStyle = isWaterArc ? colors.front : colors.foam;
      context.globalAlpha = (isWaterArc ? 0.82 : 0.95) * strength;
      context.lineWidth = drop.size * clamp(scale / 88, 2.0, 4.8);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(
        x - drop.vx * size.width * 0.013,
        y + drop.vy * scale * 0.013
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

const traceCurlBody = (
  context: CanvasRenderingContext2D,
  points: readonly Point[],
  c: CurlGeometry,
  size: TideSize
) => {
  for (let i = 0; i <= c.backIndex; i++) {
    const { x, y } = points[i];
    if (i === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.lineTo(c.backX, c.backY);
  context.bezierCurveTo(c.arch.cx1, c.arch.cy1, c.arch.cx2, c.arch.cy2, c.arch.x1, c.arch.y1);
  context.bezierCurveTo(c.hook.cx1, c.hook.cy1, c.hook.cx2, c.hook.cy2, c.hook.x1, c.hook.y1);
  context.bezierCurveTo(
    c.throat.cx1,
    c.throat.cy1,
    c.throat.cx2,
    c.throat.cy2,
    c.throat.x1,
    c.throat.y1
  );
  context.bezierCurveTo(c.face.cx1, c.face.cy1, c.face.cx2, c.face.cy2, c.face.x1, c.face.y1);
  for (let i = c.toeIndex; i < points.length; i++) {
    context.lineTo(points[i].x, points[i].y);
  }
  if (c.toeIndex >= points.length) {
    context.lineTo(size.width, c.face.y1);
  }
};
