import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../中国传统颜色(1).html", import.meta.url), "utf8");
const dataSource = readFileSync(new URL("../colors-data.js", import.meta.url), "utf8");

function assertIncludes(fragment, message) {
  assert.ok(html.includes(fragment), message);
}

function extractDataColors() {
  const match = dataSource.match(/window\.TRADITIONAL_COLORS = (\[[\s\S]*?\]);\n/);
  assert.ok(match, "colors-data.js should expose window.TRADITIONAL_COLORS");
  return JSON.parse(match[1]);
}

function extractCssRule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(new RegExp(`${escaped} \\{([\\s\\S]*?)\\n    \\}`));
  assert.ok(match, `${selector} CSS rule should be present`);
  return match[1];
}

const colors = extractDataColors();

assert.equal(colors.length, 325, "palette should use the expanded 325-color dataset");

assertIncludes('<script src="colors-data.js"></script>', "page should load the structured color data file");
assertIncludes('id="detailPanel"', "page should include a color detail panel");
assertIncludes('id="favoritesPanel"', "page should include a favorites panel");
assertIncludes('id="paletteToggle"', "toolbar should include a My Palette entry instead of copy mode");
assertIncludes('id="customColorPanel"', "page should include a custom color panel");
assertIncludes('id="customColorPicker"', "custom color panel should include a native color picker");
assertIncludes("我的调色盘", "toolbar should name the personal palette");
assertIncludes("function togglePalettePanel", "My Palette entry should toggle or reveal the palette panel");
assertIncludes("function updatePaletteToggle", "My Palette entry should show the current favorite count");
assertIncludes("function createAddColorCard", "My Palette should end with an add-color card");
assertIncludes("function openCustomColorPanel", "add-color card should open the custom color panel");
assertIncludes("function detectSimilarColors", "custom color flow should check for same or similar colors");
assertIncludes("function suggestFamilyForColor", "custom color flow should suggest an existing family");
assertIncludes("function saveCustomColors", "custom colors should persist locally");
assertIncludes("function addCustomColor", "custom color flow should add the new color");
assert.ok(!html.includes('id="copyMode"'), "toolbar copy mode select should be removed");
assert.ok(!html.includes("copy-select"), "copy mode select styling should be removed");
assertIncludes("const colorLore", "page should include cultural notes for colors");
assertIncludes("function enrichColor", "colors should be enriched with source, story, and usage fields");
assertIncludes("source:", "color metadata should include source text");
assertIncludes("story:", "color metadata should include story text");
assertIncludes("usage:", "color metadata should include usage text");
assertIncludes("function openDetail", "card click should open a detail view");
assertIncludes("function closeDetail", "detail view should be closable");
assertIncludes("function renderDetail", "detail view should render selected color data");
assertIncludes("function toggleFavorite", "favorites should be toggled by color id");
assertIncludes("function loadFavorites", "favorites should load from localStorage");
assertIncludes("function saveFavorites", "favorites should persist to localStorage");
assertIncludes("function renderFavorites", "favorites area should render selected colors");
assertIncludes("function exportFavorites", "favorites should be exportable");
assertIncludes("function createFavoriteButton", "color cards should include an independent star favorite button");
assertIncludes("event.stopPropagation()", "favorite star clicks should not open the detail panel");
assertIncludes("name-row", "favorite star should live beside the color name");
assertIncludes("nameRow.append(name, createFavoriteButton(color))", "card body should place the star in the name row");
assertIncludes('format === "css"', "detail panel should support CSS variable copy");
assertIncludes('exportFavorites("css")', "favorites should export CSS variables");
assertIncludes('exportFavorites("json")', "favorites should export JSON");
assertIncludes('exportFavorites("markdown")', "favorites should export Markdown");
assertIncludes("openDetail(color)", "color cards should open detail instead of copying directly");
assertIncludes("favorite-star", "favorite stars should have dedicated styling");
assertIncludes(".card.favorite", "favorite cards should have a visible saved state");
const favoriteStarRule = extractCssRule(".favorite-star");
assert.ok(!favoriteStarRule.includes("position: absolute"), "favorite star should not float over the color swatch");
assert.ok(!favoriteStarRule.includes("border-radius"), "favorite star should not use a circular badge");
assert.ok(!favoriteStarRule.includes("box-shadow"), "favorite star should not have badge shadow");
assert.ok(favoriteStarRule.includes("background: transparent"), "favorite star should sit cleanly on the card body");
assert.ok(!html.includes('card.addEventListener("click", () => copyColor(color));'), "card click should no longer directly copy");

console.log("V2 behavior checks passed");
