import { describe, expect, it } from "vitest";
import { TIDE_DURATION_S, TideWater, floatHomes } from "../components/welcomePage/tide";

const FRAME_S = 1 / 60;
const GAP = 0.03;
const MARGIN = 0.015;

const crestOf = (water: TideWater) => {
  let crest = 0;
  water.level.forEach((level, i) => {
    if (level > water.level[crest]) crest = i;
  });
  return { x: crest / water.level.length, height: water.level[crest] };
};

/** Runs a whole tide and calls `visit` after every frame. */
const run = (visit: (water: TideWater) => void) => {
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const water = new TideWater(6, random);
  while (water.time < TIDE_DURATION_S) {
    water.advance(FRAME_S, GAP, MARGIN);
    visit(water);
  }
  return water;
};

const crestsAt = (times: number[]) => {
  const crests: ReturnType<typeof crestOf>[] = [];
  run((water) => {
    if (crests.length < times.length && water.time >= times[crests.length]) {
      crests.push(crestOf(water));
    }
  });
  return crests;
};

describe("welcome tide simulation", () => {
  it("sends one wave from left to right that grows on the way", () => {
    const crests = crestsAt([0.8, 1.6, 2.4]);
    for (let i = 1; i < crests.length; i++) {
      expect(crests[i].x).toBeGreaterThan(crests[i - 1].x);
      expect(crests[i].height).toBeGreaterThan(crests[i - 1].height);
    }
  });

  it("piles up against the right wall, then washes back to the left, shrinking", () => {
    let wall = 0;
    run((water) => {
      wall = Math.max(wall, water.level[water.level.length - 1]);
    });
    const [incoming, ...back] = crestsAt([2.6, 4.4, 4.8, 5.2]);
    expect(wall).toBeGreaterThan(incoming.height * 1.4);
    for (let i = 1; i < back.length; i++) {
      expect(back[i].x).toBeLessThan(back[i - 1].x);
      expect(back[i].height).toBeLessThan(back[i - 1].height);
    }
  });

  it("peaks wallImpact and wall foam when the bore hits the right wall, then settles", () => {
    let peakImpact = 0;
    let peakWallFoam = 0;
    const water = run((current) => {
      peakImpact = Math.max(peakImpact, current.wallImpact);
      peakWallFoam = Math.max(peakWallFoam, current.foam[current.foam.length - 1]);
    });
    expect(peakImpact).toBeGreaterThan(0.8);
    expect(peakWallFoam).toBeGreaterThan(0.8);
    expect(water.wallImpact).toBeLessThan(0.05);
  });

  it("throws spray, stays finite, and is nearly still when it ends", () => {
    let drops = 0;
    const water = run(({ drops: airborne, level }) => {
      drops = Math.max(drops, airborne.length);
      expect(level.every(Number.isFinite)).toBe(true);
    });
    expect(drops).toBeGreaterThan(20);
    expect(water.drops).toHaveLength(0);
    expect(water.calm).toBe(0);
    expect(Math.max(...water.level.map(Math.abs))).toBeLessThan(0.1);
  });

  it("carries the floats to the right without letting them overlap or leave", () => {
    const homes = floatHomes(6);
    let pushed = 0;
    run(({ floats }) => {
      pushed = Math.max(pushed, floats[3].x - homes[3]);
      floats.forEach(({ x }, i) => {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(1);
        if (i > 0) expect(x - floats[i - 1].x).toBeGreaterThan(GAP * 0.99);
      });
    });
    expect(pushed).toBeGreaterThan(0.15);
  });

  it("keeps the floats inside a pane too narrow for their usual spacing", () => {
    const water = new TideWater(6);
    while (water.time < 4) water.advance(FRAME_S, 0.19, 0.105);
    for (const { x } of water.floats) {
      expect(x).toBeGreaterThanOrEqual(0.104);
      expect(x).toBeLessThanOrEqual(0.896);
    }
  });

  it("runs the same at 20 and 144 frames per second", () => {
    const wallAt = (fps: number) => {
      const water = new TideWater(6);
      let highest = 0;
      while (water.time < 4) {
        water.advance(1 / fps, GAP, MARGIN);
        highest = Math.max(highest, water.level[water.level.length - 1]);
      }
      return highest;
    };
    expect(wallAt(20)).toBeCloseTo(wallAt(144), 1);
  });
});
