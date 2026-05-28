import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../中国传统颜色(1).html", import.meta.url), "utf8");
const dataScript = readFileSync(new URL("../colors-data.js", import.meta.url), "utf8");
const inlineScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]).join("\n");

class FakeElement {
  constructor(tag = "div") {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.style = {};
    this.dataset = {};
    this.attributes = {};
    this.value = "";
    this.textContent = "";
    this.innerHTML = "";
    this.className = "";
    this.classList = {
      add: () => {},
      remove: () => {},
      toggle: () => {}
    };
  }

  append(...nodes) {
    this.children.push(...nodes);
  }

  appendChild(node) {
    this.children.push(node);
    return node;
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  addEventListener() {}

  scrollIntoView() {}
}

const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, new FakeElement(id));
  return elements.get(id);
}

const context = {
  window: {},
  document: {
    getElementById: element,
    createElement: tag => new FakeElement(tag),
    createDocumentFragment: () => new FakeElement("fragment"),
    addEventListener: () => {}
  },
  localStorage: {
    getItem: () => null,
    setItem: () => {}
  },
  navigator: {
    clipboard: {
      writeText: async () => {}
    }
  },
  console,
  setTimeout: () => 0,
  clearTimeout: () => {}
};
context.window = context;

for (const [id, value] of [
  ["customColorPicker", "#D45B70"],
  ["customHex", "#D45B70"],
  ["customR", "212"],
  ["customG", "91"],
  ["customB", "112"]
]) {
  element(id).value = value;
}

vm.createContext(context);
vm.runInContext(dataScript, context);
vm.runInContext(inlineScript, context);

assert.equal(context.window.TRADITIONAL_COLORS.length, 325);
console.log("Runtime smoke checks passed");
