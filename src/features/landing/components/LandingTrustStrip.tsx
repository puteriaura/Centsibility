import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";

export function LandingTrustStrip() {
  const [lang] = useLang();
  const copy = getLandingCopy(lang);
  return (
    <section className="landing-facts" aria-label="Quick facts">
      <div className="landing-wrap landing-facts-inner">
        <p className="landing-fact">
          <b>{copy.trust1Title}</b>
          <span>{copy.trust1Body}</span>
        </p>
        <p className="landing-fact">
          <b>{copy.trust2Title}</b>
          <span>{copy.trust2Body}</span>
        </p>
        <p className="landing-fact">
          <b>{copy.trust3Title}</b>
          <span>{copy.trust3Body}</span>
        </p>
      </div>
    </section>
  );
}
