import sharp from "sharp";
import type { StyleId } from "./styles";
import { hashString } from "./hash";

const POLLINATIONS_BASE = "https://gen.pollinations.ai/image";

const DEMO_GRADIENTS: Record<
  StyleId,
  { from: string; to: string }
> = {
  "3d": { from: "#4f46e5", to: "#06b6d4" },
  pixel: { from: "#15803d", to: "#ca8a04" },
  watercolor: { from: "#e879a9", to: "#7dd3fc" },
};

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function fetchPollinationsImage(
  prompt: string,
): Promise<Buffer | null> {
  const key = process.env.POLLINATIONS_API_KEY?.trim();
  if (!key) return null;

  const url = new URL(
    `${POLLINATIONS_BASE}/${encodeURIComponent(prompt)}`,
  );
  url.searchParams.set("width", "120");
  url.searchParams.set("height", "120");

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${key}`,
    },
    signal: AbortSignal.timeout(120_000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Pollinations image failed (${res.status}): ${text.slice(0, 200)}`,
    );
  }

  const buf = Buffer.from(await res.arrayBuffer());
  return sharp(buf)
    .resize(120, 120, { fit: "cover", position: "attention" })
    .webp({ quality: 88 })
    .toBuffer();
}

export async function buildDemoWebp(
  prompt: string,
  style: StyleId,
): Promise<Buffer> {
  const g = DEMO_GRADIENTS[style];
  const short = escapeXml(prompt.trim().slice(0, 48) || "Preview");
  const label = style.toUpperCase();
  const accent = `#${(hashString(prompt) & 0xffffff).toString(16).padStart(6, "0")}`;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="120" height="120" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${g.from}"/>
      <stop offset="100%" stop-color="${g.to}"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" fill="url(#bg)"/>
  <rect x="8" y="8" width="104" height="104" rx="12" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
  <text x="60" y="52" text-anchor="middle" fill="white" font-size="9" font-family="system-ui,sans-serif">${short}</text>
  <text x="60" y="72" text-anchor="middle" fill="white" font-size="8" font-family="system-ui,sans-serif" opacity="0.85">${label} · demo</text>
</svg>`;

  return sharp(Buffer.from(svg)).webp({ quality: 82 }).toBuffer();
}

export async function resolveWebpImage(
  prompt: string,
  style: StyleId,
): Promise<{ buffer: Buffer; source: "pollinations" | "demo" }> {
  try {
    const fromApi = await fetchPollinationsImage(prompt);
    if (fromApi) return { buffer: fromApi, source: "pollinations" };
  } catch {
    // fall through to demo
  }
  const buffer = await buildDemoWebp(prompt, style);
  return { buffer, source: "demo" };
}
