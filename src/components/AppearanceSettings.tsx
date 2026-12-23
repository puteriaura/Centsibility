import { useEffect, useState } from "react";
import { effectiveMotionState, KID_CARD_THEMES, useLang, useTheme } from "@/lib/theme";
import { getAppearanceCopy } from "@/lib/i18n";
import { Modal } from "@/components/ui/modal";

export function AppearanceSettings() {
  const {
    preference,
    setPreference,
    motionPreference,
    setMotionPreference,
    systemReduced,
    kidTheme,
    setKidTheme,
  } = useTheme();
  const [lang, setLang] = useLang();
  const copy = getAppearanceCopy(lang);
  const activeCard = KID_CARD_THEMES.find((t) => t.id === kidTheme) ?? KID_CARD_THEMES[0];
  const motionState = effectiveMotionState(motionPreference, systemReduced);

  return (
    <section className="space-y-5" aria-label={copy.appearance}>
      <div
        className="rounded-[18px] p-4 border border-[var(--line)] transition-colors"
        style={{
          backgroundColor: activeCard.card,
          color: activeCard.text,
        }}
        data-testid="appearance-live-preview"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold opacity-85">{copy.previewLabel}</span>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
            style={{
              backgroundColor: "color-mix(in srgb, currentColor 14%, transparent)",
            }}
          >
            {activeCard.label}
          </span>
        </div>
        <div className="mt-2 font-[var(--font-display)] text-2xl font-extrabold tabular-nums">
          RM128.50
        </div>
        <p className="m-0 mt-0.5 text-xs font-medium opacity-85">
          {copy.previewBalance} · {preference === "dark" ? copy.dark : preference === "light" ? copy.light : copy.system}
        </p>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-base font-bold text-[var(--ink)]">{copy.language}</legend>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label={copy.language}>
          {([
            { id: "en", label: "English" },
            { id: "ms", label: "Bahasa Melayu" },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLang(opt.id)}
              aria-pressed={lang === opt.id}
              className={`flex min-h-12 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors ${
                lang === opt.id
                  ? "border-[var(--action-text)] bg-[var(--brand-card-tint,var(--blue-100))] text-[var(--ink)] ring-1 ring-[var(--action-text)]"
                  : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--text-2)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{copy.languageHelp}</p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-base font-bold text-[var(--ink)]">{copy.appearance}</legend>
        <div className="grid grid-cols-3 gap-2">
          {(["light", "dark", "system"] as const).map((option) => (
            <label
              key={option}
              className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 text-sm font-medium transition-colors ${
                preference === option
                  ? "border-[var(--action-text)] bg-[var(--brand-card-tint,var(--blue-100))] text-[var(--ink)]"
                  : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              <input
                type="radio"
                name="appearance"
                value={option}
                checked={preference === option}
                onChange={() => setPreference(option)}
              />
              {option === "light" ? copy.light : option === "dark" ? copy.dark : copy.system}
            </label>
          ))}
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{copy.appearanceHelp}</p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-base font-bold text-[var(--ink)]">{copy.cardColour}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {KID_CARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setKidTheme(t.id)}
              aria-pressed={kidTheme === t.id}
              className={`flex min-h-12 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition-transform active:scale-95 ${
                kidTheme === t.id
                  ? "border-[var(--ink)] ring-2 ring-[var(--ink)] bg-[var(--surface)] text-[var(--ink)]"
                  : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              <span
                className="h-5 w-5 shrink-0 rounded-full border border-black/20"
                style={{ backgroundColor: t.card }}
                aria-hidden="true"
              />
              <span className="min-w-0 truncate">{t.label}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          {activeCard.label}: {copy.contrastNote} {activeCard.ratio} ({copy.aaNote}).
        </p>
      </fieldset>

      <label
        className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)] ${
          motionState.disabled ? "cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        <span className="min-w-0 leading-snug">{copy.reduceAnimations}</span>
        <input
          type="checkbox"
          role="switch"
          className="toggle-switch shrink-0"
          checked={motionState.checked}
          disabled={motionState.disabled}
          aria-describedby="reduce-animations-help"
          onChange={(event) => {
            if (!motionState.disabled) setMotionPreference(event.target.checked);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !motionState.disabled) {
              event.preventDefault();
              setMotionPreference(!motionPreference);
            }
          }}
        />
      </label>
      <p id="reduce-animations-help" className="text-xs text-[var(--text-secondary)] m-0">
        {systemReduced
          ? copy.reducedByDevice
          : motionPreference
            ? copy.reducedActive
            : copy.motionEnabled}
      </p>
    </section>
  );
}

export function AppearanceDialog() {
  const [open, setOpen] = useState(false);
  const [lang] = useLang();
  const copy = getAppearanceCopy(lang);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("centsibility:open-appearance", show);
    return () => window.removeEventListener("centsibility:open-appearance", show);
  }, []);
  return (
    <Modal isOpen={open} onClose={() => setOpen(false)} title={copy.settingsTitle}>
      <AppearanceSettings />
    </Modal>
  );
}
