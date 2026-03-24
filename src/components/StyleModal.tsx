"use client";

import { useEffect, useId, useRef } from "react";
import type { StyleId } from "@/lib/styles";
import { STYLES } from "@/lib/styles";

type Props = {
  open: boolean;
  draftStyle: StyleId;
  onDraftChange: (s: StyleId) => void;
  onClosed: (reason: "apply" | "dismiss") => void;
};

export function StyleModal({
  open,
  draftStyle,
  onDraftChange,
  onClosed,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    }
  }, [open]);

  const handleDialogClose = () => {
    const el = dialogRef.current;
    const reason = el?.returnValue === "apply" ? "apply" : "dismiss";
    onClosed(reason);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleDialogClose}
      className="w-[min(100%-2rem,28rem)] rounded-2xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
    >
      <div className="flex flex-col gap-4 p-6">
        <div>
          <h2 id={titleId} className="text-lg font-semibold tracking-tight">
            Choose a style
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Styles change the image prompt and the look of the template Lottie.
          </p>
        </div>

        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Style">
          {STYLES.map((s) => {
            const selected = draftStyle === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onDraftChange(s.id)}
                className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                  selected
                    ? "border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/50"
                    : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-600 dark:hover:border-zinc-500"
                }`}
              >
                <div className="font-medium">{s.label}</div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400">
                  {s.description}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => dialogRef.current?.close("apply")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Apply
          </button>
        </div>
      </div>
    </dialog>
  );
}
