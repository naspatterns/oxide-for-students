const MAX_COLOR_CHARS = 64;
const NUM = "[+-]?(?:\\d{1,4}(?:\\.\\d{1,6})?|\\.\\d{1,6})";
const ALPHA = `${NUM}%?`;
const RGB_COMMA = new RegExp(
  `^rgba?\\(\\s*(${NUM}%?)\\s*,\\s*(${NUM}%?)\\s*,\\s*(${NUM}%?)\\s*(?:,\\s*(${ALPHA})\\s*)?\\)$`
);
const RGB_SPACE = new RegExp(
  `^rgba?\\(\\s*(${NUM}%?)\\s+(${NUM}%?)\\s+(${NUM}%?)\\s*(?:/\\s*(${ALPHA})\\s*)?\\)$`
);
const HSL_COMMA = new RegExp(
  `^hsla?\\(\\s*(${NUM})(?:deg)?\\s*,\\s*(${NUM})%\\s*,\\s*(${NUM})%\\s*(?:,\\s*(${ALPHA})\\s*)?\\)$`
);
const HSL_SPACE = new RegExp(
  `^hsla?\\(\\s*(${NUM})(?:deg)?\\s+(${NUM})%\\s+(${NUM})%\\s*(?:/\\s*(${ALPHA})\\s*)?\\)$`
);
const clamp = (n, max) => Math.min(max, Math.max(0, n));
const channel = (s) => Math.round(clamp(s.endsWith("%") ? parseFloat(s) / 100 * 255 : parseFloat(s), 255));
const alpha = (s) => s === void 0 ? 1 : Math.round(clamp(s.endsWith("%") ? parseFloat(s) / 100 : parseFloat(s), 1) * 1e3) / 1e3;
function hslToRgb(h, s, l) {
  const hue = (h % 360 + 360) % 360;
  const sat = clamp(s, 100) / 100;
  const light = clamp(l, 100) / 100;
  const f = (n) => {
    const k = (n + hue / 30) % 12;
    const v = light - sat * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255);
  };
  return [f(0), f(8), f(4)];
}
function parseColor(text) {
  if (text.length > MAX_COLOR_CHARS) return null;
  const s = text.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    const at = (i) => parseInt(full.slice(i, i + 2), 16);
    const a = full.length === 8 ? Math.round(at(6) / 255 * 1e3) / 1e3 : 1;
    return { r: at(0), g: at(2), b: at(4), a };
  }
  const rgb = RGB_COMMA.exec(s) ?? RGB_SPACE.exec(s);
  if (rgb)
    return { r: channel(rgb[1]), g: channel(rgb[2]), b: channel(rgb[3]), a: alpha(rgb[4]) };
  const hsl = HSL_COMMA.exec(s) ?? HSL_SPACE.exec(s);
  if (hsl) {
    const [r, g, b] = hslToRgb(parseFloat(hsl[1]), parseFloat(hsl[2]), parseFloat(hsl[3]));
    return { r, g, b, a: alpha(hsl[4]) };
  }
  return null;
}
function formatColor({ r, g, b, a }) {
  if (a < 1) return `rgba(${r}, ${g}, ${b}, ${a})`;
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}
const PROTOCOL = "oxide-embed";
const PROTOCOL_VERSION = 1;
const SUPPORTED_VERSIONS = [1];
const LIMITS = {
  /** The document text. ~5 million characters (≈ 5–10 MB). */
  maxDocumentChars: 5e6,
  /** Document / schema / rule-set names. */
  maxNameChars: 255,
  /** A RELAX NG schema: main file + every companion file, together. */
  maxSchemaChars: 12e6,
  /** Companion files of a multi-file schema or rule set. */
  maxFiles: 256,
  /** A companion file's path. */
  maxPathChars: 1024,
  /** Schematron rules: main file + included files, together. */
  maxSchematronChars: 5e6,
  /** Line numbers for `reveal`. */
  maxLine: 1e7,
  /** Column numbers for `reveal`. */
  maxColumn: 1e6,
  /** An `xml:id` for `reveal` (v0.11.0). */
  maxIdChars: 1024,
  /** `setHighlights`: entries of the list (v0.11.0). */
  maxHighlightSets: 64,
  /** `setHighlights`: line numbers + line ranges + character ranges, all entries together. */
  maxHighlightItems: 2e4,
  /** `setTheme`: colour tokens in one call (v0.11.0). */
  maxThemeTokens: 64,
  /** `setTheme`: a token name. */
  maxTokenNameChars: 64,
  /** `setTheme`: font families per list. */
  maxFontFamilies: 8,
  /** `setTheme`: a font family name. */
  maxFontNameChars: 64
};
const EMBED_LOCALES = ["en", "ko"];
const EMBED_BUILTIN_SCHEMAS = ["tei_all", "tei_lite"];
const HIGHLIGHT_STYLES = [
  "changed",
  "added",
  "removed",
  "info",
  "warning",
  "current"
];
const CHROME_PARTS = [
  "toolbar",
  "menuBar",
  "statusBar",
  "breadcrumb",
  "rightPanel",
  "banner"
];
const CHROME_PRESETS = ["full", "viewer"];
const EMBED_MODES = ["view", "edit"];
const THEME_TOKENS = [
  "background",
  "surface",
  "text",
  "textSecondary",
  "border",
  "primary",
  "primaryHover",
  "onPrimary",
  "error",
  "warning",
  "success",
  "cursor",
  "selection",
  "activeLine",
  "lineNumber",
  "syntaxTag",
  "syntaxAttribute",
  "syntaxValue",
  "syntaxComment",
  "syntaxBracket",
  "changed",
  "changedBackground",
  "added",
  "addedBackground",
  "removed",
  "removedBackground",
  "info",
  "infoBackground",
  "warningBackground",
  "current",
  "currentBackground"
];
const METHODS = [
  "load",
  "getText",
  "getValidation",
  "reveal",
  "setReadOnly",
  "setLanguage",
  "markSaved",
  "getDocument",
  "setMode",
  "setHighlights",
  "setChrome",
  "setTheme"
];
const EVENTS = [
  "change",
  "dirty",
  "validation",
  "save",
  "cursor",
  "click",
  "escape"
];
class ProtocolError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "ProtocolError";
  }
}
function isRecord(v) {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}
const own = (o, key) => Object.prototype.hasOwnProperty.call(o, key) ? o[key] : void 0;
function bad(message) {
  throw new ProtocolError("bad-request", message);
}
function str(o, key, max, required = false) {
  const v = own(o, key);
  if (v === void 0 && !required) return void 0;
  if (typeof v !== "string") bad(`"${key}" must be a string`);
  if (v.length > max) throw new ProtocolError("too-large", `"${key}" is longer than ${max}`);
  return v;
}
function bool(o, key, required = false) {
  const v = own(o, key);
  if (v === void 0 && !required) return void 0;
  if (typeof v !== "boolean") bad(`"${key}" must be true or false`);
  return v;
}
function int(o, key, min, max, required = false) {
  const v = own(o, key);
  if (v === void 0 && !required) return void 0;
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max)
    bad(`"${key}" must be a whole number from ${min} to ${max}`);
  return v;
}
function files(o, key, budget) {
  const v = own(o, key);
  if (v === void 0) return void 0;
  if (!Array.isArray(v)) bad(`"${key}" must be a list`);
  if (v.length > LIMITS.maxFiles)
    throw new ProtocolError("too-large", `"${key}" has more than ${LIMITS.maxFiles} files`);
  return v.map((f, i) => {
    if (!isRecord(f)) bad(`"${key}[${i}]" must be an object`);
    const path = str(f, "path", LIMITS.maxPathChars, true);
    if (path === "") bad(`"${key}[${i}].path" is empty`);
    const text = str(f, "text", LIMITS.maxSchemaChars, true);
    budget.left -= path.length + text.length;
    if (budget.left < 0) throw new ProtocolError("too-large", `"${key}" is too large`);
    return { path, text };
  });
}
function list(o, key, budget, item) {
  const v = own(o, key);
  if (v === void 0) return void 0;
  if (!Array.isArray(v)) bad(`"${key}" must be a list`);
  budget.left -= v.length;
  if (budget.left < 0) throw new ProtocolError("too-large", "Too many highlights");
  return Array.from(v, (x, i) => item(x, `${key}[${i}]`));
}
function span(v, where, min, max) {
  if (!isRecord(v)) bad(`"${where}" must be an object with "from" and "to"`);
  const from = int(v, "from", min, max, true);
  const to = int(v, "to", min, max, true);
  if (to < from) bad(`"${where}": "to" is before "from"`);
  return { from, to };
}
function parseReveal(p) {
  const options = {};
  const select = bool(p, "select");
  const focus = bool(p, "focus");
  if (select !== void 0) options.select = select;
  if (focus !== void 0) options.focus = focus;
  const given = ["line", "xmlId", "range"].filter((k) => own(p, k) !== void 0);
  if (given.length > 1) bad(`"reveal" takes one target, got ${given.join(" and ")}`);
  if (given[0] === "xmlId") {
    const xmlId = str(p, "xmlId", LIMITS.maxIdChars, true);
    if (xmlId === "") bad('"xmlId" is empty');
    return { xmlId, ...options };
  }
  if (given[0] === "range")
    return { range: span(own(p, "range"), "range", 0, LIMITS.maxDocumentChars), ...options };
  const line = int(p, "line", 1, LIMITS.maxLine, true);
  const column = int(p, "column", 1, LIMITS.maxColumn);
  return { line, ...column === void 0 ? {} : { column }, ...options };
}
function parseHighlights(p) {
  const raw = own(p, "highlights");
  if (!Array.isArray(raw)) bad('"highlights" must be a list');
  if (raw.length > LIMITS.maxHighlightSets)
    throw new ProtocolError(
      "too-large",
      `"highlights" has more than ${LIMITS.maxHighlightSets} entries`
    );
  const budget = { left: LIMITS.maxHighlightItems };
  const highlights = Array.from(raw, (h, i) => {
    if (!isRecord(h)) bad(`"highlights[${i}]" must be an object`);
    const style = own(h, "style");
    if (!HIGHLIGHT_STYLES.includes(style))
      bad(`"highlights[${i}].style" must be one of ${HIGHLIGHT_STYLES.join(", ")}`);
    const lines = list(h, "lines", budget, (v, where) => {
      if (typeof v !== "number" || !Number.isInteger(v) || v < 1 || v > LIMITS.maxLine)
        bad(`"${where}" must be a line number`);
      return v;
    });
    const lineRanges = list(h, "lineRanges", budget, (v, w) => span(v, w, 1, LIMITS.maxLine));
    const ranges = list(h, "ranges", budget, (v, w) => span(v, w, 0, LIMITS.maxDocumentChars));
    return {
      style,
      ...lines ? { lines } : {},
      ...lineRanges ? { lineRanges } : {},
      ...ranges ? { ranges } : {}
    };
  });
  return { highlights, append: bool(p, "append") ?? false };
}
function parseChrome(p) {
  const out = {};
  const preset = own(p, "preset");
  if (preset !== void 0) {
    if (!CHROME_PRESETS.includes(preset))
      bad(`"preset" must be one of ${CHROME_PRESETS.join(", ")}`);
    out.preset = preset;
  }
  for (const part of CHROME_PARTS) {
    const v = bool(p, part);
    if (v !== void 0) out[part] = v;
  }
  return out;
}
const FONT_NAME = /^[\p{L}\p{N}](?:[\p{L}\p{M}\p{N} _-]*[\p{L}\p{M}\p{N}])?$/u;
const GENERIC_FONTS = [
  "serif",
  "sans-serif",
  "monospace",
  "system-ui",
  "ui-serif",
  "ui-sans-serif",
  "ui-monospace",
  "ui-rounded",
  "-apple-system",
  "BlinkMacSystemFont"
];
function fontList(o, key) {
  const v = own(o, key);
  if (v === void 0) return void 0;
  if (!Array.isArray(v)) bad(`"fonts.${key}" must be a list of font names`);
  if (v.length > LIMITS.maxFontFamilies)
    throw new ProtocolError(
      "too-large",
      `"fonts.${key}" has more than ${LIMITS.maxFontFamilies} names`
    );
  return Array.from(v, (name, i) => {
    if (typeof name !== "string") bad(`"fonts.${key}[${i}]" must be a string`);
    if (name.length > LIMITS.maxFontNameChars)
      throw new ProtocolError("too-large", `"fonts.${key}[${i}]" is too long`);
    if (!GENERIC_FONTS.includes(name) && !FONT_NAME.test(name))
      bad(`"fonts.${key}[${i}]" is not a plain font name`);
    return name;
  });
}
function parseTheme(p) {
  const out = {};
  const mode = own(p, "mode");
  if (mode !== void 0) {
    if (mode !== "light" && mode !== "dark") bad('"mode" must be light or dark');
    out.mode = mode;
  }
  const tokens = own(p, "tokens");
  if (tokens !== void 0) {
    if (!isRecord(tokens)) bad('"tokens" must be an object');
    const names = Object.keys(tokens);
    if (names.length > LIMITS.maxThemeTokens)
      throw new ProtocolError(
        "too-large",
        `"tokens" has more than ${LIMITS.maxThemeTokens} entries`
      );
    out.tokens = Object.fromEntries(
      names.map((name) => {
        if (name.length > LIMITS.maxTokenNameChars)
          throw new ProtocolError("too-large", "A token name is too long");
        if (!THEME_TOKENS.includes(name)) return [name, ""];
        const value = str(tokens, name, MAX_COLOR_CHARS, true);
        const color = parseColor(value);
        if (!color) bad(`Token "${name}" is not a colour (#hex, rgb() or hsl())`);
        return [name, formatColor(color)];
      })
    );
  }
  const fonts = own(p, "fonts");
  if (fonts !== void 0) {
    if (!isRecord(fonts)) bad('"fonts" must be an object');
    const ui = fontList(fonts, "ui");
    const code = fontList(fonts, "code");
    out.fonts = { ...ui ? { ui } : {}, ...code ? { code } : {} };
  }
  return out;
}
function parseSchema(v) {
  if (v === void 0) return void 0;
  if (!isRecord(v)) bad('"schema" must be an object');
  const builtin = own(v, "builtin");
  if (builtin !== void 0) {
    if (!EMBED_BUILTIN_SCHEMAS.includes(builtin))
      bad(`"schema.builtin" must be one of ${EMBED_BUILTIN_SCHEMAS.join(", ")}`);
    return { builtin };
  }
  const rng = own(v, "relaxng");
  if (!isRecord(rng)) bad('"schema" needs "builtin" or "relaxng"');
  const budget = { left: LIMITS.maxSchemaChars };
  const text = str(rng, "text", LIMITS.maxSchemaChars, true);
  budget.left -= text.length;
  const fileName = str(rng, "fileName", LIMITS.maxNameChars);
  const companions = files(rng, "companions", budget);
  return {
    relaxng: {
      text,
      ...fileName !== void 0 ? { fileName } : {},
      ...companions ? { companions } : {}
    }
  };
}
function parseSchematron(v) {
  if (v === void 0) return void 0;
  if (!isRecord(v)) bad('"schematron" must be an object');
  const budget = { left: LIMITS.maxSchematronChars };
  const text = str(v, "text", LIMITS.maxSchematronChars, true);
  budget.left -= text.length;
  const name = str(v, "name", LIMITS.maxNameChars);
  const included = files(v, "files", budget);
  return {
    text,
    ...name !== void 0 ? { name } : {},
    ...included ? { files: included } : {}
  };
}
function parseParams(method, raw) {
  const p = raw === void 0 ? {} : isRecord(raw) ? raw : bad('"params" must be an object');
  switch (method) {
    case "load": {
      const text = own(p, "text");
      if (typeof text !== "string") bad('"text" must be a string');
      if (text.length > LIMITS.maxDocumentChars)
        throw new ProtocolError(
          "too-large",
          `The document is longer than ${LIMITS.maxDocumentChars} characters`
        );
      const name = str(p, "name", LIMITS.maxNameChars);
      const schema = parseSchema(own(p, "schema"));
      const schematron = parseSchematron(own(p, "schematron"));
      const readOnly = bool(p, "readOnly");
      const out = { text };
      if (name !== void 0) out.name = name;
      if (schema) out.schema = schema;
      if (schematron) out.schematron = schematron;
      if (readOnly !== void 0) out.readOnly = readOnly;
      return out;
    }
    case "reveal":
      return parseReveal(p);
    case "setHighlights":
      return parseHighlights(p);
    case "setChrome":
      return parseChrome(p);
    case "setTheme":
      return parseTheme(p);
    case "setMode": {
      const mode = own(p, "mode");
      if (!EMBED_MODES.includes(mode))
        bad(`"mode" must be one of ${EMBED_MODES.join(", ")}`);
      const unsaved = own(p, "unsaved");
      if (unsaved !== void 0 && unsaved !== "keep" && unsaved !== "discard")
        bad('"unsaved" must be keep or discard');
      return { mode, unsaved: unsaved ?? "keep" };
    }
    case "setReadOnly":
      return { readOnly: bool(p, "readOnly", true) };
    case "setLanguage": {
      const locale = own(p, "locale");
      if (!EMBED_LOCALES.includes(locale))
        bad(`"locale" must be one of ${EMBED_LOCALES.join(", ")}`);
      return { locale };
    }
    case "markSaved":
      return { revision: str(p, "revision", 64, true) };
    case "getText":
    case "getValidation":
    case "getDocument":
      return {};
  }
  throw new ProtocolError("unknown-method", "Unknown method");
}
const MAX_REQUEST_ID = Number.MAX_SAFE_INTEGER;
function parseHostMessage(data) {
  try {
    if (!isRecord(data)) return null;
    if (own(data, "protocol") !== PROTOCOL) return null;
    const version = own(data, "version");
    if (typeof version !== "number" || !Number.isInteger(version) || version < 1) return null;
    const type = own(data, "type");
    if (type === "hello") return { kind: "hello", version };
    if (type !== "request") return null;
    const id = own(data, "id");
    if (typeof id !== "number" || !Number.isInteger(id) || id < 0 || id > MAX_REQUEST_ID)
      return null;
    const method = own(data, "method");
    if (typeof method !== "string" || !METHODS.includes(method))
      return { kind: "unknown-method", id };
    return { kind: "request", id, method, params: own(data, "params") };
  } catch {
    return null;
  }
}
function isEditorMessage(data) {
  try {
    if (!isRecord(data)) return false;
    if (own(data, "protocol") !== PROTOCOL) return false;
    const type = own(data, "type");
    return type === "ready" || type === "response" || type === "event" || type === "error";
  } catch {
    return false;
  }
}
function oxideEmbedUrl(appUrl, options = {}) {
  const url = new URL(appUrl, typeof location !== "undefined" ? location.href : void 0);
  url.searchParams.set("embed", "1");
  if (options.lang) url.searchParams.set("lang", options.lang);
  if (options.view) url.searchParams.set("view", options.view);
  if (options.mode) url.searchParams.set("mode", options.mode);
  if (options.chrome) url.searchParams.set("chrome", options.chrome);
  url.hash = "";
  return url.toString();
}
function linkFontStylesheet(iframe, href) {
  try {
    const doc = iframe.contentDocument;
    if (!doc?.head) return false;
    const url = new URL(href, location.href).href;
    for (const l of Array.from(doc.querySelectorAll('link[rel="stylesheet"]')))
      if (l.href === url) return true;
    const link = doc.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    doc.head.appendChild(link);
    return true;
  } catch {
    return false;
  }
}
class OxideEmbedError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "OxideEmbedError";
  }
}
class OxideEmbed {
  constructor(target, appOrigin, ready, requestTimeoutMs) {
    this.target = target;
    this.appOrigin = appOrigin;
    this.ready = ready;
    this.requestTimeoutMs = requestTimeoutMs;
    window.addEventListener("message", this.listener);
  }
  nextId = 1;
  pending = /* @__PURE__ */ new Map();
  handlers = /* @__PURE__ */ new Map();
  disposed = false;
  listener = (event) => this.receive(event);
  /** Wait for the editor in `iframe` and complete the handshake. */
  static connect(iframe, options = {}) {
    const appOrigin = options.appOrigin ?? new URL(iframe.src, location.href).origin;
    if (!appOrigin || appOrigin === "null")
      return Promise.reject(new OxideEmbedError("bad-request", "The editor needs a real origin"));
    const timeoutMs = options.timeoutMs ?? 2e4;
    const retryMs = options.retryMs ?? 150;
    return new Promise((resolve, reject) => {
      const hello = { protocol: PROTOCOL, version: PROTOCOL_VERSION, type: "hello" };
      const send = () => {
        try {
          iframe.contentWindow?.postMessage(hello, appOrigin);
        } catch {
        }
      };
      const finish = () => {
        clearInterval(interval);
        clearTimeout(timer);
        window.removeEventListener("message", onMessage);
      };
      const onMessage = (event) => {
        if (event.source !== iframe.contentWindow || event.origin !== appOrigin) return;
        const data = event.data;
        if (!isEditorMessage(data)) return;
        if (data.type === "error") {
          finish();
          reject(
            new OxideEmbedError(
              "unsupported-version",
              `The editor speaks protocol version(s) ${data.supported.join(", ")}`
            )
          );
        } else if (data.type === "ready") {
          finish();
          resolve(
            new OxideEmbed(
              iframe.contentWindow,
              appOrigin,
              data,
              options.requestTimeoutMs ?? 6e4
            )
          );
        }
      };
      window.addEventListener("message", onMessage);
      const interval = setInterval(send, retryMs);
      const timer = setTimeout(() => {
        finish();
        reject(new OxideEmbedError("timeout", "The editor did not answer"));
      }, timeoutMs);
      send();
    });
  }
  /** Call a protocol method. */
  call(method, params) {
    if (this.disposed)
      return Promise.reject(new OxideEmbedError("disposed", "This connection was closed"));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const entry = { resolve, reject };
      if (this.requestTimeoutMs > 0)
        entry.timer = setTimeout(() => {
          this.pending.delete(id);
          reject(new OxideEmbedError("timeout", `${method} did not answer`));
        }, this.requestTimeoutMs);
      this.pending.set(id, entry);
      try {
        this.target.postMessage(
          { protocol: PROTOCOL, version: PROTOCOL_VERSION, type: "request", id, method, params },
          this.appOrigin
        );
      } catch (err) {
        clearTimeout(entry.timer);
        this.pending.delete(id);
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    });
  }
  load(params) {
    return this.call("load", params);
  }
  getText() {
    return this.call("getText", {});
  }
  getValidation() {
    return this.call("getValidation", {});
  }
  /** The text, whether it was edited, and which text was loaded (v0.11.0). */
  getDocument() {
    return this.call("getDocument", {});
  }
  /**
   * Go to a line (and column), or — v0.11.0 — to `{ line, column }`,
   * `{ xmlId }` or `{ range: { from, to } }`, with `select` / `focus`.
   * Rejects with code `not-found` when no element has that xml:id.
   */
  reveal(target, column) {
    if (typeof target !== "number") return this.call("reveal", target);
    return this.call("reveal", column === void 0 ? { line: target } : { line: target, column });
  }
  /** Mark lines / character ranges; replaces the marks unless `append` (v0.11.0). */
  setHighlights(highlights, options = {}) {
    return this.call("setHighlights", { highlights, ...options });
  }
  clearHighlights() {
    return this.call("setHighlights", { highlights: [] });
  }
  /**
   * Switch between viewing and editing at any time (v0.11.0). `unsaved` says
   * what happens to edits the host has not saved: `keep` (default) or
   * `discard` (back to the loaded text).
   */
  setMode(mode, options = {}) {
    return this.call("setMode", { mode, ...options });
  }
  /** Show or hide parts of the editor's frame (v0.11.0). */
  setChrome(params) {
    return this.call("setChrome", params);
  }
  /** Light/dark, colour tokens and fonts; replaces the previous theme (v0.11.0). */
  setTheme(params) {
    return this.call("setTheme", params);
  }
  setReadOnly(readOnly) {
    return this.call("setReadOnly", { readOnly });
  }
  setLanguage(locale) {
    return this.call("setLanguage", { locale });
  }
  markSaved(revision) {
    return this.call("markSaved", { revision });
  }
  /** Listen to an editor event; returns the function that stops listening. */
  on(event, handler) {
    let set = this.handlers.get(event);
    if (!set) this.handlers.set(event, set = /* @__PURE__ */ new Set());
    const h = handler;
    set.add(h);
    return () => set.delete(h);
  }
  /** Stop listening; pending calls are rejected. */
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    window.removeEventListener("message", this.listener);
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(new OxideEmbedError("disposed", "This connection was closed"));
    }
    this.pending.clear();
    this.handlers.clear();
  }
  receive(event) {
    if (event.source !== this.target || event.origin !== this.appOrigin) return;
    const data = event.data;
    if (!isEditorMessage(data)) return;
    if (data.type === "response") {
      const msg = data;
      const entry = this.pending.get(msg.id);
      if (!entry) return;
      this.pending.delete(msg.id);
      clearTimeout(entry.timer);
      if (msg.ok) entry.resolve(msg.result);
      else
        entry.reject(
          new OxideEmbedError(msg.error?.code ?? "failed", msg.error?.message ?? "failed")
        );
    } else if (data.type === "event") {
      const msg = data;
      for (const h of this.handlers.get(msg.event) ?? []) {
        try {
          h(msg.data);
        } catch (err) {
          setTimeout(() => {
            throw err;
          });
        }
      }
    }
  }
}
export {
  CHROME_PARTS,
  CHROME_PRESETS,
  EMBED_BUILTIN_SCHEMAS,
  EMBED_LOCALES,
  EMBED_MODES,
  EVENTS,
  GENERIC_FONTS,
  HIGHLIGHT_STYLES,
  LIMITS,
  MAX_REQUEST_ID,
  METHODS,
  OxideEmbed,
  OxideEmbedError,
  PROTOCOL,
  PROTOCOL_VERSION,
  ProtocolError,
  SUPPORTED_VERSIONS,
  THEME_TOKENS,
  isEditorMessage,
  linkFontStylesheet,
  oxideEmbedUrl,
  parseHostMessage,
  parseParams
};
