import { AppIcon } from "@/components/ui/app-icon";
import { useLang } from "@/lib/theme";
import { getLandingCopy } from "@/lib/i18n";

export function LandingShariahPillars() {
  const [lang] = useLang();
  const copy = getLandingCopy(lang);
  const pillars = [
    {
      icon: "loan",
      name: "Qard al-Hasan",
      meaning: copy.pillarQardMeaning,
      text: copy.pillarQardText,
    },
    {
      icon: "gift",
      name: "Hibah",
      meaning: copy.pillarHibahMeaning,
      text: copy.pillarHibahText,
    },
    {
      icon: "heart",
      name: "Sadaqah",
      meaning: copy.pillarSadaqahMeaning,
      text: copy.pillarSadaqahText,
    },
    {
      icon: "scale",
      name: "Zakat",
      meaning: copy.pillarZakatMeaning,
      text: copy.pillarZakatText,
    },
  ];
  return (
    <section
      id="principles"
      className="landing-section landing-wrap"
      aria-labelledby="pillars-title"
    >
      <div className="landing-section-intro">
        <span className="landing-kicker">{copy.pillarsKicker}</span>
        <h2 id="pillars-title">{copy.pillarsTitle}</h2>
        <p>{copy.pillarsBody}</p>
      </div>
      <div className="landing-principles-grid">
        {pillars.map((p) => (
          <article className="landing-principle" key={p.name}>
            <span className="landing-principle-icon">
              <AppIcon name={p.icon} size={24} />
            </span>
            <h3>{p.name}</h3>
            <span className="landing-principle-meaning">{p.meaning}</span>
            <p>{p.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
