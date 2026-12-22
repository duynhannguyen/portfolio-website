import { useEffect, useRef, useState } from "react";
import HermitCrab from "./HermitCrab";
import "./ProjectCrab.css";

/** How long each reaction plays; HermitCrab.css reads the same value as --act-ms. */
const REACTION_MS = { duck: 1200, glance: 1400 } as const;

type Reaction = { mood: keyof typeof REACTION_MS; id: number };

type ProjectCrabProps = {
  projectName: string;
  /** Which screenshot is shown; a change makes the crab look down at it. */
  shot: string;
  /** True while the crab stands at the Live Demo button instead (see ProjectSummary). */
  away: boolean;
  /** Comes out of its shell when it first appears, for a panel that has just opened. */
  emerges?: boolean;
};

/** The hermit crab that stands on a project's browser frame and reacts to the visitor. */
const ProjectCrab = ({ projectName, shot, away, emerges = false }: ProjectCrabProps) => {
  const [reaction, setReaction] = useState<Reaction | null>(
    emerges ? { mood: "duck", id: 1 } : null
  );
  const shown = useRef({ projectName, shot });

  useEffect(() => {
    const before = shown.current;
    shown.current = { projectName, shot };
    const react = (mood: Reaction["mood"]) =>
      setReaction((last) => ({ mood, id: (last?.id ?? 1) + 1 }));
    // A new project also resets the screenshot, so it is checked first.
    if (before.projectName !== projectName) react("duck");
    else if (before.shot !== shot) react("glance");
  }, [projectName, shot]);

  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(null), REACTION_MS[reaction.mood]);
    return () => window.clearTimeout(timer);
  }, [reaction]);

  return (
    <span className="project-crab" data-away={away}>
      {/* A new key restarts the animation when the visitor clicks through quickly. */}
      <HermitCrab
        key={reaction?.id ?? 0}
        mood={reaction?.mood ?? "idle"}
        reactionMs={reaction ? REACTION_MS[reaction.mood] : undefined}
      />
    </span>
  );
};

export default ProjectCrab;
