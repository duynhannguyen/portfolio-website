import { useCallback, useLayoutEffect, useRef, useState } from "react";
import "./FadeImage.css";

type FadeImageProps = {
  src: string;
  alt: string;
  loading?: "lazy" | "eager";
};

type Layer = { id: number; src: string };
type LayerState = { layers: Layer[]; nextId: number };
type Phase = "pending" | "fade" | "instant";

/** A first image that loads this soon after mounting is treated as a cache hit. */
const CACHE_HIT_MS = 80;

/** More than this many unfinished images are never stacked: the oldest are dropped. */
const MAX_LAYERS = 3;

type FadeLayerProps = {
  id: number;
  src: string;
  alt: string;
  loading?: "lazy" | "eager";
  /** Only the newest image is content; the ones it fades over are decoration. */
  isTop: boolean;
  /** The very first image has nothing beneath it, so a cached one needs no fade. */
  isFirst: boolean;
  /** Called once the image is fully visible and nothing underneath it shows any more. */
  onSettled: (id: number) => void;
};

const FadeLayer = ({ id, src, alt, loading, isTop, isFirst, onSettled }: FadeLayerProps) => {
  const ref = useRef<HTMLImageElement>(null);
  const [phase, setPhase] = useState<Phase>("pending");

  // Already in the cache by the time it mounts: show it at once instead of waiting for
  // a load event that may have fired already. A later image still fades over its
  // predecessor, so a project switch always reads as a crossfade.
  const mountedAt = useRef(0);
  useLayoutEffect(() => {
    mountedAt.current = performance.now();
    if (!ref.current?.complete) return;
    if (isFirst) {
      setPhase("instant");
      onSettled(id);
    } else {
      setPhase("fade");
    }
  }, [id, isFirst, onSettled]);

  // A broken image is shown as it is (alt text) rather than left transparent.
  const reveal = (next: Phase) => {
    setPhase((current) => (current === "pending" ? next : current));
    if (next === "instant") onSettled(id);
  };

  return (
    <img
      ref={ref}
      className="fade-image__img"
      data-phase={phase}
      src={src}
      alt={isTop ? alt : ""}
      aria-hidden={isTop ? undefined : true}
      loading={loading}
      decoding="async"
      onLoad={() =>
        // A first image that arrives within a few frames came from the cache (a cache
        // hit can still report `complete` late): there was no placeholder to fade from.
        reveal(isFirst && performance.now() - mountedAt.current < CACHE_HIT_MS ? "instant" : "fade")
      }
      onError={() => reveal("instant")}
      onAnimationEnd={() => onSettled(id)}
    />
  );
};

/**
 * An image that fades in once it has loaded, and crossfades from the previous image
 * when `src` changes. It fills its parent, which must be positioned and keep its own
 * aspect ratio, so nothing shifts while images load or swap.
 */
const FadeImage = ({ src, alt, loading }: FadeImageProps) => {
  const [{ layers }, setState] = useState<LayerState>(() => ({
    layers: [{ id: 0, src }],
    nextId: 1,
  }));

  const top = layers[layers.length - 1];
  if (top.src !== src) {
    setState((current) => ({
      layers: [...current.layers, { id: current.nextId, src }].slice(-MAX_LAYERS),
      nextId: current.nextId + 1,
    }));
  }

  // Once an image is fully in, everything underneath it is hidden for good: drop it.
  const settle = useCallback(
    (id: number) =>
      setState((current) => {
        const index = current.layers.findIndex((layer) => layer.id === id);
        return index > 0 ? { ...current, layers: current.layers.slice(index) } : current;
      }),
    []
  );

  return (
    <span className="fade-image">
      {layers.map((layer, index) => {
        const isTop = index === layers.length - 1;
        return (
          <FadeLayer
            key={layer.id}
            id={layer.id}
            src={layer.src}
            alt={alt}
            loading={loading}
            isTop={isTop}
            isFirst={layer.id === 0}
            onSettled={settle}
          />
        );
      })}
    </span>
  );
};

export default FadeImage;
