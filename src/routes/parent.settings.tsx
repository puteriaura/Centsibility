import { InstallHint } from "@/components/InstallHint";
import { Skeleton } from "@/components/ui/skeleton";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useParentData } from "@/hooks/use-parent-data";
import { useAuth } from "@/providers/auth";
import {
  edgeParentSetPin,
  edgeParentGetPin,
  edgeParentClearPin,
  edgeParentSetAvatar,
  edgeParentSetSelfAvatar,
  edgeParentGetSelfAvatar,
  edgeParentVerifyPin,
  edgeParentExportFamilyData,
  edgeParentDeleteAccount,
  clearParentPinSession,
} from "@/lib/edge";
import { setParentBypassed } from "@/lib/admin-bypass";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AvatarBubble, AvatarPicker } from "@/components/AvatarBubble";
import { DEFAULT_PARENT_AVATAR, resolveAvatar } from "@/lib/avatar";
import { sfx, isMuted, toggleMute } from "@/lib/sounds";
import { AppearanceSettings } from "@/components/AppearanceSettings";
import { SettingsPanel } from "@/components/settings-panel";
import { PushNotificationCard } from "@/components/PushNotificationCard";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppIcon } from "@/components/ui/app-icon";
import { ParentLoadError } from "@/features/parent/components/ParentLoadError";
import { parentDisplayName } from "@/lib/display-name";
import { useLang } from "@/lib/theme";
import { getParentCopy } from "@/lib/i18n";

export const Route = createFileRoute("/parent/settings")({
  head: () => ({ meta: [{ title: "Settings | Centsibility" }] }),
  component: Settings,
});

type PanelId = "profile" | "kids" | "pin" | "privacy" | "prefs" | "push";

