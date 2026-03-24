import { NextResponse } from "next/server";
import { buildImagePrompt, isStyleId } from "@/lib/styles";
import { buildLottieJson } from "@/lib/lottie";
import { resolveWebpImage } from "@/lib/image";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Expected JSON object" }, { status: 400 });
  }

  const prompt =
    "prompt" in body && typeof (body as { prompt?: unknown }).prompt === "string"
      ? (body as { prompt: string }).prompt
      : "";
  const styleRaw =
    "style" in body ? (body as { style?: unknown }).style : undefined;

  if (!prompt.trim()) {
    return NextResponse.json(
      { error: "Prompt is required" },
      { status: 400 },
    );
  }

  if (!isStyleId(styleRaw)) {
    return NextResponse.json(
      { error: "Invalid style (use 3d, pixel, or watercolor)" },
      { status: 400 },
    );
  }

  const imagePrompt = buildImagePrompt(prompt, styleRaw);

  try {
    const { buffer, source } = await resolveWebpImage(imagePrompt, styleRaw);
    const lottie = buildLottieJson(prompt, styleRaw);

    return NextResponse.json({
      image: `data:image/webp;base64,${buffer.toString("base64")}`,
      imageSource: source,
      lottie,
      meta: {
        width: 120,
        height: 120,
        animationSeconds: 4,
        frames: 120,
        fps: 30,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
