import { useEffect, useState } from "react";
import { COMPANION_LIST, COMPANION_COPY } from "../../constants/constants";
import type { CompanionId } from "../../constants/constants";
import { useCompanion } from "../../hooks/useCompanion";
import Companion from "./Companion";
import { COMPANION_FIGURES } from "./figures";
import "./CompanionPicker.css";

/** A companion that has just been chosen waves for this long, and then plays its first act. */
const GREETING_MS = 3500;

/** The Companion sidebar: one radio row per companion. The page follows the choice at once. */
const CompanionPicker = () => {
  const { companion, setCompanion } = useCompanion();
  // Only a companion that has just been chosen moves; the others sit still.
  const [chosen, setChosen] = useState<{ id: CompanionId; step: "wave" | "act" } | null>(null);

  useEffect(() => {
    if (!chosen) return;
    const isWaving = chosen.step === "wave";
    const timer = window.setTimeout(
      () => setChosen(isWaving ? { id: chosen.id, step: "act" } : null),
      isWaving ? GREETING_MS : COMPANION_FIGURES[chosen.id].acts[0].ms,
    );
    return () => window.clearTimeout(timer);
  }, [chosen]);

  const stepOf = (id: CompanionId) => (chosen?.id === id ? chosen.step : null);

  return (
    <fieldset className="companion-picker">
      <legend className="companion-picker__legend">{COMPANION_COPY.legend}</legend>
      {COMPANION_LIST.map(({ id, name, trait }) => (
        <label key={id} className="companion-picker__row">
          <input
            type="radio"
            className="companion-picker__radio"
            name="companion"
            value={id}
            checked={id === companion}
            aria-describedby={`companion-trait-${id}`}
            aria-label={name}
            onChange={() => {
              setCompanion(id);
              setChosen({ id, step: "wave" });
            }}
          />
          <Companion
            who={id}
            mood={stepOf(id) === "wave" ? "wave" : "still"}
            act={stepOf(id) === "act" ? COMPANION_FIGURES[id].acts[0] : undefined}
          />
          <span className="companion-picker__text">
            <span className="companion-picker__name">{name}</span>
            <span className="companion-picker__trait" id={`companion-trait-${id}`}>
              {trait}
            </span>
          </span>
        </label>
      ))}
      <p className="companion-picker__hint">{COMPANION_COPY.hint}</p>
    </fieldset>
  );
};

export default CompanionPicker;
