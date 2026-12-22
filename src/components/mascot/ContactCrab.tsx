import { useEffect, useRef, useState } from "react";
import HermitCrab from "./HermitCrab";
import "./ContactCrab.css";

/** The crab stops typing this long after the visitor's last change. */
const TYPING_REST_MS = 900;

type ContactCrabProps = {
  /** The text typed so far; while it changes, the crab types along. */
  typed: string;
  /** The last send failed: the crab stays in its shell while the error shows. */
  failed: boolean;
};

/** The hermit crab that stands on the message preview and types what the visitor types. */
const ContactCrab = ({ typed, failed }: ContactCrabProps) => {
  const [isTyping, setIsTyping] = useState(false);
  const lastTyped = useRef(typed);

  useEffect(() => {
    if (lastTyped.current === typed) return;
    lastTyped.current = typed;
    setIsTyping(true);
  }, [typed]);

  useEffect(() => {
    if (!isTyping) return;
    const timer = window.setTimeout(() => setIsTyping(false), TYPING_REST_MS);
    return () => window.clearTimeout(timer);
  }, [isTyping, typed]);

  const activeMood = isTyping ? "type" : "idle";

  return (
    <span className="contact-crab">
      <HermitCrab mood={failed ? "hide" : activeMood} />
    </span>
  );
};

export default ContactCrab;
