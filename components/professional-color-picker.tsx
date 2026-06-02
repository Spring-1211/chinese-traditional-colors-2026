"use client";

import { type CSSProperties, type PointerEvent, useEffect, useMemo, useState } from "react";
import type { TraditionalColor } from "@/data/colors";
import {
  cmykToText,
  colorUsageHint,
  contrastRatio,
  findSimilarColors,
  generateColorScale,
  hexToRgb,
  hslToRgb,
  normalizeHex,
  pickReadableTextColor,
  rgbToCmyk,
  rgbToCss,
  rgbToHex,
  rgbToHsl,
  rgbToText,
  suggestHarmonyGroups,
  suggestFamily
} from "@/lib/color-utils";

type ProfessionalColorPickerProps = {
  value: string;
  colors: readonly TraditionalColor[];
  onApply: (hex: string) => void;
  onClose: () => void;
};

const fallbackHex = "#C35C6A";
const recentColorsKey = "traditionalColorRecentPickerColors";

export function ProfessionalColorPicker({ value, colors, onApply, onClose }: ProfessionalColorPickerProps) {
  const initialHex = normalizeHex(value) || fallbackHex;
  const [draftHex, setDraftHex] = useState(initialHex);
  const [hexText, setHexText] = useState(initialHex);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const originalRgb = hexToRgb(initialHex) || [195, 92, 106];
  const rgb = hexToRgb(draftHex) || [195, 92, 106];
  const hsl = rgbToHsl(rgb);
  const hue = Math.round(hsl.hue);
  const saturation = Math.round(hsl.saturation * 100);
  const lightness = Math.round(hsl.lightness * 100);
  const cmyk = rgbToCmyk(rgb);
  const similarColors = useMemo(() => findSimilarColors(rgb, colors, 32), [colors, rgb]);
  const suggestedFamily = useMemo(() => suggestFamily(rgb, colors), [colors, rgb]);
  const colorScale = useMemo(() => generateColorScale(rgb), [rgb]);
  const harmonyGroups = useMemo(() => suggestHarmonyGroups(rgb, colors), [colors, rgb]);
  const readableTextColor = pickReadableTextColor(rgb);
  const darkContrast = contrastRatio(rgb, [31, 27, 24]);
  const lightContrast = contrastRatio(rgb, [255, 250, 241]);
  const usageHint = colorUsageHint(rgb);
  const exactMatch = useMemo(
    () => colors.find(color => color.hex.toUpperCase() === draftHex),
    [colors, draftHex]
  );

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(recentColorsKey) || "[]");
      if (Array.isArray(saved)) {
        setRecentColors(saved.filter(item => typeof item === "string").slice(0, 10));
      }
    } catch {
      setRecentColors([]);
    }
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function updateHex(nextHex: string) {
    const normalized = normalizeHex(nextHex);
    setHexText(nextHex.toUpperCase());
    if (!normalized) return;
    setDraftHex(normalized);
    setHexText(normalized);
  }

  function setValidHex(nextHex: string) {
    const normalized = normalizeHex(nextHex) || fallbackHex;
    setDraftHex(normalized);
    setHexText(normalized);
  }

  function rememberColor(hex: string) {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    setRecentColors(current => {
      const next = [normalized, ...current.filter(item => item !== normalized)].slice(0, 10);
      localStorage.setItem(recentColorsKey, JSON.stringify(next));
      return next;
    });
  }

  function updateFromHsl(next: { hue?: number; saturation?: number; lightness?: number }) {
    const nextRgb = hslToRgb({
      hue: clampNumber(next.hue ?? hue, 0, 360),
      saturation: clampNumber(next.saturation ?? saturation, 0, 100) / 100,
      lightness: clampNumber(next.lightness ?? lightness, 0, 100) / 100
    });
    setValidHex(rgbToHex(nextRgb));
  }

  function updateRgb(channel: 0 | 1 | 2, rawValue: string) {
    const value = Number.parseInt(rawValue, 10);
    if (!Number.isFinite(value)) return;
    const nextRgb: [number, number, number] = [...rgb] as [number, number, number];
    nextRgb[channel] = Math.round(clampNumber(value, 0, 255));
    setValidHex(rgbToHex(nextRgb));
  }

  function updateColorField(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = clampNumber((event.clientX - rect.left) / rect.width, 0, 1);
    const y = clampNumber((event.clientY - rect.top) / rect.height, 0, 1);
    updateFromHsl({
      saturation: Math.round(x * 100),
      lightness: Math.round((1 - y) * 100)
    });
  }

  return (
    <div
      className="picker-overlay"
      role="presentation"
      onPointerDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="professional-picker" role="dialog" aria-modal="true" aria-label="专业调色器">
        <div className="picker-header">
          <div>
            <p>专业调色器</p>
            <h2>{draftHex}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="关闭专业调色器">关闭</button>
        </div>

        <div className="picker-compare" aria-label="原始颜色与当前颜色对比">
          <button type="button" onClick={() => setValidHex(initialHex)}>
            <span style={{ background: rgbToCss(originalRgb) }} />
            <b>原始色</b>
            <em>{initialHex}</em>
          </button>
          <div className="picker-preview" style={{ background: rgbToCss(rgb), color: readableTextColor }}>
            <span>{draftHex}</span>
          </div>
        </div>

        <div
          className="picker-field"
          style={{ "--picker-hue": `hsl(${hue}, 100%, 50%)` } as CSSProperties}
          onPointerDown={event => {
            event.currentTarget.setPointerCapture(event.pointerId);
            updateColorField(event);
          }}
          onPointerMove={event => {
            if (event.buttons === 1) updateColorField(event);
          }}
        >
          <span
            className="picker-target"
            style={{
              left: `${saturation}%`,
              top: `${100 - lightness}%`
            }}
          />
        </div>

        <div className="picker-sliders">
          <Slider
            label="色相"
            value={hue}
            min={0}
            max={360}
            track="linear-gradient(90deg, hsl(0, 90%, 56%), hsl(45, 90%, 56%), hsl(90, 80%, 50%), hsl(160, 76%, 48%), hsl(220, 82%, 56%), hsl(280, 80%, 58%), hsl(360, 90%, 56%))"
            onChange={next => updateFromHsl({ hue: next })}
          />
          <Slider
            label="饱和度"
            value={saturation}
            min={0}
            max={100}
            track={`linear-gradient(90deg, hsl(${hue}, 0%, ${lightness}%), hsl(${hue}, 100%, ${lightness}%))`}
            onChange={next => updateFromHsl({ saturation: next })}
          />
          <Slider
            label="明度"
            value={lightness}
            min={0}
            max={100}
            track={`linear-gradient(90deg, hsl(${hue}, ${saturation}%, 8%), hsl(${hue}, ${saturation}%, 50%), hsl(${hue}, ${saturation}%, 94%))`}
            onChange={next => updateFromHsl({ lightness: next })}
          />
        </div>

        <div className="picker-values" aria-label="颜色数值">
          <label>
            <span>HEX</span>
            <input value={hexText} aria-invalid={!normalizeHex(hexText)} onChange={event => updateHex(event.target.value)} />
          </label>
          <label>
            <span>R</span>
            <input type="number" min="0" max="255" value={rgb[0]} onChange={event => updateRgb(0, event.target.value)} />
          </label>
          <label>
            <span>G</span>
            <input type="number" min="0" max="255" value={rgb[1]} onChange={event => updateRgb(1, event.target.value)} />
          </label>
          <label>
            <span>B</span>
            <input type="number" min="0" max="255" value={rgb[2]} onChange={event => updateRgb(2, event.target.value)} />
          </label>
        </div>

        <div className="picker-readout">
          <span>{rgbToText(rgb)}</span>
          <span>{cmykToText(cmyk)}</span>
          <span>H{hue} S{saturation} L{lightness}</span>
        </div>

        <div className="picker-insight">
          <p>{exactMatch ? `已存在相同颜色：${exactMatch.name}` : `建议归入：${suggestedFamily}`}</p>
          <p>{usageHint}</p>
          <div className="contrast-card">
            <span>黑字 {darkContrast.toFixed(1)}:1</span>
            <span>白字 {lightContrast.toFixed(1)}:1</span>
            <b>{readableTextColor === "#1f1b18" ? "推荐深色文字" : "推荐浅色文字"}</b>
          </div>
          <div className="picker-similar" aria-label="相似传统色">
            {similarColors.map(item => (
              <button key={item.color.id} type="button" onClick={() => setValidHex(item.color.hex)}>
                <span style={{ background: rgbToCss(item.color.rgb) }} />
                <b>{item.color.name}</b>
                <em>Δ {item.distance.toFixed(1)}</em>
              </button>
            ))}
          </div>
        </div>

        <section className="picker-section" aria-label="深浅色阶">
          <div className="picker-section-head">
            <h3>深浅色阶</h3>
            <p>用于背景、边框、悬停和层级延展。</p>
          </div>
          <div className="scale-strip">
            {colorScale.map(item => (
              <button key={item.label} type="button" onClick={() => setValidHex(item.hex)}>
                <span style={{ background: rgbToCss(item.rgb), color: pickReadableTextColor(item.rgb) }}>{item.label}</span>
                <b>{item.hex}</b>
              </button>
            ))}
          </div>
        </section>

        <section className="picker-section" aria-label="搭配推荐">
          <div className="picker-section-head">
            <h3>搭配推荐</h3>
            <p>从现有传统色中挑选，可点击套用。</p>
          </div>
          <div className="harmony-groups">
            {harmonyGroups.map(group => (
              <article key={group.title}>
                <div>
                  <h4>{group.title}</h4>
                  <p>{group.description}</p>
                </div>
                <div className="harmony-colors">
                  {group.colors.map(color => (
                    <button key={color.id} type="button" onClick={() => setValidHex(color.hex)} aria-label={`选择${color.name}`}>
                      <span style={{ background: rgbToCss(color.rgb) }} />
                      <b>{color.name}</b>
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {recentColors.length > 0 && (
          <section className="picker-section" aria-label="最近颜色">
            <div className="picker-section-head">
              <h3>最近颜色</h3>
              <p>快速回到刚才试过的颜色。</p>
            </div>
            <div className="recent-colors">
              {recentColors.map(item => {
                const itemRgb = hexToRgb(item) || rgb;
                return (
                  <button key={item} type="button" onClick={() => setValidHex(item)} aria-label={`选择${item}`}>
                    <span style={{ background: rgbToCss(itemRgb) }} />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div className="picker-footer">
          <button type="button" onClick={onClose}>取消</button>
          <button
            type="button"
            className="primary-action"
            onClick={() => {
              rememberColor(draftHex);
              onApply(draftHex);
            }}
          >
            应用到新增颜色
          </button>
        </div>
      </section>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  track,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  track: string;
  onChange: (value: number) => void;
}) {
  return (
    <label>
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        style={{ "--slider-track": track } as CSSProperties}
        onChange={event => onChange(Number(event.target.value))}
      />
      <em>{value}</em>
    </label>
  );
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}
