import type { TraditionalColor } from "@/data/colors";

export function rgbToHex(rgb: readonly [number, number, number]): string {
  return `#${rgb.map(value => value.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export function normalizeHex(value: string): string | null {
  const cleaned = value.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned.split("").map(char => `${char}${char}`).join("").toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(value: string): [number, number, number] | null {
  const hex = normalizeHex(value);
  if (!hex) return null;
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16)
  ];
}

export function rgbToCss(rgb: readonly [number, number, number]): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export function rgbToText(rgb: readonly [number, number, number]): string {
  return `R${rgb[0]} G${rgb[1]} B${rgb[2]}`;
}

export function cmykToText(cmyk: readonly [number, number, number, number]): string {
  return `C${cmyk[0]} M${cmyk[1]} Y${cmyk[2]} K${cmyk[3]}`;
}

export function rgbToCmyk(rgb: readonly [number, number, number]): [number, number, number, number] {
  const [r, g, b] = rgb.map(value => value / 255);
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return [0, 0, 0, 100];
  return [
    Math.round(((1 - r - k) / (1 - k)) * 100),
    Math.round(((1 - g - k) / (1 - k)) * 100),
    Math.round(((1 - b - k) / (1 - k)) * 100),
    Math.round(k * 100)
  ];
}

export function cssVarName(color: Pick<TraditionalColor, "token" | "id">): string {
  return `--color-${color.token || color.id}`;
}

export function colorDistance(
  a: readonly [number, number, number],
  b: readonly [number, number, number]
): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

export function perceptualColorDistance(
  a: readonly [number, number, number],
  b: readonly [number, number, number]
): number {
  const first = rgbToOklab(a);
  const second = rgbToOklab(b);
  return Math.sqrt(
    (first.l - second.l) ** 2 +
    (first.a - second.a) ** 2 +
    (first.b - second.b) ** 2
  ) * 100;
}

export function rgbToHsl(rgb: readonly [number, number, number]): { hue: number; saturation: number; lightness: number } {
  const [r, g, b] = rgb.map(value => value / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;

  if (max === min) {
    return { hue: 0, saturation: 0, lightness };
  }

  const delta = max - min;
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  const rawHue =
    max === r
      ? (g - b) / delta + (g < b ? 6 : 0)
      : max === g
        ? (b - r) / delta + 2
        : (r - g) / delta + 4;

  return { hue: rawHue * 60, saturation, lightness };
}

export function hslToRgb(hsl: { hue: number; saturation: number; lightness: number }): [number, number, number] {
  const hue = (((hsl.hue % 360) + 360) % 360) / 360;
  const saturation = clamp01(hsl.saturation);
  const lightness = clamp01(hsl.lightness);

  if (saturation === 0) {
    const value = Math.round(lightness * 255);
    return [value, value, value];
  }

  const q = lightness < 0.5
    ? lightness * (1 + saturation)
    : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;

  return [
    Math.round(hueToRgb(p, q, hue + 1 / 3) * 255),
    Math.round(hueToRgb(p, q, hue) * 255),
    Math.round(hueToRgb(p, q, hue - 1 / 3) * 255)
  ];
}

export function sortColorsForDisplay(colors: readonly TraditionalColor[]): TraditionalColor[] {
  return [...colors].sort((a, b) => {
    const aHsl = rgbToHsl(a.rgb);
    const bHsl = rgbToHsl(b.rgb);
    const hueDelta = aHsl.hue - bHsl.hue;
    if (Math.abs(hueDelta) > 8) return hueDelta;

    const lightnessDelta = bHsl.lightness - aHsl.lightness;
    if (Math.abs(lightnessDelta) > 0.08) return lightnessDelta;

    const saturationDelta = bHsl.saturation - aHsl.saturation;
    if (Math.abs(saturationDelta) > 0.08) return saturationDelta;

    return a.name.localeCompare(b.name, "zh-Hans-CN");
  });
}

export function findSimilarColors(
  rgb: readonly [number, number, number],
  colors: readonly TraditionalColor[],
  threshold = 28
): Array<{ color: TraditionalColor; distance: number }> {
  return colors
    .map(color => ({ color, distance: perceptualColorDistance(rgb, color.rgb) }))
    .filter(item => item.distance <= threshold)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);
}

export function generateColorScale(rgb: readonly [number, number, number]): Array<{
  label: string;
  hex: string;
  rgb: [number, number, number];
}> {
  const hsl = rgbToHsl(rgb);
  return [
    { label: "浅 24", offset: 0.24 },
    { label: "浅 12", offset: 0.12 },
    { label: "当前", offset: 0 },
    { label: "深 12", offset: -0.12 },
    { label: "深 24", offset: -0.24 }
  ].map(item => {
    const nextRgb = hslToRgb({
      hue: hsl.hue,
      saturation: hsl.saturation,
      lightness: clamp01(hsl.lightness + item.offset)
    });
    return {
      label: item.label,
      hex: rgbToHex(nextRgb),
      rgb: nextRgb
    };
  });
}

export function pickReadableTextColor(rgb: readonly [number, number, number]): "#1f1b18" | "#fffaf1" {
  return contrastRatio(rgb, [31, 27, 24]) >= contrastRatio(rgb, [255, 250, 241]) ? "#1f1b18" : "#fffaf1";
}

export function contrastRatio(
  a: readonly [number, number, number],
  b: readonly [number, number, number]
): number {
  const lighter = Math.max(relativeLuminance(a), relativeLuminance(b));
  const darker = Math.min(relativeLuminance(a), relativeLuminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

export function colorUsageHint(rgb: readonly [number, number, number]): string {
  const hsl = rgbToHsl(rgb);
  const darkTextContrast = contrastRatio(rgb, [31, 27, 24]);
  const lightTextContrast = contrastRatio(rgb, [255, 250, 241]);

  if (hsl.lightness > 0.78 && hsl.saturation < 0.32) {
    return "适合作为温润背景、纸感留白或大面积底色。";
  }
  if (darkTextContrast >= 7 || lightTextContrast >= 7) {
    return "对比度充足，适合作为标题、按钮或重点信息色。";
  }
  if (hsl.saturation > 0.55) {
    return "色彩存在感较强，适合做点缀、标记或视觉焦点。";
  }
  return "气质柔和，适合品牌辅助色、卡片背景或内容分区。";
}

export function suggestHarmonyGroups(
  rgb: readonly [number, number, number],
  colors: readonly TraditionalColor[]
): Array<{ title: string; description: string; colors: TraditionalColor[] }> {
  const hsl = rgbToHsl(rgb);
  const neutralColors = colors.filter(color => {
    const itemHsl = rgbToHsl(color.rgb);
    return itemHsl.saturation < 0.18 || color.family.includes("黑白灰") || color.family.includes("中性");
  });

  return [
    {
      title: "同色系",
      description: "保留气质，适合做柔和层次。",
      colors: nearestByHue(colors, hsl.hue, 30, rgb)
    },
    {
      title: "柔和对比",
      description: "拉开视觉层次，适合海报和重点区域。",
      colors: nearestByHue(colors, (hsl.hue + 180) % 360, 46, rgb)
    },
    {
      title: "中性色",
      description: "稳定画面，适合文字、背景和留白。",
      colors: neutralColors
        .map(color => ({ color, distance: Math.abs(rgbToHsl(color.rgb).lightness - hsl.lightness) }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 4)
        .map(item => item.color)
    }
  ].filter(group => group.colors.length);
}

export function searchColors(
  colors: readonly TraditionalColor[],
  query: string,
  family: string
): TraditionalColor[] {
  const q = query.trim().toLowerCase();
  return colors.filter(color => {
    const byFamily = family === "all" || color.family === family;
    const byQuery =
      !q ||
      color.name.toLowerCase().includes(q) ||
      color.id.toLowerCase().includes(q) ||
      color.hex.toLowerCase().includes(q);
    return byFamily && byQuery;
  });
}

export function suggestFamily(
  rgb: readonly [number, number, number],
  colors: readonly TraditionalColor[]
): string {
  return colors.reduce(
    (closest, color) => {
      const distance = colorDistance(rgb, color.rgb);
      return distance < closest.distance ? { family: color.family, distance } : closest;
    },
    { family: colors[0]?.family || "自定义色系", distance: Number.POSITIVE_INFINITY }
  ).family;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function nearestByHue(
  colors: readonly TraditionalColor[],
  targetHue: number,
  range: number,
  originRgb: readonly [number, number, number]
): TraditionalColor[] {
  return colors
    .map(color => {
      const hsl = rgbToHsl(color.rgb);
      const hueDistance = circularHueDistance(hsl.hue, targetHue);
      return {
        color,
        hueDistance,
        distance: perceptualColorDistance(originRgb, color.rgb)
      };
    })
    .filter(item => item.hueDistance <= range)
    .sort((a, b) => a.hueDistance - b.hueDistance || a.distance - b.distance)
    .slice(0, 4)
    .map(item => item.color);
}

function circularHueDistance(a: number, b: number): number {
  const diff = Math.abs((((a - b) % 360) + 540) % 360 - 180);
  return diff;
}

function relativeLuminance(rgb: readonly [number, number, number]): number {
  const [r, g, b] = rgb.map(value => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function rgbToOklab(rgb: readonly [number, number, number]): { l: number; a: number; b: number } {
  const [r, g, b] = rgb.map(value => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  };
}

function hueToRgb(p: number, q: number, t: number): number {
  let value = t;
  if (value < 0) value += 1;
  if (value > 1) value -= 1;
  if (value < 1 / 6) return p + (q - p) * 6 * value;
  if (value < 1 / 2) return q;
  if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
  return p;
}
