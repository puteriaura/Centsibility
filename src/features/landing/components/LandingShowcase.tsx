import { useRef, useState } from "react";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";
import { LandingPhone } from "./LandingPhone";

export function LandingShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [lang] = useLang();
  const copy = getLandingCopy(lang);

  const screens = [
    { id: "home", title: copy.showcaseHome, variant: "home" as const },
    { id: "insights", title: copy.showcaseInsights, variant: "insights" as const },
    { id: "practice", title: copy.showcasePractice, variant: "practice" as const },
  ];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % screens.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + screens.length) % screens.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = screens.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    setActiveIndex(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <section
      id="app"
      className="landing-section landing-showcase"
      aria-labelledby="showcase-title"
    >
      <div className="landing-wrap">
        <div className="landing-section-intro">
          <span className="landing-kicker">{copy.showcaseKicker}</span>
          <h2 id="showcase-title">{copy.showcaseTitle}</h2>
          <p>{copy.showcaseBody}</p>
        </div>
        <div
          className="landing-showcase-tabs"
          role="tablist"
          aria-label={copy.showcaseTablistAria}
        >
          {screens.map((screen, i) => {
            const selected = activeIndex === i;
            return (
              <button
                key={screen.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`showcase-tab-${screen.id}`}
                aria-selected={selected}
                aria-controls={`showcase-panel-${screen.id}`}
                tabIndex={selected ? 0 : -1}
                className={selected ? "is-active" : undefined}
                onClick={() => setActiveIndex(i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
              >
                {screen.title}
              </button>
            );
          })}
        </div>
        <div className="landing-phones" aria-label={copy.showcasePreviewAria}>
          {screens.map((screen, i) => (
            <figure
              key={screen.id}
              id={`showcase-panel-${screen.id}`}
              role="tabpanel"
              aria-labelledby={`showcase-tab-${screen.id}`}
              className={activeIndex === i ? "is-active" : undefined}
            >
              <div className="landing-phone-frame">
                <div className="landing-phone-scale">
                  <LandingPhone variant={screen.variant} />
                </div>
              </div>
              <figcaption>{screen.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
