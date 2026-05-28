import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const dataSource = readFileSync(new URL("../colors-data.js", import.meta.url), "utf8");
const match = dataSource.match(/window\.TRADITIONAL_COLORS = (\[[\s\S]*?\]);\n/);
assert.ok(match, "colors-data.js should assign window.TRADITIONAL_COLORS");

const colors = JSON.parse(match[1]);
const families = [...new Set(colors.map(color => color.family))];
const ids = new Set();
const names = new Set();

assert.equal(colors.length, 325, "expanded data should contain 325 colors");
assert.equal(families.length, 9, "expanded data should contain 9 families");

for (const color of colors) {
  assert.ok(/^ctc-\d{3}$/.test(color.id), `${color.name} should have stable ctc id`);
  assert.ok(!ids.has(color.id), `${color.id} should be unique`);
  assert.ok(!names.has(color.name), `${color.name} should be unique`);
  ids.add(color.id);
  names.add(color.name);

  assert.ok(Array.isArray(color.rgb) && color.rgb.length === 3, `${color.name} should include RGB`);
  assert.ok(Array.isArray(color.cmyk) && color.cmyk.length === 4, `${color.name} should include CMYK`);
  assert.ok(color.rgb.every(value => Number.isInteger(value) && value >= 0 && value <= 255), `${color.name} RGB should be valid`);
  assert.ok(color.cmyk.every(value => Number.isInteger(value) && value >= 0 && value <= 100), `${color.name} CMYK should be valid`);

  const expectedHex = "#" + color.rgb.map(value => value.toString(16).padStart(2, "0")).join("").toUpperCase();
  assert.equal(color.hex, expectedHex, `${color.name} HEX should match RGB`);
  assert.ok(color.source && color.story && color.usage, `${color.name} should include metadata`);
}

console.log("Color data quality checks passed");
