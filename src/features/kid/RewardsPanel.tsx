import { useRef, useState } from "react";
import { SUGGESTED_REWARDS as SUGGESTED } from "../../../supabase/functions/_shared/reward-catalogue";
import { Card } from "@/components/ui/card";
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
}

export function RewardsPanel({
  onGoToQuests,
  kidState,
  onRefresh,
  completedQuestsCount,
}: RewardsPanelProps) {
  const localKidData = useKidData();
  const data = kidState !== undefined ? kidState : localKidData.data;
  const refresh = onRefresh ?? localKidData.refresh;
  const { busy, run } = useMoneyAction();
  const submittingRef = useRef(false);
  const [submittingName, setSubmittingName] = useState<string | null>(null);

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
  const rewardsUnlocked =
    Math.max(questsCompleted, completedQuestsCount ?? 0) >= 1 || quizTotalCorrect >= 3;

  const submit = async (n: string, cost: number) => {
    const rewardName = n.trim();
    if (!code || !rewardName) return;
    if (submittingRef.current || busy) return;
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
          refresh,
        },
      );
    } finally {
      submittingRef.current = false;
      setSubmittingName(null);
    }
  };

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

        {!rewardsUnlocked && (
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
            const isDisabled = busy || submittingName !== null || isPending;
            return (
              <div key={s.name} className="flex flex-col gap-1">
                <button
                  type="button"
                  disabled={isDisabled}
                  aria-busy={isSubmitting || undefined}
                  onClick={() => {
                    if (!rewardsUnlocked) {
                      toast.error("Complete at least 1 quest to unlock rewards!");
                      return;
                    }
                    void submit(s.name, s.cost);
                  }}
                  aria-label={
                    !rewardsUnlocked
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
                      : !rewardsUnlocked
                        ? "bg-[var(--surface)] border-transparent cursor-pointer"
                        : hasEnough
                          ? "bg-[var(--surface)] border-transparent hover:border-[var(--primary)] shadow-sm cursor-pointer"
                          : "bg-[var(--surface)] border-dashed border-[var(--border)] hover:border-[var(--primary-soft)] cursor-pointer"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[var(--surface-pink)] text-[var(--primary-text)] flex items-center justify-center">
                      <AppIcon name={!rewardsUnlocked ? "lock" : s.icon} size={18} />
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
