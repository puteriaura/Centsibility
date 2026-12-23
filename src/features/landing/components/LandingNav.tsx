import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppIcon } from "@/components/ui/app-icon";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";
import { LandingThemeToggle } from "./LandingThemeToggle";

export function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useLang();
  const copy = getLandingCopy(lang);
  return (
    <header className="landing-header">
      <a className="landing-skip" href="#landing-main">
        Skip to content
      </a>
      <div className="landing-wrap landing-nav">
        <Link to="/" className="landing-brand" aria-label="Centsibility home">
          <img
            className="landing-app-icon"
            src="/icons/centsibility-app.svg"
            alt=""
            width={38}
            height={38}
          />
          <span>Centsibility</span>
        </Link>
        <nav className="landing-desktop-nav" aria-label="Main navigation">
          <a href="#how">{copy.navHow}</a>
          <a href="#app">{copy.navInside}</a>
          <a href="#principles">{copy.navPrinciples}</a>
        </nav>
        <div className="landing-nav-actions">
          <div className="auth-lang-toggle" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
            <button type="button" aria-pressed={lang === "ms"} onClick={() => setLang("ms")}>BM</button>
          </div>
          <LandingThemeToggle />
          <Link className="landing-link" to="/kid-login">
            {copy.navKidSignIn}
          </Link>
          <Link className="landing-button landing-sun" to="/login">
            {copy.navParentSignIn}
          </Link>
        </div>
        <div className="landing-mobile-actions flex-nowrap gap-1.5">
          <div className="auth-lang-toggle shrink-0" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
            <button type="button" aria-pressed={lang === "ms"} onClick={() => setLang("ms")}>BM</button>
          </div>
          <LandingThemeToggle />
          <button
            type="button"
            className="landing-menu-toggle"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <AppIcon name={menuOpen ? "close" : "menu"} size={24} />
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav
          id="landing-mobile-menu"
          className="landing-mobile-menu landing-wrap"
          aria-label="Mobile navigation"
        >
          <a href="#how" onClick={() => setMenuOpen(false)}>
            {copy.navHow}
          </a>
          <a href="#app" onClick={() => setMenuOpen(false)}>
            {copy.navInside}
          </a>
          <a href="#principles" onClick={() => setMenuOpen(false)}>
            {copy.navPrinciples}
          </a>
          <Link to="/kid-login" onClick={() => setMenuOpen(false)}>
            {copy.navKidSignIn}
          </Link>
          <Link to="/login" onClick={() => setMenuOpen(false)}>
            {copy.navParentSignIn}
          </Link>
        </nav>
      )}
    </header>
  );
}
