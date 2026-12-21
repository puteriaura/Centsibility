import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { PennyMascot, type PennyState } from "@/components/PennyMascot";
import { pickJoke } from "../../supabase/functions/_shared/penny-jokes";
import { useTheme } from "@/lib/theme";
import { sfx } from "@/lib/sounds";

/** Short, kind lines. Never about balances, amounts or faith. */
export const PENNY_BUDDY_LINES: readonly string[] = [
  "Small steps add up. You are doing great!",
  "Tap Missions to try a quest today.",
  "Good questions make good savers. Ask me anything!",
  "Waiting for something you want is a super power.",
  "Check in a little every day. It becomes a habit!",
  "Need a hand? Tap me, then ask Penny.",
  "Every quest you finish makes you stronger.",
];

const FIRST_MS: [number, number] = [4000, 8000];
const REPEAT_MS: [number, number] = [25000, 40000];
const SHOW_MS = 4000;
const MAX_PER_VISIT = 4;
const between = ([a, b]: [number, number]) => a + Math.random() * (b - a);

export function nextBuddyLine(ageGroup: string | null | undefined, random: () => number = Math.random): string {
  // About one line in three is a meme joke, always with its "Just kidding!" correction.
  if (random() < 0.34) return pickJoke(ageGroup, random).text;
  return PENNY_BUDDY_LINES[Math.min(PENNY_BUDDY_LINES.length - 1, Math.floor(random() * PENNY_BUDDY_LINES.length))];
}

/** The walking Penny on the child's home: an occasional speech bubble, and a wiggle when tapped. */
export function PennyBuddy({ state, size = 44, ageGroup }: { state: PennyState; size?: number; ageGroup?: string | null }) {
  const { reduced } = useTheme();
  const controls = useAnimationControls();
  const [line, setLine] = useState<string | null>(null);
  const shown = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const btnRef = useRef<HTMLButtonElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  // The bubble hangs from the row's right edge; point its tail at Penny, wherever Speak ends up.
  useLayoutEffect(() => {
    const live = liveRef.current, btn = btnRef.current;
    if (!line || !live || !btn) return;
    const b = btn.getBoundingClientRect();
    live.style.setProperty("--tail-right", `${Math.round(live.getBoundingClientRect().right - (b.left + b.width / 2) - 6)}px`);
  }, [line]);

  const show = useCallback(() => {
    setLine(nextBuddyLine(ageGroup));
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setLine(null), SHOW_MS);
  }, [ageGroup]);

  useEffect(() => {
    const schedule = (ms: number) => {
      nextTimer.current = setTimeout(() => {
        if (document.visibilityState === "visible") {
          shown.current += 1;
          show();
          if (!reduced) void controls.start({ y: [0, -6, 0], transition: { duration: 0.45 } });
        }
        if (shown.current < MAX_PER_VISIT) schedule(between(REPEAT_MS));
      }, ms);
    };
    schedule(between(FIRST_MS));
    return () => {
      clearTimeout(nextTimer.current);
      clearTimeout(hideTimer.current);
    };
  }, [show, reduced, controls]);

  const onTap = () => {
    sfx.pop();
    show();
    if (!reduced) void controls.start({ rotate: [0, -10, 10, -6, 0], scale: [1, 1.08, 1], transition: { duration: 0.5 } });
  };

  return (
    <div className="penny-buddy">
      <button ref={btnRef} type="button" className="penny-buddy__btn" aria-label="Penny says hi. Tap for a tip" onClick={onTap}>
        <motion.span animate={controls} style={{ display: "inline-flex" }}>
          <PennyMascot state={state} size={size} />
        </motion.span>
      </button>
      <div ref={liveRef} className="penny-buddy__live" role="status" aria-live="polite">
        {line && (
          <motion.p
            key={line}
            className="penny-buddy__bubble"
            initial={{ opacity: 0, y: reduced ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0.12 : 0.22 }}
          >
            {line}
          </motion.p>
        )}
      </div>
    </div>
  );
}
