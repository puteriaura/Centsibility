import { Link } from "@tanstack/react-router";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";
import pennyWelcome from "@/assets/penny/welcome.svg";

export function LandingCTA() {
  const [lang] = useLang();
  const copy = getLandingCopy(lang);
  return (
    <section className="landing-cta landing-wrap" aria-labelledby="cta-title">
      <div className="landing-cta-box landing-brand-card">
        <div>
          <h2 id="cta-title">{copy.ctaTitle}</h2>
          <p>{copy.ctaBody}</p>
          <div className="landing-actions">
            <Link className="landing-button landing-sun" to="/login">
              {copy.navParentSignIn}
            </Link>
            <Link className="landing-button landing-white" to="/kid-login">
              {copy.heroSecondary}
            </Link>
          </div>
        </div>
        <img
          className="landing-cta-penny"
          src={pennyWelcome}
          alt=""
          width={190}
          height={190}
        />
      </div>
    </section>
  );
}
