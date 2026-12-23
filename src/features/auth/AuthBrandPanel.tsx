import { Link } from "@tanstack/react-router";
import { AppIcon } from "@/components/ui/app-icon";
import { getAuthCopy } from "@/lib/i18n";
import type { AppLanguage } from "@/lib/theme";
import pennySaved from "@/assets/penny/saved.svg";

export function AuthBrandPanel({ lang }: { lang: AppLanguage }) {
  const copy = getAuthCopy(lang);
  const pillars = [
    { icon: "loan" as const, tone: "emerald", title: copy.pillar1Title, body: copy.pillar1Body },
    { icon: "shield" as const, tone: "violet", title: copy.pillar2Title, body: copy.pillar2Body },
    { icon: "star" as const, tone: "sun", title: copy.pillar3Title, body: copy.pillar3Body },
  ];

  return (
    <aside className="auth-aside">
      <div className="auth-aside__inner">
        <Link to="/" className="auth-aside__brand">
          <img src="/icons/centsibility-app.svg" alt="" width={44} height={44} />
          <span>Centsibility</span>
        </Link>

        <div className="auth-aside__content">
          <div className="auth-aside__hero">
            <img
              src={pennySaved}
              alt=""
              width={88}
              height={88}
              className="auth-aside__mascot"
            />
            <div className="auth-aside__copy">
              <h2>{copy.asideTitle}</h2>
              <p>{copy.asideBody}</p>
            </div>
          </div>

          <div className="auth-preview-card" aria-label={copy.previewNote}>
            <div className="auth-preview-card__top">
              <div>
                <small>{copy.previewOwner}</small>
                <strong>{copy.previewTitle}</strong>
              </div>
              <span className="auth-preview-card__badge">{copy.previewNote}</span>
            </div>
            <div
              className="auth-preview-track"
              role="progressbar"
              aria-label={copy.previewTitle}
              aria-valuenow={87}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span />
            </div>
            <div className="auth-preview-card__meta">
              <strong>{copy.previewProgress}</strong>
              <span>87%</span>
            </div>
          </div>

          <ul className="auth-pillars">
            {pillars.map((item) => (
              <li key={item.title} className="auth-pillar">
                <span className={`auth-pillar__icon auth-pillar__icon--${item.tone}`} aria-hidden="true">
                  <AppIcon name={item.icon} size={20} color="currentColor" />
                </span>
                <div className="auth-pillar__body">
                  <strong>{item.title}</strong>
                  <span>{item.body}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="auth-aside__footer">
          RM · Hibah · Tabung · Sadaqah · Qard Hasan
        </p>
      </div>
    </aside>
  );
}
