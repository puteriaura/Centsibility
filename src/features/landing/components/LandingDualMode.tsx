import { Link } from "@tanstack/react-router";
import { AppIcon } from "@/components/ui/app-icon";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";

export function LandingDualMode() {
  const [lang] = useLang();
  const copy = getLandingCopy(lang);
  return (
    <section
      id="views"
      className="landing-section landing-wrap"
      aria-labelledby="family-title"
    >
      <div className="landing-section-intro">
        <span className="landing-kicker">{copy.familyKicker}</span>
        <h2 id="family-title">{copy.familyTitle}</h2>
      </div>
      <div className="landing-family-views">
        <article className="landing-family-view">
          <span className="landing-view-label">{copy.familyKidLabel}</span>
          <h3>{copy.familyKidQuote}</h3>
          <ul>
            {copy.familyKidBullets.map((text) => (
              <li key={text}>
                <AppIcon name="check" size={20} />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <Link className="landing-link" to="/kid-login">
            {copy.heroSecondary}
            <AppIcon name="chevron" size={18} />
          </Link>
        </article>
        <article className="landing-family-view">
          <span className="landing-view-label">{copy.familyParentLabel}</span>
          <h3>{copy.familyParentQuote}</h3>
          <ul>
            {copy.familyParentBullets.map((text) => (
              <li key={text}>
                <AppIcon name="check" size={20} />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <Link className="landing-link" to="/login">
            {copy.navParentSignIn}
            <AppIcon name="chevron" size={18} />
          </Link>
        </article>
      </div>
    </section>
  );
}
