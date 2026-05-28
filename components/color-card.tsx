"use client";

import type { TraditionalColor } from "@/data/colors";
import { rgbToCss } from "@/lib/color-utils";

type ColorCardProps = {
  color: TraditionalColor;
  favorite: boolean;
  onOpen: (color: TraditionalColor) => void;
  onToggleFavorite: (id: string) => void;
};

export function ColorCard({ color, favorite, onOpen, onToggleFavorite }: ColorCardProps) {
  return (
    <article className={`color-card${favorite ? " is-favorite" : ""}`}>
      <button
        type="button"
        className="color-card-main"
        aria-label={`${color.name}，${color.hex}，查看详情`}
        onClick={() => onOpen(color)}
      >
        <span className="color-swatch" style={{ background: rgbToCss(color.rgb) }} />
        <span className="color-body">
          <span className="color-hex">{color.hex}</span>
          <span className="color-name-row">
            <span className="color-name">{color.name}</span>
          </span>
        </span>
      </button>
      <button
        type="button"
        className={`favorite-star${favorite ? " active" : ""}`}
        aria-label={`${favorite ? "取消收藏" : "收藏"}${color.name}`}
        aria-pressed={favorite}
        onClick={() => onToggleFavorite(color.id)}
      >
        {favorite ? "★" : "☆"}
      </button>
    </article>
  );
}
