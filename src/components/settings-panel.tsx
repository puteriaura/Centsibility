import { useEffect, useRef, type ReactNode } from "react";

/**
 * Opens directly under the settings row that controls it. On mount it takes
 * focus and scrolls itself into view, so the person who tapped the row lands on
 * the content instead of having to look for it.
 */
export function SettingsPanel({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const reduce = document.documentElement.dataset.motion === "reduced" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    // Bring the row and its panel to the top together, so the row that was tapped stays visible.
    (el.previousElementSibling ?? el).scrollIntoView?.({ block: "start", behavior: reduce ? "auto" : "smooth" });
  }, []);
  return (
    <div
      ref={ref}
      id={id}
      role="region"
      aria-label={label}
      tabIndex={-1}
      className="settings-panel is-open"
    >
      {children}
    </div>
  );
}
