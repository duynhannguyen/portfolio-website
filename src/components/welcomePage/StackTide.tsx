import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { IconType } from "react-icons";
import {
  SiNestjs,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import { MY_LIFE_CODE_DATA } from "../../constants/constants";
import { TIDE_DURATION_S, TideWater } from "./tide";
import { TidePainter, levelScale, surfaceAt, toPx, type TideColors, type TideSize } from "./tidePainter";
import "./StackTide.css";

const CORE_STACK = MY_LIFE_CODE_DATA.coreStack;

/** Typed by the core stack: a technology added there needs an icon here to compile. */
const STACK_ICONS: Record<(typeof CORE_STACK)[number], IconType> = {
  React: SiReact,
  TypeScript: SiTypescript,
  "Next.js": SiNextdotjs,
  "Tailwind CSS": SiTailwindcss,
  NestJS: SiNestjs,
  PostgreSQL: SiPostgresql,
};

const ICON_RADIUS = { wide: 24, narrow: 17 };
const NARROW_WIDTH = 720;
/** How long the water takes to settle when the visitor stops the tide. */
const STOP_S = 0.8;
/** Sharp enough on a high-density screen without painting 9 times the pixels. */
const MAX_PIXEL_RATIO = 2;

const readColors = (element: Element): TideColors => {
  const style = getComputedStyle(element);
  const token = (name: string) => style.getPropertyValue(`--tide-${name}`).trim();
  return {
    front: token("front"),
    deep: token("deep"),
    back: token("back"),
    foam: token("foam"),
  };
};

const iconRadius = ({ width }: TideSize) =>
  width <= NARROW_WIDTH ? ICON_RADIUS.narrow : ICON_RADIUS.wide;

type StackTideProps = {
  /** True runs the tide from its start; false shows the water at rest. */
  playing: boolean;
  /** Runs when the wave sets off, which can be later than `playing` (see `floorRef`). */
  onStart: () => void;
  onEnd: () => void;
  /** Marks the foot of the view: the tide waits until it is on screen. */
  floorRef: RefObject<HTMLElement>;
};

/**
 * Decorative water at the foot of the Welcome view. One wave enters on the left, grows as
 * it crosses, breaks against the right wall and washes back, and the core stack's icons
 * drift with it. The water is simulated (tide.ts) and painted on a canvas
 * (tidePainter.ts); frames bypass React.
 */
const StackTide = ({ playing, onStart, onEnd, floorRef }: StackTideProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const iconsRef = useRef<SVGGElement>(null);
  const scene = useRef({
    water: new TideWater(CORE_STACK.length),
    painter: new TidePainter(),
    size: { width: 0, height: 0 } as TideSize,
    colors: null as TideColors | null,
    strength: 0,
  });
  const onStartRef = useRef(onStart);
  const onEndRef = useRef(onEnd);

  const draw = useRef(() => {
    const { water, painter, size, colors, strength } = scene.current;
    const context = colors && size.width > 0 ? canvasRef.current?.getContext("2d") : null;
    if (!context || !colors) return;
    painter.paint(context, water, size, colors, strength);

    const radius = iconRadius(size);
    const scale = levelScale(size);
    Array.from(iconsRef.current?.children ?? []).forEach((icon, index) => {
      const { home, x, level } = water.floats[index];
      const share = home + (x - home) * strength;
      const reach = 14 / size.width;
      const slope =
        (surfaceAt(water, share + reach, size, strength) -
          surfaceAt(water, share - reach, size, strength)) /
        28;
      const tilt = Math.atan(slope) * (180 / Math.PI) * 0.4;
      // The float's own level lags the water, so a passing crest lifts it, not snaps it.
      const y =
        surfaceAt(water, share, size, strength) +
        toPx(water.levelAt(share) * strength, scale) -
        toPx(level * strength, scale) -
        radius * 0.5;
      icon.setAttribute(
        "transform",
        `translate(${(share * size.width).toFixed(1)} ${y.toFixed(1)}) ` +
          `rotate(${tilt.toFixed(1)}) scale(${radius / ICON_RADIUS.wide})`
      );
    });
  });

  useLayoutEffect(() => {
    onStartRef.current = onStart;
    onEndRef.current = onEnd;
  });

  // Size and theme: the canvas has to be told about both.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const size = { width: root.clientWidth, height: root.clientHeight };
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      canvas.width = Math.round(size.width * ratio);
      canvas.height = Math.round(size.height * ratio);
      canvas.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
      scene.current.size = size;
      draw.current();
    };
    const recolor = () => {
      scene.current.colors = readColors(root);
      draw.current();
    };
    recolor();
    measure();
    const resizes = new ResizeObserver(measure);
    resizes.observe(root);
    const themes = new MutationObserver(recolor);
    themes.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => {
      resizes.disconnect();
      themes.disconnect();
    };
  }, []);

  useEffect(() => {
    const current = scene.current;
    let frame = 0;
    let last: number | undefined;
    const elapsed = (now: number) => {
      const seconds = last === undefined ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      return seconds;
    };
    const advance = (seconds: number) => {
      const { width } = current.size;
      // A hidden pane has no width to measure the icons' spacing against.
      if (width === 0) return;
      const radius = iconRadius(current.size);
      current.water.advance(seconds, (radius * 2 + 4) / width, (radius + 4) / width);
      current.painter.remember(current.water);
    };

    if (!playing) {
      const settle = (now: number) => {
        const seconds = elapsed(now);
        current.strength = Math.max(0, current.strength - seconds / STOP_S);
        advance(seconds);
        draw.current();
        if (current.strength > 0) frame = requestAnimationFrame(settle);
      };
      if (current.strength > 0) frame = requestAnimationFrame(settle);
      return () => cancelAnimationFrame(frame);
    }

    const step = (now: number) => {
      advance(elapsed(now));
      current.strength = current.water.calm;
      draw.current();
      if (current.water.time < TIDE_DURATION_S) frame = requestAnimationFrame(step);
      else onEndRef.current();
    };
    const run = () => {
      current.water = new TideWater(CORE_STACK.length);
      current.painter.forget();
      onStartRef.current();
      frame = requestAnimationFrame(step);
    };

    // On a phone the water is below the fold: start when the visitor scrolls to it.
    const floor = floorRef.current;
    if (!floor || typeof IntersectionObserver === "undefined") {
      run();
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      run();
    });
    observer.observe(floor);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [playing, floorRef]);

  return (
    <div ref={rootRef} className="stack-tide" aria-hidden="true">
      <canvas ref={canvasRef} className="stack-tide__water" />
      <svg className="stack-tide__floats" focusable="false">
        <g ref={iconsRef}>
          {CORE_STACK.map((tech) => {
            const Icon = STACK_ICONS[tech];
            return (
              <g key={tech} data-tech={tech}>
                <circle className="stack-tide__buoy" r={ICON_RADIUS.wide} />
                <Icon className="stack-tide__icon" x={-13} y={-13} size={26} />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default StackTide;
