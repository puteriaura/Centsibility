import { Link } from "@tanstack/react-router";
import pennySaved from "@/assets/penny/saved.svg";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";

export function LandingHero() {
  const [lang] = useLang();
  const copy = getLandingCopy(lang);
  return (
    <section
      className="landing-hero landing-wrap"
      aria-labelledby="landing-title"
    >
      <div className="landing-hero-copy">
        <span className="landing-kicker">{copy.heroEyebrow}</span>
        <h1 id="landing-title">{copy.heroTitle}</h1>
        <p className="landing-lead">{copy.heroBody}</p>
        <div className="landing-actions">
          <Link className="landing-button landing-sun" to="/login">
            {copy.heroPrimary}
          </Link>
          <Link className="landing-link inline-flex min-h-[48px] items-center px-3 font-semibold" to="/kid-login">
            {copy.heroSecondary} →
          </Link>
        </div>
      </div>
      <figure className="landing-photo">
        <img
          src="/images/bicycle-park.webp"
          alt="A child's blue bicycle with a yellow helmet, parked by a lake"
          width={1200}
          height={600}
          fetchPriority="high"
        />
        <div className="landing-goal">
          <div className="landing-goal-heading">
            <img src={pennySaved} alt="" width={52} height={52} />
            <div>
              <small>{copy.heroGoalOwner}</small>
              <b>{copy.heroGoalName}</b>
            </div>
          </div>
          <div
            className="landing-track"
            role="progressbar"
            aria-label="Bicycle savings goal"
            aria-valuenow={87}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span />
          </div>
          <div className="landing-goal-values">
            <strong>{copy.heroGoalProgress}</strong>
            <span>{copy.heroGoalLeft}</span>
          </div>
        </div>
        <figcaption className="landing-caption">
          {copy.heroExampleNote}
        </figcaption>
      </figure>
    </section>
  );
}
