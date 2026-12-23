import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth";
import { adminBypassParent, setParentBypassed, ADMIN_BYPASS } from "@/lib/admin-bypass";
import { getParentPinRecovery } from "@/lib/edge";
import { useLang } from "@/lib/theme";
import { getAuthCopy } from "@/lib/i18n";
import { AuthBrandPanel } from "@/features/auth/AuthBrandPanel";
import { AppIcon } from "@/components/ui/app-icon";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const LAST_AUTH_KEY = "centsibility.last-auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Parent Login | Centsibility" }] }),
  component: Login,
});

function Login() {
  const nav = useNavigate();
  const { session, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useLang();
  const copy = getAuthCopy(lang);
  const [lastAuth, setLastAuth] = useState<string | null>(null);

  useEffect(() => {
    try {
      setLastAuth(window.localStorage.getItem(LAST_AUTH_KEY));
    } catch {
      setLastAuth(null);
    }
  }, []);

  useEffect(() => {
    if (!loading && session) nav({ to: "/parent" });
  }, [session, loading, nav]);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    try {
      try {
        window.localStorage.setItem(LAST_AUTH_KEY, "google");
      } catch {
        // Ignore storage errors
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/login`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes("not enabled") || msg.includes("disabled") || msg.includes("unsupported provider")) {
          toast.error("Google sign-in isn't switched on yet.");
        } else {
          toast.error(error.message);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to connect to Google";
      if (msg.toLowerCase().includes("not enabled") || msg.toLowerCase().includes("disabled") || msg.toLowerCase().includes("unsupported provider")) {
        toast.error("Google sign-in isn't switched on yet.");
      } else {
        toast.error(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthBrandPanel lang={lang} />

      <main className="auth-main">
        <header className="auth-topbar">
          <Link to="/" className="auth-brand">
            <img src="/icons/centsibility-app.svg" alt="" width={34} height={34} />
            <span>Centsibility</span>
          </Link>
          <div className="auth-lang-toggle" role="group" aria-label="Language">
            <button
              type="button"
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={lang === "ms"}
              onClick={() => setLang("ms")}
            >
              BM
            </button>
          </div>
        </header>

        <section className="auth-panel">
          <div className="auth-mobile-emblem" aria-hidden="true">
            <span className="auth-mobile-emblem__ring">
              <img src="/icons/centsibility-app.svg" alt="" width={38} height={38} />
            </span>
          </div>

          <nav className="auth-role-switch" aria-label="Account type">
            <Link to="/login" aria-current="page">
              {copy.parentRole}
            </Link>
            <Link to="/kid-login">
              {copy.kidRole}
            </Link>
          </nav>

          <div className="mb-6">
            <h1 className="m-0 font-display text-[28px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
              {copy.parentHeading}
            </h1>
            <p className="m-0 mt-1.5 text-[15px] leading-relaxed text-[var(--text-2)]">
              {copy.parentSub}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busy}
              className="auth-google-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
                <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z" />
                <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              <span>{busy ? copy.googleLoading : copy.googleCta}</span>
              {lastAuth === "google" && !busy && (
                <span className="auth-last-used">{copy.lastUsed}</span>
              )}
            </button>

            <p className="m-0 pt-2 text-center">
              <Link
                to="/privacy"
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--text-2)] underline underline-offset-4 hover:text-[var(--ink)]"
              >
                {copy.privacy}
              </Link>
            </p>
          </div>

          {import.meta.env.DEV && (
            <div className="mt-8 rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface-subtle)] p-4">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    if (getParentPinRecovery()) {
                      setParentBypassed(true);
                      toast.success("Re-authenticated in demo mode. Set your new PIN.");
                      nav({ to: "/parent" });
                      return;
                    }
                    const { name } = await adminBypassParent();
                    toast.success(`Signed in as ${name} (demo mode)`);
                    nav({ to: "/parent" });
                  } catch (err: unknown) {
                    toast.error(err instanceof Error ? err.message : "Demo bypass failed");
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full"
              >
                <AppIcon name="shield" size={16} />
                <span>Dev Mode: Demo Parent</span>
              </Button>
              <p className="m-0 mt-2 text-center text-xs text-[var(--text-2)]">
                {ADMIN_BYPASS.parent.email
                  ? `${ADMIN_BYPASS.parent.email} (skips PIN in dev)`
                  : "Demo household (skips PIN in dev)"}
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
