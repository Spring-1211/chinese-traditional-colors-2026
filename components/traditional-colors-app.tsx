"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import type { TraditionalColor } from "@/data/colors";
import { familyLabels, familyOrder } from "@/data/families";
import {
  cmykToText,
  cssVarName,
  findSimilarColors,
  hexToRgb,
  normalizeHex,
  rgbToCmyk,
  rgbToCss,
  rgbToHsl,
  rgbToHex,
  rgbToText,
  searchColors,
  sortColorsForDisplay,
  suggestFamily
} from "@/lib/color-utils";
import { ColorCard } from "./color-card";
import { ProfessionalColorPicker } from "./professional-color-picker";

type TraditionalColorsAppProps = {
  colors: readonly TraditionalColor[];
};

type UserColor = TraditionalColor & {
  inSpectrum?: boolean;
};

const customColorsKey = "traditionalColorCustomColors";
const favoritesKey = "traditionalColorFavorites";
const exportFileNames = {
  css: "traditional-colors-palette.css",
  json: "traditional-colors-palette.json",
  markdown: "traditional-colors-palette.md"
} as const;
const exportMimeTypes = {
  css: "text/css;charset=utf-8",
  json: "application/json;charset=utf-8",
  markdown: "text/markdown;charset=utf-8"
} as const;

