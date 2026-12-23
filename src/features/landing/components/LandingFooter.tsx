import { Link } from "@tanstack/react-router";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";

export function LandingFooter() {
  const [lang] = useLang();
  const copy = getLandingCopy(lang);
  return (
    <footer className="landing-footer">
      <div className="landing-wrap landing-footer-inner">
        <Link to="/" className="landing-brand">
          <img
            className="landing-app-icon"
            src="/icons/centsibility-app.svg"
            alt=""
            width={38}
            height={38}
          />
          <span>Centsibility</span>
        </Link>
        <p>{copy.footerTagline}</p>
        <small>© 2026 Centsibility</small>
      </div>
    </footer>
  );
}
