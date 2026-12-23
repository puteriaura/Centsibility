import { AppIcon } from "@/components/ui/app-icon";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";
import pennyGuide from "@/assets/penny/guide.svg";

export function LandingFeatures() {
  const [lang] = useLang();
  const copy = getLandingCopy(lang);
  return (
    <section
      id="how"
      className="landing-section landing-wrap"
      aria-labelledby="features-title"
    >
      <div className="landing-section-intro">
        <span className="landing-kicker">{copy.featuresKicker}</span>
        <h2 id="features-title">{copy.featuresTitle}</h2>
        <p>{copy.featuresBody}</p>
      </div>
      <article className="landing-product-row">
        <div className="landing-product-copy">
          <span className="landing-product-label">{copy.tabungLabel}</span>
          <h3>{copy.tabungTitle}</h3>
          <p>{copy.tabungBody}</p>
        </div>
        <div className="landing-product-art">
          <div className="landing-example-card landing-goal-card">
            <div className="landing-example-heading">
              <span className="landing-example-icon">
                <AppIcon name="sprout" size={22} />
              </span>
              <div>
                <small>{copy.tabungLabel}</small>
                <b>{copy.tabungCardName}</b>
              </div>
            </div>
            <div className="landing-ring-wrap">
              <svg
                className="landing-ring"
                viewBox="0 0 120 120"
                aria-hidden="true"
              >
                <circle className="landing-ring-track" cx={60} cy={60} r={50} />
                <circle
                  className="landing-ring-fill"
                  cx={60}
                  cy={60}
                  r={50}
                  pathLength={100}
                  strokeDasharray="87 100"
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <div className="landing-ring-label">
                <b>87%</b>
                <small>{copy.tabungSaved}</small>
              </div>
            </div>
            <p className="landing-example-line">{copy.tabungCardProgress}</p>
            <span className="landing-pill">{copy.tabungGiftPill}</span>
          </div>
        </div>
      </article>
      <article className="landing-product-row landing-product-reverse">
        <div className="landing-product-copy">
          <span className="landing-product-label">{copy.qardLabel}</span>
          <h3>{copy.qardTitle}</h3>
          <p>{copy.qardBody}</p>
        </div>
        <div className="landing-product-art">
          <div className="landing-example-card landing-agreement">
            <div className="landing-example-heading">
              <span className="landing-example-icon">
                <AppIcon name="loan" size={22} />
              </span>
              <b>{copy.qardCardTitle}</b>
            </div>
            <dl>
              <div>
                <dt>{copy.qardBorrow}</dt>
                <dd>RM20</dd>
              </div>
              <div>
                <dt>{copy.qardDue}</dt>
                <dd>30 Nov</dd>
              </div>
              <div>
                <dt>{copy.qardInterest}</dt>
                <dd>RM0</dd>
              </div>
            </dl>
            <div className="landing-signatures">
              <span>
                <AppIcon name="check" size={18} />
                {copy.qardKidSigned}
              </span>
              <span>
                <AppIcon name="check" size={18} />
                {copy.qardParentSigned}
              </span>
            </div>
          </div>
        </div>
      </article>
      <article className="landing-product-row">
        <div className="landing-product-copy">
          <span className="landing-product-label">{copy.givingLabel}</span>
          <h3>{copy.givingTitle}</h3>
          <p>{copy.givingBody}</p>
        </div>
        <div className="landing-product-art">
          <div className="landing-example-card landing-giving">
            <div className="landing-example-heading">
              <span className="landing-example-icon">
                <AppIcon name="heart" size={22} />
              </span>
              <div>
                <small>Sadaqah</small>
                <b>{copy.givingCause}</b>
              </div>
            </div>
            <p className="landing-example-amount">RM5</p>
            <p className="landing-example-line">{copy.givingFrom}</p>
            <div className="landing-zakat-note">
              <AppIcon name="scale" size={20} />
              <span>{copy.givingZakatNote}</span>
            </div>
          </div>
        </div>
      </article>
      <div className="landing-learning landing-brand-card">
        <img
          className="landing-learning-penny"
          src={pennyGuide}
          alt=""
          width={150}
          height={150}
        />
        <div>
          <h3>{copy.pennyTitle}</h3>
          <p>{copy.pennyBody}</p>
          <div className="landing-learning-chips">
            {[
              { icon: "missions", label: copy.pennyChipMissions },
              { icon: "gift", label: copy.pennyChipRewards },
              { icon: "chat", label: copy.pennyChipAsk },
            ].map((item) => (
              <span key={item.icon}>
                <AppIcon name={item.icon} size={18} />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