export function TraditionalColorsApp({ colors }: TraditionalColorsAppProps) {
  const paletteRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [customColors, setCustomColors] = useState<UserColor[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteScrollRequest, setPaletteScrollRequest] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState<TraditionalColor | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftHex, setDraftHex] = useState("#C35C6A");
  const [saveToSpectrum, setSaveToSpectrum] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const savedColors = JSON.parse(localStorage.getItem(customColorsKey) || "[]");
      if (Array.isArray(savedColors)) {
        setCustomColors(savedColors.filter(isUserColor));
      }
    } catch {
      setCustomColors([]);
    }

    try {
      const saved = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
      if (Array.isArray(saved)) {
        setFavorites(saved.filter(id => typeof id === "string"));
      }
    } catch {
      setFavorites([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(favoritesKey, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(customColorsKey, JSON.stringify(customColors));
  }, [customColors]);

  const spectrumColors = useMemo(
    () => [...colors, ...customColors.filter(color => color.inSpectrum)],
    [colors, customColors]
  );
  const paletteSourceColors = useMemo(() => [...colors, ...customColors], [colors, customColors]);
  const filteredColors = useMemo(
    () => sortColorsForDisplay(searchColors(spectrumColors, query, family)),
    [spectrumColors, query, family]
  );
  const familyAccentColors = useMemo(() => {
    return Object.fromEntries(
      familyOrder.map(item => {
        const group = sortColorsForDisplay(spectrumColors.filter(color => color.family === item));
        const accent = group.find(color => rgbToHsl(color.rgb).lightness > 0.56) || group[Math.floor(group.length / 2)];
        return [item, accent?.rgb || [245, 241, 234]];
      })
    ) as Record<string, readonly [number, number, number]>;
  }, [spectrumColors]);
  const favoriteColors = useMemo(
    () => favorites.map(id => paletteSourceColors.find(color => color.id === id)).filter(Boolean) as TraditionalColor[],
    [paletteSourceColors, favorites]
  );
  const draftRgb = useMemo(() => hexToRgb(draftHex), [draftHex]);
  const normalizedDraftHex = normalizeHex(draftHex);
  const suggestedFamily = draftRgb ? suggestFamily(draftRgb, colors) : familyOrder[0];
  const similarColors = draftRgb ? findSimilarColors(draftRgb, paletteSourceColors, 58) : [];
  const exactMatch = normalizedDraftHex
    ? paletteSourceColors.find(color => color.hex.toUpperCase() === normalizedDraftHex)
    : undefined;

  useEffect(() => {
    const knownIds = new Set(paletteSourceColors.map(color => color.id));
    setFavorites(current => current.filter(id => knownIds.has(id)));
  }, [paletteSourceColors]);

  useEffect(() => {
    if (!favoriteColors.length) setExportOpen(false);
  }, [favoriteColors.length]);

  useEffect(() => {
    if (!paletteScrollRequest || !paletteOpen) return;
    const scrollToPalette = () => {
      const palette = paletteRef.current;
      if (!palette) return;
      const top = palette.getBoundingClientRect().top + window.scrollY - 112;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    };
    const frame = window.requestAnimationFrame(scrollToPalette);
    const timer = window.setTimeout(scrollToPalette, 80);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [paletteOpen, paletteScrollRequest]);

  function toggleFavorite(id: string) {
    setFavorites(current => (current.includes(id) ? current.filter(item => item !== id) : [...current, id]));
  }

  function showPalette() {
    setPaletteOpen(true);
    setPaletteScrollRequest(request => request + 1);
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setNotice("已复制到剪贴板");
    window.setTimeout(() => setNotice(""), 1400);
  }

  function exportPalette(format: keyof typeof exportFileNames) {
    if (format === "css") {
      return favoriteColors.map(color => `${cssVarName(color)}: ${color.hex};`).join("\n");
    }
    if (format === "json") {
      return JSON.stringify(
        favoriteColors.map(color => ({
          name: color.name,
          hex: color.hex,
          rgb: color.rgb,
          cmyk: color.cmyk,
          family: color.family
        })),
        null,
        2
      );
    }
    return [
      "| 色名 | HEX | RGB | CMYK | 色系 |",
      "| --- | --- | --- | --- | --- |",
      ...favoriteColors.map(color => `| ${color.name} | ${color.hex} | ${rgbToText(color.rgb)} | ${cmykToText(color.cmyk)} | ${color.family} |`)
    ].join("\n");
  }

  async function copyPalette(format: keyof typeof exportFileNames) {
    await copyText(exportPalette(format));
    setExportOpen(false);
  }

  function downloadPalette(format: keyof typeof exportFileNames) {
    const blob = new Blob([exportPalette(format)], { type: exportMimeTypes[format] });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = exportFileNames[format];
    anchor.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
    setNotice("已生成导出文件");
    window.setTimeout(() => setNotice(""), 1400);
  }

  function addCustomColor() {
    if (!draftRgb || !normalizedDraftHex) {
      setNotice("请输入正确的 HEX 色值");
      return;
    }
    if (exactMatch) {
      setNotice(`已存在相同颜色：${exactMatch.name}`);
      return;
    }
    const name = draftName.trim() || "未命名色";
    const color: UserColor = {
      id: `custom-${Date.now()}`,
      token: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `custom-${Date.now()}`,
      name,
      family: suggestedFamily,
      rgb: draftRgb,
      cmyk: rgbToCmyk(draftRgb),
      hex: rgbToHex(draftRgb),
      source: "用户自定义调色盘",
      story: `${name} 是用户在调色盘中新增的自定义颜色，系统依据相近色自动归入「${suggestedFamily}」。`,
      usage: "适合保存个人项目、品牌稿或灵感采样中的候选色，可导出为 CSS、JSON 或 Markdown。",
      inSpectrum: saveToSpectrum
    };
    setCustomColors(current => [...current, color]);
    setFavorites(current => (current.includes(color.id) ? current : [...current, color.id]));
    setPaletteOpen(true);
    setAddOpen(false);
    setDraftName("");
    setNotice(`${name} 已加入我的调色盘`);
  }

  return (
    <>
        <header className="site-header">
          <h1>中国传统色</h1>
        <p>{spectrumColors.length} 色 · {familyOrder.length} 系</p>
      </header>

      <main className="shell">
        <section className="toolbar" aria-label="色谱工具">
          <label className="searchbox">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">搜索色名</span>
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索色名、HEX 或编号" />
          </label>
          <button
            type="button"
            className="palette-toggle"
            aria-expanded={paletteOpen}
            onClick={showPalette}
          >
            <span>我的调色盘</span>
            <span className="palette-count">{favoriteColors.length}</span>
          </button>
        </section>

        <nav className="filters" aria-label="按色系筛选">
          {["all", ...familyOrder].map(item => (
            <button
              key={item}
              type="button"
              className={`filter-chip${family === item ? " active" : ""}`}
              style={filterChipStyle(item, family, familyAccentColors)}
              aria-pressed={family === item}
              onClick={() => setFamily(item)}
            >
              {familyLabels[item] || item}
            </button>
          ))}
        </nav>

        {(paletteOpen || favoriteColors.length > 0) && (
          <section className="personal-palette" aria-label="我的调色盘" ref={paletteRef}>
            <div className="palette-head">
              <h2>我的调色盘 · {favoriteColors.length} 色</h2>
              <div className="palette-actions">
                <div className="export-box">
                  <button
                    type="button"
                    className="export-toggle"
                    aria-expanded={exportOpen}
                    onClick={() => setExportOpen(open => !open)}
                    disabled={!favoriteColors.length}
                  >
                    导出
                  </button>
                  {exportOpen && (
                    <div className="export-menu" role="menu" aria-label="导出我的调色盘">
                      {(["css", "json", "markdown"] as const).map(format => (
                        <div className="export-row" key={format}>
                          <b>{format.toUpperCase()}</b>
                          <button type="button" onClick={() => copyPalette(format)}>复制</button>
                          <button type="button" onClick={() => downloadPalette(format)}>文件</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFavorites([]);
                    setExportOpen(false);
                  }}
                  disabled={!favoriteColors.length}
                >
                  清空
                </button>
              </div>
            </div>
            <div className="palette-strip">
              {favoriteColors.map(color => (
                <article key={color.id} className="palette-mini">
                  <button
                    type="button"
                    className="palette-mini-main"
                    aria-label={`${color.name}，${color.hex}，查看详情`}
                    onClick={() => setSelectedColor(color)}
                  >
                    <span className="palette-mini-swatch" style={{ background: rgbToCss(color.rgb) }} />
                    <span className="palette-mini-body">
                      <b>{color.name}</b>
                      <em>{color.hex}</em>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="palette-remove-star"
                    aria-label={`取消收藏${color.name}`}
                    onClick={() => toggleFavorite(color.id)}
                  >
                    ★
                  </button>
                </article>
              ))}
              <button type="button" className="add-color-card" onClick={() => setAddOpen(true)}>
                <span className="add-color-swatch">
                  <span className="add-color-mark">+</span>
                </span>
                <span className="add-color-body">
                  <b>添加颜色</b>
                  <em>自定义新颜色</em>
                </span>
              </button>
            </div>
          </section>
        )}

        <p className="result-meta">{query || family !== "all" ? `${filteredColors.length} 色` : ""}</p>

        {!query && family === "all" ? (
          familyOrder.map(item => {
            const group = filteredColors.filter(color => color.family === item);
            if (!group.length) return null;
            return (
              <section className="color-section" key={item}>
                <div className="section-head">
                  <h2>{item}</h2>
                  <span />
                  <em>{group.length} 色</em>
                </div>
                <div className="color-grid">
                  {group.map(color => (
                    <ColorCard
                      key={color.id}
                      color={color}
                      favorite={favorites.includes(color.id)}
                      onOpen={setSelectedColor}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </div>
              </section>
            );
          })
        ) : (
          <div className="color-grid">
            {filteredColors.map(color => (
              <ColorCard
                key={color.id}
                color={color}
                favorite={favorites.includes(color.id)}
                onOpen={setSelectedColor}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </main>

      {selectedColor && (
        <aside className="detail-panel" aria-label="颜色详情">
          <p className="detail-family">{selectedColor.family}</p>
          <h2>{selectedColor.name}</h2>
          <div className="detail-swatch" style={{ background: rgbToCss(selectedColor.rgb) }} />
          <div className="detail-actions" aria-label="颜色操作">
            <button type="button" onClick={() => toggleFavorite(selectedColor.id)}>
              {favorites.includes(selectedColor.id) ? "移出收藏" : "加入收藏"}
            </button>
            <button type="button" onClick={() => copyText(selectedColor.hex)}>复制 HEX</button>
            <button type="button" onClick={() => copyText(formatColorAll(selectedColor))}>复制全部</button>
          </div>
          <section className="detail-values">
            <h3>色值</h3>
            <div className="detail-value-list">
              {getDetailRows(selectedColor).map(row => (
                <div className="detail-value-row" key={row.label}>
                  <span>{row.label}</span>
                  <code>{row.value}</code>
                  <button type="button" onClick={() => copyText(row.copyText)}>复制</button>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h3>来源与用途</h3>
            <p>{selectedColor.source}</p>
            <p>{selectedColor.story}</p>
            <p>{selectedColor.usage}</p>
          </section>
          <button type="button" className="close-detail" onClick={() => setSelectedColor(null)}>关闭</button>
        </aside>
      )}

      {addOpen && (
        <aside className="detail-panel add-panel" aria-label="新增颜色">
          <p className="detail-family">新增颜色</p>
          <h2>添加到我的调色盘</h2>
          <div className="add-preview" style={{ background: draftRgb ? rgbToCss(draftRgb) : "#F5F1EA" }}>
            <span>{normalizedDraftHex || "HEX"}</span>
          </div>
          <label className="field">
            <span>颜色名称</span>
            <input value={draftName} onChange={event => setDraftName(event.target.value)} placeholder="例如：新胭脂" />
          </label>
          <label className="field">
            <span>HEX 色值</span>
            <input value={draftHex} onChange={event => setDraftHex(event.target.value)} placeholder="#C35C6A" />
          </label>
          <div className="field">
            <span>专业调色器</span>
            <div className="picker-entry">
              <button type="button" onClick={() => setPickerOpen(true)}>打开调色器</button>
              <label>
                <span>系统取色</span>
                <input
                  type="color"
                  value={normalizedDraftHex || "#C35C6A"}
                  onChange={event => setDraftHex(event.target.value)}
                />
              </label>
            </div>
          </div>
          <div className="compare-row" aria-label="相似颜色">
            {similarColors.length ? (
              similarColors.map(item => (
                <button key={item.color.id} type="button" onClick={() => setSelectedColor(item.color)}>
                  <span style={{ background: rgbToCss(item.color.rgb) }} />
                  <b>{item.color.name}</b>
                  <em>{Math.round(item.distance)}</em>
                </button>
              ))
            ) : (
              <p>输入色值后会自动检查相同或相似颜色。</p>
            )}
          </div>
          <p className="suggestion">
            {exactMatch ? `已存在相同颜色：${exactMatch.name}` : `建议归入：${suggestedFamily}`}
          </p>
          <label className="checkline">
            <input
              type="checkbox"
              checked={saveToSpectrum}
              onChange={event => setSaveToSpectrum(event.target.checked)}
            />
            <span>同时保存进主色谱</span>
          </label>
          <button type="button" className="primary-action" onClick={addCustomColor}>
            加入我的调色盘
          </button>
          <button type="button" className="close-detail" onClick={() => setAddOpen(false)}>关闭</button>
        </aside>
      )}

      {pickerOpen && (
        <ProfessionalColorPicker
          value={draftHex}
          colors={paletteSourceColors}
          onApply={hex => {
            setDraftHex(hex);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {notice && <p className="toast" role="status">{notice}</p>}
    </>
  );
}

function getDetailRows(color: TraditionalColor) {
  const cssValue = `${cssVarName(color)}: ${color.hex};`;
  return [
    { label: "HEX", value: color.hex, copyText: color.hex },
    { label: "RGB", value: rgbToText(color.rgb), copyText: rgbToText(color.rgb) },
    { label: "CMYK", value: cmykToText(color.cmyk), copyText: cmykToText(color.cmyk) },
    { label: "CSS", value: cssValue, copyText: cssValue }
  ];
}

function formatColorAll(color: TraditionalColor): string {
  return [
    `${color.name} / ${color.family}`,
    `HEX ${color.hex}`,
    rgbToText(color.rgb),
    cmykToText(color.cmyk),
    `${cssVarName(color)}: ${color.hex};`
  ].join("\n");
}

function filterChipStyle(
  item: string,
  currentFamily: string,
  familyAccentColors: Record<string, readonly [number, number, number]>
): CSSProperties {
  if (item === "all" || item !== currentFamily) return {};
  const rgb = familyAccentColors[item] || [245, 241, 234];
  return {
    "--chip-accent": rgbToCss(rgb),
    "--chip-accent-soft": `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.26)`
  } as CSSProperties;
}

function isUserColor(value: unknown): value is UserColor {
  if (!value || typeof value !== "object") return false;
  const color = value as Partial<UserColor>;
  return (
    typeof color.id === "string" &&
    typeof color.token === "string" &&
    typeof color.name === "string" &&
    typeof color.family === "string" &&
    typeof color.hex === "string" &&
    Array.isArray(color.rgb) &&
    color.rgb.length === 3 &&
    Array.isArray(color.cmyk) &&
    color.cmyk.length === 4
  );
}
