import type { StyleId } from "./styles";
import { hashString, rgbFromSeed, secondaryRgb } from "./hash";

const FR = 30;
const DURATION_FRAMES = 120; // 4s at 30fps

type Rgba = [number, number, number, number];

function styleAccent(style: StyleId, seed: number): Rgba {
  const base = rgbFromSeed(seed);
  const [r, g, b] = base;
  switch (style) {
    case "3d":
      return [Math.min(1, r * 1.1), Math.min(1, g * 1.05), Math.min(1, b * 1.15), 1];
    case "pixel":
      return [
        Math.round(r * 7) / 7,
        Math.round(g * 7) / 7,
        Math.round(b * 7) / 7,
        1,
      ];
    case "watercolor":
      return [r * 0.85 + 0.1, g * 0.85 + 0.1, b * 0.85 + 0.12, 0.92];
    default:
      return [r, g, b, 1];
  }
}

function styleSecondary(style: StyleId, seed: number): Rgba {
  const s = secondaryRgb(seed ^ 0x9e3779b9);
  switch (style) {
    case "3d":
      return [s[0] * 0.7 + 0.15, s[1] * 0.7 + 0.15, s[2] * 0.7 + 0.2, 1];
    case "pixel":
      return [
        Math.round(s[0] * 5) / 5,
        Math.round(s[1] * 5) / 5,
        Math.round(s[2] * 5) / 5,
        1,
      ];
    case "watercolor":
      return [s[0] * 0.6 + 0.25, s[1] * 0.6 + 0.22, s[2] * 0.55 + 0.2, 0.75];
    default:
      return [s[0], s[1], s[2], 1];
  }
}

/**
 * Semi-generative Lottie: fixed motion, colors derived from prompt + style.
 */
export function buildLottieJson(prompt: string, style: StyleId): object {
  const seed = hashString(`${style}:${prompt}`);
  const fillA = styleAccent(style, seed);
  const fillB = styleSecondary(style, seed ^ 0xdeadbeef);

  return {
    v: "5.7.4",
    fr: FR,
    ip: 0,
    op: DURATION_FRAMES,
    w: 120,
    h: 120,
    nm: "Sticker",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: "Ring",
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: {
            a: 1,
            k: [
              {
                i: { x: [0.667], y: [1] },
                o: { x: [0.333], y: [0] },
                t: 0,
                s: [0],
              },
              {
                t: DURATION_FRAMES,
                s: [360],
              },
            ],
          },
          p: { a: 0, k: [60, 60, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            it: [
              {
                ty: "el",
                d: 1,
                s: { a: 0, k: [72, 72] },
                p: { a: 0, k: [0, 0] },
                nm: "Ellipse",
              },
              {
                ty: "st",
                c: { a: 0, k: fillB },
                o: { a: 0, k: 100 },
                w: { a: 0, k: style === "pixel" ? 4 : 3 },
                lc: 2,
                lj: 2,
                nm: "Stroke",
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
            nm: "Ring group",
            np: 3,
          },
        ],
        ip: 0,
        op: DURATION_FRAMES,
        st: 0,
        bm: 0,
      },
      {
        ddd: 0,
        ind: 2,
        ty: 4,
        nm: "Core",
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: {
            a: 1,
            k: [
              {
                i: { x: [0.667], y: [1] },
                o: { x: [0.333], y: [0] },
                t: 0,
                s: [0],
              },
              {
                t: DURATION_FRAMES,
                s: [-360],
              },
            ],
          },
          p: { a: 0, k: [60, 60, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              {
                i: { x: [0.667, 0.667, 0.667], y: [1, 1, 1] },
                o: { x: [0.333, 0.333, 0.333], y: [0, 0, 0] },
                t: 0,
                s: [88, 88, 100],
              },
              {
                i: { x: [0.667, 0.667, 0.667], y: [1, 1, 1] },
                o: { x: [0.333, 0.333, 0.333], y: [0, 0, 0] },
                t: 60,
                s: [102, 102, 100],
              },
              {
                t: DURATION_FRAMES,
                s: [88, 88, 100],
              },
            ],
          },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            it: [
              {
                ty: "el",
                d: 1,
                s: { a: 0, k: [44, 44] },
                p: { a: 0, k: [0, 0] },
                nm: "Ellipse",
              },
              {
                ty: "fl",
                c: { a: 0, k: fillA },
                o: { a: 0, k: style === "watercolor" ? 85 : 100 },
                nm: "Fill",
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
            nm: "Core group",
            np: 3,
          },
        ],
        ip: 0,
        op: DURATION_FRAMES,
        st: 0,
        bm: 0,
      },
    ],
  };
}
