import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
  "package.json",
  "tsconfig.json",
  "next.config.mjs",
  "app/layout.tsx",
  "app/page.tsx",
  "app/colors/[id]/page.tsx",
  "app/globals.css",
  "components/traditional-colors-app.tsx",
  "components/color-card.tsx",
  "components/professional-color-picker.tsx",
  "data/colors.ts",
  "data/families.ts",
  "lib/color-utils.ts"
];

for (const file of requiredFiles) {
  assert.ok(existsSync(file), `${file} should exist for the Next.js migration`);
}

const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
assert.equal(packageJson.scripts.dev, "next dev --webpack");
assert.equal(packageJson.scripts.build, "next build --webpack");
assert.equal(packageJson.scripts.lint, "tsc --noEmit");
assert.ok(packageJson.dependencies.next, "Next.js dependency should be declared");
assert.ok(packageJson.dependencies.react, "React dependency should be declared");
assert.ok(packageJson.devDependencies.typescript, "TypeScript dependency should be declared");
assert.ok(packageJson.overrides.postcss, "PostCSS should be pinned to the audited safe override");

const colorsSource = readFileSync("data/colors.ts", "utf8");
assert.ok(colorsSource.includes("export type TraditionalColor"), "colors.ts should export the TraditionalColor type");
assert.ok(colorsSource.includes("export const traditionalColors"), "colors.ts should export traditionalColors");
assert.ok(colorsSource.includes('"ctc-001"'), "colors.ts should contain generated color data");

const appSource = readFileSync("components/traditional-colors-app.tsx", "utf8");
assert.ok(appSource.includes("use client"), "interactive color app should be a client component");
assert.ok(appSource.includes("我的调色盘"), "homepage app should preserve the personal palette entry");
assert.ok(appSource.includes("添加颜色"), "homepage app should preserve custom color entry");
assert.ok(appSource.includes("findSimilarColors"), "custom color entry should check similar colors");
assert.ok(appSource.includes("exportPalette"), "personal palette should support export formats");
assert.ok(appSource.includes("downloadPalette"), "personal palette should support file downloads");
assert.ok(appSource.includes("exportOpen"), "personal palette exports should be grouped behind one export control");
assert.ok(appSource.includes("palette-remove-star"), "palette cards should expose a filled star removal control");
assert.ok(appSource.includes("filterChipStyle"), "family filter chips should expose active family accent styling");
assert.ok(appSource.includes("sortColorsForDisplay"), "main spectrum colors should use a deliberate display order");
assert.ok(appSource.includes("window.scrollTo"), "palette toggle should bring the palette into view from lower scroll positions");
assert.ok(appSource.includes("getBoundingClientRect"), "palette scrolling should account for the sticky toolbar offset");
assert.ok(appSource.includes("paletteRef"), "personal palette should have a stable scroll target");
assert.ok(appSource.includes("ProfessionalColorPicker"), "custom color flow should open the in-app professional picker");
assert.ok(appSource.includes("detail-actions"), "detail panel should expose favorite and quick copy actions");
assert.ok(appSource.includes("detail-value-row"), "detail panel should render copyable value rows");

const cardSource = readFileSync("components/color-card.tsx", "utf8");
assert.ok(!cardSource.includes('role="button"'), "color cards should avoid nested button-like interactive regions");
assert.ok(cardSource.includes("color-card-main"), "color details and favorite actions should be separate controls");

const pickerSource = readFileSync("components/professional-color-picker.tsx", "utf8");
assert.ok(pickerSource.includes("专业调色器"), "professional picker should present a dedicated color editing window");
assert.ok(pickerSource.includes("picker-field"), "professional picker should include a visual color field");
assert.ok(pickerSource.includes("findSimilarColors"), "professional picker should compare against traditional colors");
assert.ok(pickerSource.includes("suggestFamily"), "professional picker should suggest an existing family");
assert.ok(pickerSource.includes("generateColorScale"), "professional picker should generate tonal color scales");
assert.ok(pickerSource.includes("suggestHarmonyGroups"), "professional picker should suggest color harmonies");
assert.ok(pickerSource.includes("contrastRatio"), "professional picker should surface readable text contrast");
assert.ok(pickerSource.includes("recentColorsKey"), "professional picker should remember recent color trials");

const stylesSource = readFileSync("app/globals.css", "utf8");
assert.ok(stylesSource.includes(".palette-mini-swatch"), "palette mini cards should have a dedicated full-bleed swatch style");
assert.ok(stylesSource.includes(".palette-remove-star"), "palette mini cards should style the filled removal star");
assert.ok(stylesSource.includes(".add-color-swatch"), "add color card should match palette mini card structure");
assert.ok(stylesSource.includes(".export-menu"), "palette exports should render as a grouped export menu");
assert.ok(stylesSource.includes("--chip-accent"), "active family filter should use a representative accent color");
assert.ok(stylesSource.includes(".detail-panel .close-detail"), "detail panels should use the large bottom close button style");
assert.ok(stylesSource.includes(".professional-picker"), "professional picker should have dedicated modal styling");
assert.ok(stylesSource.includes(".detail-value-row"), "detail panel value rows should have dedicated styling");
assert.ok(stylesSource.includes(".picker-compare"), "professional picker should compare original and current colors");
assert.ok(stylesSource.includes(".scale-strip"), "professional picker should style tonal scale suggestions");
assert.ok(stylesSource.includes(".harmony-groups"), "professional picker should style harmony suggestions");
assert.ok(stylesSource.includes(".contrast-card"), "professional picker should style contrast guidance");
assert.ok(stylesSource.includes("grid-template-columns: repeat(6, minmax(0, 1fr))"), "desktop spectrum grid should use six columns");
assert.ok(stylesSource.includes("grid-template-columns: repeat(8, minmax(0, 1fr))"), "desktop palette grid should use eight columns");
assert.ok(stylesSource.includes("@media (max-width: 1180px)"), "layout should define tablet breakpoint behavior");

const utilsSource = readFileSync("lib/color-utils.ts", "utf8");
assert.ok(utilsSource.includes("rgbToHsl"), "color utilities should expose HSL conversion for visual sorting");
assert.ok(utilsSource.includes("hslToRgb"), "color utilities should expose HSL conversion for the professional picker");
assert.ok(utilsSource.includes("perceptualColorDistance"), "color utilities should expose perceptual similarity scoring");
assert.ok(utilsSource.includes("generateColorScale"), "color utilities should generate tonal scales");
assert.ok(utilsSource.includes("suggestHarmonyGroups"), "color utilities should generate color harmony groups");
assert.ok(utilsSource.includes("contrastRatio"), "color utilities should expose contrast checks");
assert.ok(utilsSource.includes("sortColorsForDisplay"), "color utilities should expose display sorting");

console.log("Next migration structure checks passed");
