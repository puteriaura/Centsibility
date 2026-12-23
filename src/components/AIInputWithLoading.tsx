import { useRef, useState } from "react";
import { AppIcon } from "@/components/ui/app-icon";
import { Textarea } from "@/components/ui/textarea";
import { useAutoResizeTextarea } from "@/components/hooks/use-auto-resize-textarea";
import { cn } from "@/lib/utils";
export interface AIInputWithLoadingProps {
  id?: string;
  placeholder?: string;
  minHeight?: number;
  maxHeight?: number;
  busy: boolean;
  onSubmit: (value: string) => void | Promise<void>;
  className?: string;
}
export function AIInputWithLoading({ id = "penny-input", placeholder = "Ask Penny...", minHeight = 52, maxHeight = 120, busy, onSubmit, className }: AIInputWithLoadingProps) {
  const [value, setValue] = useState("");
  const submitting = useRef(false);
  const { textareaRef } = useAutoResizeTextarea({ minHeight, maxHeight, value });
  const submit = async () => {
    if (busy || submitting.current || !value.trim()) return;
    submitting.current = true;
    try { await onSubmit(value.trim()); setValue(""); }
    finally { submitting.current = false; }
  };
  return <div className={cn("w-full px-3 pt-2.5 pb-1.5", className)}>
    <label htmlFor={id} className="sr-only">Ask Penny</label>
    <div className="relative flex items-end">
      <Textarea
        id={id}
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void submit(); } }}
        placeholder={placeholder}
        maxLength={2000}
        disabled={busy}
        className="resize-none rounded-2xl border-[var(--line-strong)] bg-[var(--surface-soft,var(--canvas))] pl-4 py-3 text-base leading-snug text-[var(--ink)] placeholder:text-[var(--text-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
        style={{ minHeight, maxHeight, paddingRight: 56 }}
      />
      <button
        type="button"
        onClick={() => void submit()}
        disabled={busy || !value.trim()}
        aria-label="Send message to Penny"
        style={{ width: 44, height: 44, minWidth: 44, minHeight: 44, right: 4, bottom: 4 }}
        className="absolute flex items-center justify-center rounded-xl bg-[var(--primary)] text-white transition-transform active:scale-95 disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
      >
        <AppIcon name="send" size={20} aria-hidden="true" />
      </button>
    </div>
    {busy && <p className="mt-1 mb-0 text-xs text-[var(--text-secondary)]">Waiting for Penny’s answer...</p>}
  </div>;
}
