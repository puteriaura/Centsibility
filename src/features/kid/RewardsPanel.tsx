import { useRef, useState } from "react";
import {
  MAX_CUSTOM_REWARD_COST,
  MAX_CUSTOM_REWARD_NAME_LENGTH,
  SUGGESTED_REWARDS as SUGGESTED,
} from "../../../supabase/functions/_shared/reward-catalogue";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SectionTitle } from "@/components/ui/section-title";
import { useKidData, type KidState } from "@/hooks/use-kid-data";
import { edgeKidRequestReward } from "@/lib/edge";
import { getKidSession } from "@/lib/kid-session";
import { isKidBypassed } from "@/lib/admin-bypass";
import { toast } from "sonner";
import { sfx } from "@/lib/sounds";
import { AppIcon } from "@/components/ui/app-icon";
import { formatDate } from "@/lib/format";
import { useMoneyAction } from "@/hooks/use-money-action";
import { SpeakButton } from "@/components/ui/SpeakButton";

interface RewardsPanelProps {
  onGoToQuests?: () => void;
  kidState?: KidState | null;
  onRefresh?: () => void | Promise<void>;
  completedQuestsCount?: number;
  unlockLoading?: boolean;
}

export function RewardsPanel({
  onGoToQuests,
  kidState,
  onRefresh,
  completedQuestsCount,
  unlockLoading = false,
}: RewardsPanelProps) {
  const localKidData = useKidData();
  const data = kidState !== undefined ? kidState : localKidData.data;
  const refresh = onRefresh ?? localKidData.refresh;
  const { busy, run } = useMoneyAction();
  const submittingRef = useRef(false);
  const [submittingName, setSubmittingName] = useState<string | null>(null);
  const [customName, setCustomName] = useState("");
  const [customPts, setCustomPts] = useState("");

  if (!data) return null;

  const k = data.kid;
  const code = getKidSession()?.code || (isKidBypassed() ? "demo-code" : "");
  const totalPoints = Number(k.coins || 0);

  const pending = (data.rewards || []).filter(
    (r: (typeof data.rewards)[number]) => r.status === "requested",
  );
  const history = (data.rewards || []).filter(
    (r: (typeof data.rewards)[number]) => r.status !== "requested",
  );
  const pendingCost = pending.reduce(
    (sum: number, r: (typeof pending)[number]) => sum + Number(r.cost || 0),
    0,
  );
  const availablePoints = Math.max(0, totalPoints - pendingCost);
  const pendingNames = new Set(
    pending.map((r: (typeof pending)[number]) => String(r.name || "").trim().toLowerCase()),
  );

  const questsCompleted = Number((data as Record<string, unknown>).questsCompleted ?? 0);
  const quizTotalCorrect = Number((k as Record<string, unknown>).quiz_total_correct ?? 0);
  const alreadyUnlocked =
    Math.max(questsCompleted, completedQuestsCount ?? 0) >= 1 || quizTotalCorrect >= 3;
  const unlockStatus: "unlocked" | "checking" | "locked" = alreadyUnlocked
    ? "unlocked"
    : unlockLoading
      ? "checking"
      : "locked";
  const rewardsUnlocked = unlockStatus === "unlocked";
  const rewardsLocked = unlockStatus === "locked";
  const rewardsChecking = unlockStatus === "checking";

  const submit = async (n: string, cost: number, onDone?: () => void) => {
    const rewardName = n.trim().replace(/\s+/g, " ");
    if (!code || !rewardName) return;
    if (submittingRef.current || busy) return;
    if (!Number.isInteger(cost) || cost < 1 || cost > MAX_CUSTOM_REWARD_COST) {
      sfx.error();
      toast.error(`Enter a whole number of points between 1 and ${MAX_CUSTOM_REWARD_COST.toLocaleString("en-MY")}.`);
      return;
    }
    if (pendingNames.has(rewardName.toLowerCase())) {
      sfx.error();
      toast.error("This reward is already waiting for your parent.");
      return;
    }
    if (cost > availablePoints) {
      sfx.error();
      const reservedNote =
        pendingCost > 0 ? ` (${Math.round(pendingCost).toLocaleString()} pts reserved for pending requests)` : "";
      toast.error(
        `Not enough points! Need ${cost.toLocaleString()} pts, you have ${Math.round(availablePoints).toLocaleString()} pts available${reservedNote}.`,
      );
      return;
    }
    submittingRef.current = true;
    setSubmittingName(rewardName);
    try {
      await run(
        () => edgeKidRequestReward({ code, name: rewardName, cost }),
        {
          success: `Reward request sent: ${rewardName}`,
          failure: "Could not request reward",
          retry: false,
          onSuccess: onDone,
          refresh,
        },
      );
    } finally {
      submittingRef.current = false;
      setSubmittingName(null);
    }
  };

  const trimmedCustomName = customName.trim().replace(/\s+/g, " ");
  const parsedCustomPts = /^\d+$/.test(customPts.trim()) ? Number.parseInt(customPts.trim(), 10) : 0;
  const isCustomDuplicate = Boolean(trimmedCustomName) && pendingNames.has(trimmedCustomName.toLowerCase());
  const customOverBudget = parsedCustomPts > availablePoints;
  const canSubmitCustom =
    rewardsUnlocked &&
    !busy &&
    submittingName === null &&
    trimmedCustomName.length >= 1 &&
    trimmedCustomName.length <= MAX_CUSTOM_REWARD_NAME_LENGTH &&
    parsedCustomPts >= 1 &&
    parsedCustomPts <= MAX_CUSTOM_REWARD_COST &&
    !isCustomDuplicate &&
    !customOverBudget;

  return (
    <div className="space-y-6">
      {/* Quick Picks */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <SectionTitle>Quick Wishlist Picks</SectionTitle>
          {pendingCost > 0 && (
            <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
              {Math.round(availablePoints).toLocaleString("en-MY")} pts available
            </span>
          )}
        </div>

        {rewardsLocked && (
          <Card variant="soft" className="p-4 border border-[var(--primary-soft)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--surface-pink)] text-[var(--primary-text)] flex items-center justify-center shrink-0">
                <AppIcon name="lock" size={20} />
              </div>
              <div>
                <strong className="text-xs sm:text-sm text-[var(--ink)] block">
                  Complete 1 Quest to Unlock Rewards
                </strong>
                <small className="text-xs text-[var(--text-secondary)]">
                  Finish your first quest to unlock real-life privileges.
                </small>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <SpeakButton
                compact
                tone="instructions"
                ariaLabel="Listen to unlock instructions"
                text="Complete 1 quest to unlock rewards. Finish your first quest to unlock real-life privileges."
              />
              {onGoToQuests ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onGoToQuests();
                  }}
                  className="text-xs font-bold text-[var(--primary-text)] hover:underline shrink-0 bg-transparent border-0 cursor-pointer p-0"
                >
                  Go to quests
                </button>
              ) : null}
            </div>
          </Card>
        )}

        <div className="grid grid-cols-2 gap-3">
          {SUGGESTED.map((s) => {
            const isPending = pendingNames.has(s.name.toLowerCase());
            const isSubmitting = submittingName === s.name;
            const hasEnough = availablePoints >= s.cost;
            const isDisabled = busy || submittingName !== null || isPending || rewardsChecking;
            return (
              <div key={s.name} className="flex flex-col gap-1">
                <button
                  type="button"
                  disabled={isDisabled}
                  aria-busy={isSubmitting || rewardsChecking || undefined}
                  onClick={() => {
                    if (rewardsChecking) return;
                    if (rewardsLocked) {
                      toast.error("Complete at least 1 quest to unlock rewards!");
                      return;
                    }
                    void submit(s.name, s.cost);
                  }}
                  aria-label={
                    rewardsChecking
                      ? `Checking reward availability for ${s.name}`
                      : rewardsLocked
                        ? "Locked: complete a quest first"
                        : isPending
                          ? `${s.name} is pending parent approval`
                          : isSubmitting
                            ? `Requesting ${s.name}`
                            : `Request ${s.name} for ${s.cost} points`
                  }
                  className={`p-4 rounded-2xl border text-left transition-colors duration-150 min-h-[90px] w-full flex flex-col justify-between ${
                    isPending
                      ? "bg-[var(--surface-soft)] border-[var(--border)] opacity-80 cursor-default"
                      : rewardsChecking
                        ? "bg-[var(--surface)] border-transparent opacity-70 cursor-wait"
                        : rewardsLocked
                          ? "bg-[var(--surface)] border-transparent cursor-pointer"
                          : hasEnough
                            ? "bg-[var(--surface)] border-transparent hover:border-[var(--primary)] shadow-sm cursor-pointer"
                            : "bg-[var(--surface)] border-dashed border-[var(--border)] hover:border-[var(--primary-soft)] cursor-pointer"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[var(--surface-pink)] text-[var(--primary-text)] flex items-center justify-center">
                      <AppIcon name={rewardsLocked ? "lock" : s.icon} size={18} />
                    </div>
                    {isPending ? (
                      <Badge variant="warning">Pending</Badge>
                    ) : (
                      <span className={`inline-flex items-center gap-1 text-sm font-bold ${hasEnough ? "text-[var(--primary-hover)]" : "text-[var(--text-muted)]"}`}>
                        {s.cost.toLocaleString("en-MY")} <AppIcon name="star" size={12} color={hasEnough ? "var(--action-text)" : "var(--text-muted)"} />
                      </span>
                    )}
                  </div>
                  <strong className="text-sm font-semibold text-[var(--ink)] line-clamp-2 leading-snug">
                    {isSubmitting ? "Sending request..." : s.name}
                  </strong>
                </button>
                <div className="flex justify-end">
                  <SpeakButton
                    compact
                    tone="celebration"
                    ariaLabel={`Listen to reward ${s.name}`}
                    text={`${s.name}. ${s.cost} reward points.`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Reward Request */}
      <div className="space-y-3">
        <SectionTitle>Custom Reward</SectionTitle>
        <Card variant="default" className="p-5 space-y-4 border border-[var(--border)]">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (rewardsChecking) return;
              if (rewardsLocked) {
                toast.error("Complete at least 1 quest to unlock rewards!");
                return;
              }
              void submit(customName, parsedCustomPts, () => {
                setCustomName("");
                setCustomPts("");
              });
            }}
          >
            <Input
              label="What reward would you like?"
              id="custom-reward-name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="E.g. Visit science museum, new drawing set"
              maxLength={MAX_CUSTOM_REWARD_NAME_LENGTH}
              className="min-h-[48px] text-base"
            />
            {isCustomDuplicate && (
              <p className="text-xs font-medium text-[var(--error)] m-0" role="alert">
                You already have a pending request for this reward.
              </p>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <label htmlFor="custom-reward-cost" className="font-semibold text-[var(--ink)]">
                  Points cost
                </label>
                <span className="tabular-nums">
                  Available: <strong>{Math.round(availablePoints).toLocaleString("en-MY")} pts</strong>
                </span>
              </div>
              <Input
                id="custom-reward-cost"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_CUSTOM_REWARD_COST}
                step={1}
                value={customPts}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || /^\d{0,5}$/.test(val)) setCustomPts(val);
                }}
                placeholder="e.g. 300"
                className="min-h-[48px] text-base tabular-nums"
              />
              <div className="flex flex-wrap gap-2" role="group" aria-label="Quick point amounts">
                {[100, 300, 500, 1000].map((preset) => {
                  const active = parsedCustomPts === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setCustomPts(String(preset));
                      }}
                      aria-pressed={active}
                      className={`inline-flex min-h-[44px] items-center gap-1 rounded-full border px-3.5 text-xs font-bold tabular-nums transition-colors ${
                        active
                          ? "border-[var(--action-text)] bg-[var(--action-tint-strong)] text-[var(--action-text)]"
                          : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-sunken)]"
                      }`}
                    >
                      {preset.toLocaleString("en-MY")} pts
                    </button>
                  );
                })}
              </div>
              {parsedCustomPts > 0 && customOverBudget && (
                <p className="text-xs font-medium text-[var(--error)] m-0" role="alert">
                  Exceeds available points ({Math.round(availablePoints).toLocaleString("en-MY")} pts
                  {pendingCost > 0 ? `, ${Math.round(pendingCost).toLocaleString("en-MY")} pts reserved` : ""}).
                </p>
              )}
            </div>

            {rewardsLocked && (
              <p className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5 m-0">
                <AppIcon name="lock" size={14} aria-hidden="true" />
                <span>Complete 1 quest to unlock custom rewards.</span>
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              disabled={rewardsChecking ? true : rewardsUnlocked ? !canSubmitCustom : busy || submittingName !== null}
              className="w-full justify-center text-sm font-bold min-h-[48px]"
            >
              {rewardsChecking
                ? "Checking..."
                : submittingName && submittingName === trimmedCustomName
                  ? "Sending request..."
                  : parsedCustomPts > 0
                    ? `Request Custom Reward (${parsedCustomPts.toLocaleString("en-MY")} pts)`
                    : "Request Custom Reward"}
            </Button>
          </form>
        </Card>
      </div>

      {/* Waiting for Parent Section */}
      {pending.length > 0 && (
        <div className="space-y-3">
          <SectionTitle>Pending Approval</SectionTitle>
          <Card variant="default" className="p-3 divide-y divide-[var(--border)]">
            {pending.map((r: (typeof pending)[number]) => (
              <div key={r.id} className="py-3 px-2 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <Badge variant="warning">Pending</Badge>
                  <strong className="text-[var(--ink)]">{r.name}</strong>
                </div>
                <span className="font-bold text-[var(--primary-text)] flex items-center gap-1">
                  {r.cost} <AppIcon name="star" size={14} color="var(--primary)" />
                </span>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* Rewards History */}
      <div className="space-y-3">
        <SectionTitle>Reward Redemptions</SectionTitle>
        {history.length === 0 ? (
          <Card variant="soft" className="p-6 text-center text-xs sm:text-sm text-[var(--text-muted)]">
            No past reward requests. Choose a reward above!
          </Card>
        ) : (
          <Card variant="default" className="p-3 divide-y divide-[var(--border)]">
            {history.map((r: (typeof history)[number]) => (
              <div key={r.id} className="py-3 px-2 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div>
                  <strong className="text-[var(--ink)] block">{r.name}</strong>
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatDate(r.created_at)} · {r.cost} pts
                  </span>
                </div>
                <div>
                  {r.status === "approved" ? (
                    <Badge variant="success">Granted</Badge>
                  ) : (
                    <Badge variant="error">Declined</Badge>
                  )}
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
