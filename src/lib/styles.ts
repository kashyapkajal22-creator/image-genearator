export type StyleId = "3d" | "pixel" | "watercolor";

export const STYLES: {
  id: StyleId;
  label: string;
  description: string;
}[] = [
  {
    id: "3d",
    label: "3D",
    description: "Soft lighting, dimensional shapes, subtle gloss",
  },
  {
    id: "pixel",
    label: "Pixel",
    description: "Retro 8-bit look, crisp pixels, limited palette",
  },
  {
    id: "watercolor",
    label: "Watercolor",
    description: "Soft washes, paper texture, organic edges",
  },
];

export const DEFAULT_STYLE: StyleId = "3d";

const STYLE_IMAGE_SUFFIX: Record<StyleId, string> = {
  "3d":
    "3D render, soft studio lighting, clean materials, centered icon, square canvas",
  pixel:
    "pixel art, 8-bit style, crisp pixels, limited color palette, centered sprite, square canvas",
  watercolor:
    "watercolor illustration, soft pigment edges, paper texture, centered subject, square canvas",
};

export function buildImagePrompt(userPrompt: string, style: StyleId): string {
  const trimmed = userPrompt.trim();
  const suffix = STYLE_IMAGE_SUFFIX[style];
  return `${trimmed}. ${suffix}. Single clear subject, fills frame, 120x120 icon`;
}

export function isStyleId(value: unknown): value is StyleId {
  return value === "3d" || value === "pixel" || value === "watercolor";
}
