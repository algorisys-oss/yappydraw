import { a9 as k, aa as d, ab as w, ac as y, ad as E, s as f, ae as A, af as N, ag as g, ah as T, b as c, ai as h, aj as v, ak as S, al as $, am as G, an as j } from "./index-9Ko2yRMJ.js";
const p = "yappy:drawings:index", u = (t) => `yappy:drawing:${t}`;
function J() {
  return `d-${typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.floor(Math.random() * 1e9)}`}`;
}
function M(t) {
  const a = t;
  return !!a.gameScript?.trim() || a.gameAuthoringMode === "code" || (a.sceneBehaviors?.length ?? 0) > 0 || a.blueprints && Object.keys(a.blueprints).length > 0 || Array.isArray(t.elements) && t.elements.some((e) => (e.behaviors?.length ?? 0) > 0);
}
class B extends Error {
  constructor() {
    super("Local storage is unavailable — the drawing was not saved to disk."), this.name = "StorageUnavailableError";
  }
}
async function q() {
  return await y(p), E() === null;
}
async function o() {
  return (await y(p) ?? []).slice().sort((a, e) => (e.updatedAt || "").localeCompare(a.updatedAt || ""));
}
async function D(t) {
  await h(p, t);
}
async function I(t, a = {}) {
  G();
  const e = JSON.stringify(t), r = (/* @__PURE__ */ new Date()).toISOString(), i = await o(), n = a.id ? i.find((m) => m.id === a.id) : void 0, s = n?.id ?? a.id ?? J(), U = (a.name ?? t.metadata?.name ?? n?.name ?? "Untitled").trim() || "Untitled", b = {
    id: s,
    name: U,
    createdAt: n?.createdAt ?? r,
    updatedAt: r,
    docType: t.metadata?.docType ?? n?.docType,
    elementCount: Array.isArray(t.elements) ? t.elements.length : 0,
    pageCount: Array.isArray(t.slides) ? t.slides.length : 0,
    sizeBytes: e.length,
    thumb: a.thumb ?? n?.thumb,
    isGame: M(t)
  }, C = await h(u(s), e), O = [b, ...i.filter((m) => m.id !== s)];
  if (await D(O), !C) throw new B();
  return b;
}
async function K(t = {}) {
  const a = t.name ?? v();
  a && a !== v() && g(a);
  const e = S();
  let r;
  try {
    r = $();
  } catch {
  }
  const i = t.forceNew ? void 0 : d() ?? void 0, n = await I(e, { id: i, name: a, thumb: r });
  return w(n.id), A(), n;
}
async function z() {
  return o();
}
async function l(t) {
  const a = await y(u(t));
  if (!a) return null;
  try {
    return JSON.parse(a);
  } catch {
    return null;
  }
}
function x(t) {
  return JSON.stringify({ ...t, metadata: void 0, slides: t.slides?.map((a) => ({ ...a, thumbnail: void 0 })) });
}
async function R() {
  if (f.elements.length === 0 || !f.isDirty && !j()) return !1;
  const t = d(), a = t ? await l(t) : null;
  return !a || x(a) !== x(S());
}
async function W() {
  return await R() ? K() : (f.elements.length > 0 && A(), null);
}
async function F(t) {
  let a;
  try {
    a = await W();
  } catch {
    return c("Could not save the current drawing, so it is still open. Export it to a file, then try again.", "error", 8e3), !1;
  }
  return await Y(t.id) ? (c(a && a.id !== t.id ? `Saved "${a.name}" and opened "${t.name}"` : `Opened "${t.name}"`, "success"), !0) : (c("Could not open that drawing", "error"), !1);
}
async function Y(t) {
  const a = await l(t);
  if (!a) return !1;
  try {
    N(a);
    const r = (await o()).find((i) => i.id === t);
    return g(r?.name || a.metadata?.name || "Untitled"), w(t), !0;
  } catch (e) {
    return e instanceof T && c(e.message, "error", 1e4), console.error("[drawings-store] open failed:", e), !1;
  }
}
async function L(t, a) {
  const e = a.trim() || "Untitled", r = await o(), i = r.find((s) => s.id === t);
  if (!i) return;
  i.name = e, i.updatedAt = (/* @__PURE__ */ new Date()).toISOString(), await D(r);
  const n = await l(t);
  n && (n.metadata = { ...n.metadata, name: e }, await h(u(t), JSON.stringify(n))), d() === t && g(e);
}
async function P(t) {
  const a = await l(t);
  if (!a) return null;
  const r = (await o()).find((s) => s.id === t), i = `${r?.name ?? a.metadata?.name ?? "Untitled"} copy`, n = { ...a, metadata: { ...a.metadata, name: i } };
  return I(n, { name: i, thumb: r?.thumb });
}
async function X(t) {
  const a = await o();
  await D(a.filter((e) => e.id !== t)), await k(u(t)), d() === t && w(null);
}
async function H() {
  return (await o()).length;
}
export {
  B as StorageUnavailableError,
  d as activeDrawingId,
  H as countDrawings,
  X as deleteDrawing,
  P as duplicateDrawing,
  q as galleryReadable,
  l as getDrawingDoc,
  W as keepCurrentDrawing,
  z as listDrawings,
  Y as openDrawing,
  L as renameDrawing,
  K as saveCurrentToGallery,
  I as saveDrawingDoc,
  w as setActiveDrawingId,
  F as switchToDrawing
};
