import { useEffect, useRef, useState } from "react";
import Companion from "./Companion";
import "./ProjectCompanion.css";

/** How long each reaction plays; Companion.css reads the same value as --act-ms. */
const REACTION_MS = { duck: 1200, glance: 1400 } as const;

type Reaction = { mood: keyof typeof REACTION_MS; id: number };

type ProjectCompanionProps = {
  projectName: string;
  /** Which screenshot is shown; a change makes the companion look down at it. */
  shot: string;
  /** True while the companion stands at the Live Demo button instead (see ProjectSummary). */
  away: boolean;
  /** Comes out of its shell when it first appears, for a panel that has just opened. */
  emerges?: boolean;
};

/** The companion that stands on a project's browser frame and reacts to the visitor. */
const ProjectCompanion = ({ projectName, shot, away, emerges = false }: ProjectCompanionProps) => {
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
    <span className="project-companion" data-away={away}>
      {/* A new key restarts the animation when the visitor clicks through quickly. */}
      <Companion
        key={reaction?.id ?? 0}
        mood={reaction?.mood ?? "idle"}
        reactionMs={reaction ? REACTION_MS[reaction.mood] : undefined}
      />
    </span>
  );
};

export default ProjectCompanion;
