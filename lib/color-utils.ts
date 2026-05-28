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
  threshold = 58
): Array<{ color: TraditionalColor; distance: number }> {
  return colors
    .map(color => ({ color, distance: colorDistance(rgb, color.rgb) }))
    .filter(item => item.distance <= threshold)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);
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
