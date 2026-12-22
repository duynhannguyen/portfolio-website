import { useEffect, useRef, useState } from "react";
import Companion from "./Companion";
import "./ContactCompanion.css";

/** The companion stops typing this long after the visitor's last change. */
const TYPING_REST_MS = 900;
/**
 * Changes closer together than this are one key: a Vietnamese keyboard tool adds an accent
 * by deleting the letter and typing the new one at once.
 */
const SAME_KEY_MS = 25;

type ContactCompanionProps = {
  /** The text typed so far; each change is one tap on the companion's keyboard. */
  typed: string;
  /** The last send failed: the companion stays in its shell while the error shows. */
  failed: boolean;
};

/** The companion that stands on the message preview and types what the visitor types. */
const ContactCompanion = ({ typed, failed }: ContactCompanionProps) => {
  const [isTyping, setIsTyping] = useState(false);
  const [taps, setTaps] = useState(0);
  const lastTyped = useRef(typed);
  const lastTapAt = useRef(-Infinity);

  useEffect(() => {
    if (lastTyped.current === typed) return;
    lastTyped.current = typed;
    setIsTyping(true);
    const now = performance.now();
    if (now - lastTapAt.current >= SAME_KEY_MS) setTaps((count) => count + 1);
    lastTapAt.current = now;
  }, [typed]);

  useEffect(() => {
    if (!isTyping) return;
    const timer = window.setTimeout(() => setIsTyping(false), TYPING_REST_MS);
    return () => window.clearTimeout(timer);
  }, [isTyping, typed]);

  const activeMood = isTyping ? "type" : "idle";

  return (
    <span className="contact-companion">
      <Companion
        mood={failed ? "hide" : activeMood}
        tap={isTyping && !failed ? (taps % 2 ? "left" : "right") : undefined}
      />
    </span>
  );
};

export default ContactCompanion;
