"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { DEFAULT_STYLE, STYLES, type StyleId } from "@/lib/styles";
import { StyleModal } from "./StyleModal";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

type GenResponse = {
  image: string;
  imageSource: "pollinations" | "demo";
  lottie: object;
  meta: {
    width: number;
    height: number;
    animationSeconds: number;
    frames: number;
    fps: number;
  };
};

export function Generator() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<StyleId>(DEFAULT_STYLE);
  const [draftStyle, setDraftStyle] = useState<StyleId>(DEFAULT_STYLE);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenResponse | null>(null);

  const styleLabel = useMemo(
    () => STYLES.find((s) => s.id === style)?.label ?? style,
    [style],
  );

  const openModal = () => {
    setDraftStyle(style);
    setModalOpen(true);
  };

  const handleModalClosed = (reason: "apply" | "dismiss") => {
    if (reason === "apply") {
      setStyle(draftStyle);
    }
    setModalOpen(false);
  };

  const generate = async () => {
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Request failed");
        return;
      }
      setResult(data as GenResponse);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const downloadJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result.lottie, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "animation.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8 px-4 py-12">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Image &amp; Lottie generator
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          120×120 WebP still + template Lottie (4s). Pollinations image API is
          free tier with a key; without a key you get a local demo image.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Prompt
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          placeholder='e.g. "a tiny robot waving"'
          className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none ring-indigo-500/0 transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-50"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openModal}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Style: {styleLabel}
          </button>
          <span className="text-xs text-zinc-500 dark:text-zinc-500">
            Opens style modal
          </span>
        </div>
      </div>

      <button
        type="button"
        disabled={loading || !prompt.trim()}
        onClick={generate}
        className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Generating…" : "Generate"}
      </button>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}

      {result && (
        <section className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Image source:{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {result.imageSource === "pollinations" ? "Pollinations" : "Demo (no API key)"}
              </span>
            </p>
            <button
              type="button"
              onClick={downloadJson}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              Download Lottie JSON
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                WebP (120×120)
              </h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result.image}
                alt="Generated"
                width={120}
                height={120}
                className="rounded-lg border border-zinc-200 dark:border-zinc-700"
              />
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Lottie ({result.meta.animationSeconds}s)
              </h3>
              <div className="flex h-[120px] w-[120px] items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950">
                <Lottie animationData={result.lottie} loop className="h-[120px] w-[120px]" />
              </div>
            </div>
          </div>
        </section>
      )}

      <StyleModal
        open={modalOpen}
        draftStyle={draftStyle}
        onDraftChange={setDraftStyle}
        onClosed={handleModalClosed}
      />
    </div>
  );
}