function Settings() {
  const { user } = useAuth();
  const [lang] = useLang();
  const parentCopy = getParentCopy(lang);
  const { kids, loading, error, hasLoaded, lastLoadedAt, refresh } =
    useParentData();
  const [pin, setPin] = useState("");
  const [currentPin, setCurrentPin] = useState("");
  const [hasPin, setHasPin] = useState(false);
  const [selfAvatar, setSelfAvatar] = useState(DEFAULT_PARENT_AVATAR);
  const [kidAvatarQuery, setKidAvatarQuery] = useState("");
  const [muted, setMuted] = useState(isMuted());
  const [comfortName, setComfortName] = useState(
    (user?.user_metadata as { comfort_name?: string })?.comfort_name ?? "",
  );
  const [savingName, setSavingName] = useState(false);
  const [privacyPin, setPrivacyPin] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [exporting, setExporting] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [panel, setPanel] = useState<null | PanelId>(null);

  useEffect(() => {
    if ((user?.user_metadata as { comfort_name?: string })?.comfort_name) {
      setComfortName(
        (user?.user_metadata as { comfort_name: string }).comfort_name,
      );
    }
  }, [user]);

  const updateComfortName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = comfortName.trim();
    if (!trimmed) {
      toast.error("Please enter a comfort name");
      return;
    }
    setSavingName(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { comfort_name: trimmed },
      });
      if (error) throw error;
      sfx.success();
      toast.success(`Comfort name updated to "${trimmed}"`);
    } catch (err: unknown) {
      sfx.error();
      toast.error(
        err instanceof Error ? err.message : "Failed to update comfort name",
      );
    } finally {
      setSavingName(false);
    }
  };

  useEffect(() => {
    let active = true;
    void edgeParentGetPin()
      .then((res) => {
        if (active) setHasPin(res.hasPin);
      })
      .catch(() => {
        if (active)
          toast.error(
            "Could not load PIN settings. Open Settings again to retry.",
          );
      });
    void edgeParentGetSelfAvatar()
      .then((res) => {
        if (active && res.avatar)
          setSelfAvatar(resolveAvatar(res.avatar, "parent"));
      })
      .catch(() => {
        if (active)
          toast.error(
            "Could not load your profile picture. Open Settings again to retry.",
          );
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredKids = useMemo(() => {
    const q = kidAvatarQuery.trim().toLowerCase();
    const sorted = [...kids].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return sorted;
    return sorted.filter(
      (k) =>
        k.name.toLowerCase().includes(q) ||
        (k.username ?? "").toLowerCase().includes(q),
    );
  }, [kids, kidAvatarQuery]);

  const doLogout = async () => {
    sfx.tap();
    setParentBypassed(false);
    await supabase.auth.signOut();
    toast.success("Signed out");
    window.location.href = "/login";
  };

  const resolvePrivacyPinSession = async (): Promise<string | undefined> => {
    if (!hasPin) {
      throw new Error("Set your 6-digit Dashboard PIN first in Dashboard PIN settings");
    }
    if (!/^\d{6}$/.test(privacyPin.trim())) {
      throw new Error("Enter your 6-digit PIN first");
    }
    const verify = await edgeParentVerifyPin({ pin: privacyPin.trim() });
    if (!verify.valid || !verify.pinSession) {
      throw new Error("Incorrect PIN");
    }
    return verify.pinSession;
  };

  const handleExportFamily = async () => {
    setExporting(true);
    try {
      const pinSession = await resolvePrivacyPinSession();
      const { family } = await edgeParentExportFamilyData({ pinSession });
      const blob = new Blob([JSON.stringify(family, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `centsibility-family-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      sfx.success();
      toast.success("Family data exported");
    } catch (err) {
      sfx.error();
      toast.error(err instanceof Error ? err.message : "Could not export family data");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirm.trim() !== "DELETE") {
      toast.error('Type "DELETE" to confirm');
      return;
    }
    setDeletingAccount(true);
    try {
      const pinSession = await resolvePrivacyPinSession();
      await edgeParentDeleteAccount({
        confirmText: deleteConfirm.trim(),
        pinSession,
      });
      clearParentPinSession();
      setParentBypassed(false);
      await supabase.auth.signOut().catch(() => undefined);
      sfx.success();
      toast.success("Account and family records deleted");
      window.location.href = "/login";
    } catch (err) {
      sfx.error();
      toast.error(err instanceof Error ? err.message : "Could not delete account");
    } finally {
      setDeletingAccount(false);
    }
  };

  const updateSelfAvatar = async (a: string) => {
    const prev = selfAvatar;
    try {
      await edgeParentSetSelfAvatar({ avatar: a });
      setSelfAvatar(a);
      window.dispatchEvent(
        new CustomEvent("centsibility:parent-avatar", { detail: { avatar: a } }),
      );
      sfx.pop();
      toast.success("Profile picture updated");
    } catch (e: unknown) {
      setSelfAvatar(prev);
      sfx.error();
      toast.error(e instanceof Error ? e.message : "Could not update profile picture");
      throw e;
    }
  };
  const updateKidAvatar = async (kidId: string, a: string) => {
    try {
      await edgeParentSetAvatar({ kidId, avatar: a });
      await refresh();
      sfx.pop();
      toast.success("Child profile picture updated");
    } catch (e: unknown) {
      sfx.error();
      toast.error(e instanceof Error ? e.message : "Could not update child profile picture");
      throw e;
    }
  };

  const savePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      toast.error("PIN must be exactly 6 digits");
      return;
    }
    try {
      await edgeParentSetPin({ pin });
      setHasPin(true);
      setPin("");
      toast.success("Dashboard PIN saved");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "An error occurred");
    }
  };

  const removePin = async () => {
    if (!/^\d{6}$/.test(currentPin)) {
      toast.error("Enter your 6-digit current PIN to turn off");
      return;
    }
    try {
      await edgeParentClearPin({ currentPin });
      clearParentPinSession();
      sessionStorage.removeItem("parentSessionValidUntil");
      setHasPin(false);
      setCurrentPin("");
      toast.success("Dashboard PIN turned off");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to turn off PIN");
    }
  };

  if (loading && !hasLoaded && !error)
    return (
      <div className="parent-page space-y-4">
        <Skeleton style={{ height: "40px", width: "200px" }} />
        <Skeleton
          style={{ height: "160px", width: "100%", borderRadius: "1.25rem" }}
        />
      </div>
    );

  if (error && !hasLoaded) {
    return (
      <div className="parent-page">
        <ParentLoadError variant="page" onRetry={refresh} message={error} />
      </div>
    );
  }

  const panelBodies: Record<PanelId, React.ReactNode> = {
    profile: (
      <>
        <Card variant="default" className="m-0 mb-4">
          <CardHeader>
            <CardTitle style={{ fontSize: "1rem" }}>
              Your Comfort Name
            </CardTitle>
            <CardDescription>
              What Centsibility calls you across the app
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={updateComfortName} className="space-y-3">
              <Input
                type="text"
                value={comfortName}
                onChange={(e) => setComfortName(e.target.value)}
                placeholder="e.g. Mama, Papa, Ummi, Abi, Coach Dan"
                maxLength={30}
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingName}
              >
                {savingName ? "Saving..." : "Save Comfort Name"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card variant="default" className="m-0">
          <CardHeader>
            <CardTitle style={{ fontSize: "1rem" }}>
              Your profile avatar
            </CardTitle>
            <CardDescription>Upload a photo or pick an icon</CardDescription>
          </CardHeader>
          <CardContent>
            <AvatarPicker
              value={selfAvatar}
              onChange={updateSelfAvatar}
              kind="parent"
            />
          </CardContent>
        </Card>
      
      </>
    ),
    kids: (
      <>
        <Card variant="default" className="m-0">
          <CardHeader>
            <CardTitle style={{ fontSize: "1rem" }}>Children avatars</CardTitle>
            <CardDescription>Search, then update a child</CardDescription>
          </CardHeader>
          <CardContent
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {hasLoaded && !error && kids.length === 0 ? (
              <p
                style={{
                  fontSize: "0.875rem",
                  color: "var(--text-muted)",
                  margin: 0,
                }}
              >
                No children enrolled yet.
              </p>
            ) : (
              <>
                <div className="kid-search">
                  <AppIcon name="users" size={16} />
                  <input
                    type="search"
                    value={kidAvatarQuery}
                    onChange={(e) => setKidAvatarQuery(e.target.value)}
                    placeholder={`Search ${kids.length} children…`}
                    aria-label="Search children for avatar edit"
                  />
                </div>
                {filteredKids.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)] m-0 text-center py-3">
                    No match for “{kidAvatarQuery}”.
                  </p>
                ) : (
                  filteredKids.map((k) => (
                    <div
                      key={`av-${k.id}`}
                      style={{
                        padding: "0.85rem",
                        borderRadius: "12px",
                        background: "var(--surface-soft)",
                        border: "1px solid var(--border)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.65rem",
                      }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <AvatarBubble
                            emoji={resolveAvatar(k.avatar, "kid")}
                            size={36}
                            ring
                            kind="kid"
                          />
                          <strong className="truncate text-sm text-[var(--ink)]">
                            {k.name}
                          </strong>
                        </div>
                      </div>
                      <AvatarPicker
                        value={resolveAvatar(k.avatar, "kid")}
                        onChange={(a) => updateKidAvatar(k.id, a)}
                        kind="kid"
                      />
                    </div>
                  ))
                )}
              </>
            )}
          </CardContent>
        </Card>
      
      </>
    ),
    pin: (
      <>
        <Card variant="default" className="m-0">
          <CardHeader>
            <CardTitle style={{ fontSize: "1rem" }}>Dashboard PIN</CardTitle>
            <CardDescription>
              Asked for whenever the parent dashboard opens
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p
              style={{
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                margin: "0 0 0.85rem",
              }}
            >
              Set a 6-digit PIN. It is stored only as a hash on the server.
            </p>
            {hasPin ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                  padding: "0.85rem 1rem",
                  background: "var(--success-soft)",
                  borderRadius: "12px",
                  border: "1px solid rgba(23, 166, 115, 0.2)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.65rem",
                  }}
                >
                  <AppIcon name="check" size={18} color="var(--success)" />
                  <strong style={{ fontSize: "0.875rem", color: "var(--ink)" }}>
                    PIN active
                  </strong>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                  }}
                >
                  <Input
                    id="settings-current-pin-input"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value)}
                    placeholder="Current PIN"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="off"
                    aria-label="Current PIN"
                    style={{ maxWidth: "140px" }}
                  />
                  <Button variant="danger" size="sm" onClick={removePin}>
                    Turn off PIN
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={savePin}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <div>
                  <label
                    htmlFor="settings-pin-input"
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: "var(--text-secondary)",
                      marginBottom: "0.3rem",
                    }}
                  >
                    New PIN
                  </label>
                  <Input
                    id="settings-pin-input"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="6 digits"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="off"
                    aria-required="true"
                  />
                </div>
                <Button type="submit" variant="primary">
                  Save PIN
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      
      </>
    ),
    privacy: (
      <>
        <Card variant="default" className="m-0">
          <CardHeader>
            <CardTitle>Data & privacy</CardTitle>
            <CardDescription>
              Export all family records as JSON or permanently delete your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasPin ? (
              <div>
                <label
                  htmlFor="settings-privacy-pin"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1"
                >
                  Parent PIN (required for export or deletion)
                </label>
                <Input
                  id="settings-privacy-pin"
                  value={privacyPin}
                  onChange={(e) => setPrivacyPin(e.target.value)}
                  placeholder="6 digits"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="off"
                />
              </div>
            ) : (
              <p className="rounded-xl bg-[var(--action-tint)] px-3 py-2 text-xs text-[var(--ink)] leading-relaxed">
                Set a 6-digit Dashboard PIN in Dashboard PIN settings before exporting family data or deleting your account.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={exporting || !hasPin}
                onClick={handleExportFamily}
              >
                <AppIcon name="filetext" size={16} />
                {exporting ? "Exporting…" : "Export family JSON"}
              </Button>
              <Link
                to="/privacy"
                className="inline-flex min-h-11 items-center px-2 text-xs font-semibold text-[var(--action-text)] no-underline"
              >
                Read privacy & retention notice
              </Link>
            </div>

            <form
              onSubmit={handleDeleteAccount}
              className="space-y-2.5 rounded-2xl border border-[var(--neg)]/30 bg-[var(--neg-bg)]/40 p-3.5"
            >
              <p className="text-xs font-semibold text-[var(--neg)]">
                Delete account permanently
              </p>
              <p className="text-xs text-[var(--text-2)] leading-relaxed">
                This deletes your parent sign-in, all children, balances, goals, chores, loans, and uploaded photos. It cannot be undone.
              </p>
              <Input
                id="settings-delete-confirm"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder='Type "DELETE" to confirm'
                autoComplete="off"
                aria-label='Type "DELETE" to confirm account deletion'
              />
              <Button
                type="submit"
                variant="danger"
                size="sm"
                disabled={deletingAccount || !hasPin || deleteConfirm.trim() !== "DELETE"}
              >
                {deletingAccount ? "Deleting…" : "Delete my account"}
              </Button>
            </form>
          </CardContent>
        </Card>
      
      </>
    ),
    push: (
      <>
        <Card variant="default" className="m-0">
          <CardHeader>
            <CardTitle>Push notifications</CardTitle>
            <CardDescription>
              Receive alerts when a child sends a money, loan, reward, or chore request.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PushNotificationCard role="parent" />
          </CardContent>
        </Card>
      
      </>
    ),
    prefs: (
      <>
        <Card variant="default" className="m-0">
          <CardContent className="flex flex-col gap-2 pt-4">
            <button
              type="button"
              className="settings-list__item"
              style={{ border: "1px solid var(--border)", borderRadius: 12 }}
              onClick={() => {
                sfx.tap();
                setMuted(toggleMute());
              }}
            >
              <span className="settings-list__icon">
                <AppIcon name={muted ? "soundoff" : "soundon"} size={18} />
              </span>
              {muted ? parentCopy.unmuteSounds : parentCopy.muteSounds}
            </button>
            <AppearanceSettings />
          </CardContent>
        </Card>
      
      </>
    ),
  };

  const displayName = parentDisplayName(user);

  return (
    <div className="parent-page settings-page mobile-stack pb-4">
      <InstallHint />
      {error && hasLoaded && (
        <ParentLoadError
          variant="banner"
          onRetry={refresh}
          lastLoadedAt={lastLoadedAt}
        />
      )}
      <div className="settings-profile">
        <div className="settings-profile__identity">
          <AvatarBubble emoji={selfAvatar} size={48} ring kind="parent" />
          <div className="min-w-0">
            <strong className="text-base text-[var(--ink)] block truncate">
              {displayName}
            </strong>
            <span className="text-xs text-[var(--text-muted)] truncate block">
              {user?.email}
            </span>
          </div>
        </div>
      </div>

      <nav aria-label="Settings sections" className="settings-groups">
        {(
          [
            {
              title: parentCopy.settingsAccount,
              items: [
                { id: "profile", label: parentCopy.settingsProfile, icon: "user" },
                { id: "kids", label: parentCopy.settingsKids, icon: "users" },
                { id: "pin", label: parentCopy.settingsPin, icon: "lock" },
                { id: "privacy", label: parentCopy.settingsPrivacy, icon: "filetext" },
              ],
            },
            {
              title: parentCopy.settingsPrefs,
              items: [
                { id: "push", label: parentCopy.settingsPush, icon: "bell" },
                { id: "prefs", label: parentCopy.settingsSoundAppearance, icon: "settings" },
              ],
            },
          ] as const
        ).map((group) => (
          <section key={group.title}>
            <h2 className="settings-group-title">{group.title}</h2>
            <ul className="settings-list">
              {group.items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="settings-list__item"
                    aria-expanded={panel === item.id}
                    aria-controls={`settings-panel-${item.id}`}
                    onClick={() => {
                      sfx.tap();
                      setPanel((p) => (p === item.id ? null : item.id));
                    }}
                  >
                    <span className="settings-list__icon">
                      <AppIcon name={item.icon} size={24} />
                    </span>
                    {item.label}
                    <span
                      className={`settings-list__chevron${panel === item.id ? " is-open" : ""}`}
                    >
                      <AppIcon name="chevron" size={20} />
                    </span>
                  </button>
                  {panel === item.id && (
                    <SettingsPanel id={`settings-panel-${item.id}`} label={item.label}>
                      {panelBodies[item.id]}
                    </SettingsPanel>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2 className="settings-group-title">Help & information</h2>
          <ul className="settings-list">
            <li>
              <Link to="/parent/penny" className="settings-list__item">
                <span className="settings-list__icon">
                  <AppIcon name="chat" size={24} />
                </span>
                Ask Penny
                <span className="settings-list__chevron">
                  <AppIcon name="chevron" size={20} />
                </span>
              </Link>
            </li>
          </ul>
        </section>
      </nav>
      <Button
        type="button"
        variant="outline"
        className="w-full justify-center"
        onClick={doLogout}
      >
        <AppIcon name="exit" size={20} />
        Sign out
      </Button>

      <p className="text-xs text-[var(--text-muted)] text-center m-0 px-2 leading-relaxed">
        100% free of riba · Qard al-Hasan loans · Hibah is a voluntary gift
      </p>
    </div>
  );
}
