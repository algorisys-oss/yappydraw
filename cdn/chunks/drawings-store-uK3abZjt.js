import { a6 as I, a7 as u, a8 as l, a9 as m, aa as S, ab as U, ac as w, ad as E, b as N, ae as f, af as O, ag as p, ah as T, ai as C, aj as G } from "./index-CP_YNGrL.js";
const y = "yappy:drawings:index", c = (a) => `yappy:drawing:${a}`;
function $() {
  return `d-${typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.floor(Math.random() * 1e9)}`}`;
}
function j(a) {
  const t = a;
  return !!t.gameScript?.trim() || t.gameAuthoringMode === "code" || (t.sceneBehaviors?.length ?? 0) > 0 || t.blueprints && Object.keys(t.blueprints).length > 0 || Array.isArray(a.elements) && a.elements.some((n) => (n.behaviors?.length ?? 0) > 0);
}
class k extends Error {
  constructor() {
    super("Local storage is unavailable — the drawing was not saved to disk."), this.name = "StorageUnavailableError";
  }
}
async function M() {
  return await m(y), S() === null;
}
async function o() {
  return (await m(y) ?? []).slice().sort((t, n) => (n.updatedAt || "").localeCompare(t.updatedAt || ""));
}
async function g(a) {
  await f(y, a);
}
async function b(a, t = {}) {
  G();
  const n = JSON.stringify(a), r = (/* @__PURE__ */ new Date()).toISOString(), i = await o(), e = t.id ? i.find((d) => d.id === t.id) : void 0, s = e?.id ?? t.id ?? $(), x = (t.name ?? a.metadata?.name ?? e?.name ?? "Untitled").trim() || "Untitled", D = {
    id: s,
    name: x,
    createdAt: e?.createdAt ?? r,
    updatedAt: r,
    docType: a.metadata?.docType ?? e?.docType,
    elementCount: Array.isArray(a.elements) ? a.elements.length : 0,
    pageCount: Array.isArray(a.slides) ? a.slides.length : 0,
    sizeBytes: n.length,
    thumb: t.thumb ?? e?.thumb,
    isGame: j(a)
  }, A = await f(c(s), n), v = [D, ...i.filter((d) => d.id !== s)];
  if (await g(v), !A) throw new k();
  return D;
}
async function B(a = {}) {
  const t = O(), n = a.name ?? p();
  n && n !== p() && w(n);
  let r;
  try {
    r = T();
  } catch {
  }
  const i = a.forceNew ? void 0 : u() ?? void 0, e = await b(t, { id: i, name: n, thumb: r });
  return l(e.id), C(), e;
}
async function K() {
  return o();
}
async function h(a) {
  const t = await m(c(a));
  if (!t) return null;
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}
async function R(a) {
  const t = await h(a);
  if (!t) return !1;
  try {
    U(t);
    const r = (await o()).find((i) => i.id === a);
    return w(t.metadata?.name || r?.name || "Untitled"), l(a), !0;
  } catch (n) {
    return n instanceof E && N(n.message, "error", 1e4), console.error("[drawings-store] open failed:", n), !1;
  }
}
async function Y(a, t) {
  const n = t.trim() || "Untitled", r = await o(), i = r.find((s) => s.id === a);
  if (!i) return;
  i.name = n, i.updatedAt = (/* @__PURE__ */ new Date()).toISOString(), await g(r);
  const e = await h(a);
  e && (e.metadata = { ...e.metadata, name: n }, await f(c(a), JSON.stringify(e))), u() === a && w(n);
}
async function _(a) {
  const t = await h(a);
  if (!t) return null;
  const r = (await o()).find((s) => s.id === a), i = `${r?.name ?? t.metadata?.name ?? "Untitled"} copy`, e = { ...t, metadata: { ...t.metadata, name: i } };
  return b(e, { name: i, thumb: r?.thumb });
}
async function q(a) {
  const t = await o();
  await g(t.filter((n) => n.id !== a)), await I(c(a)), u() === a && l(null);
}
async function z() {
  return (await o()).length;
}
export {
  k as StorageUnavailableError,
  u as activeDrawingId,
  z as countDrawings,
  q as deleteDrawing,
  _ as duplicateDrawing,
  M as galleryReadable,
  h as getDrawingDoc,
  K as listDrawings,
  R as openDrawing,
  Y as renameDrawing,
  B as saveCurrentToGallery,
  b as saveDrawingDoc,
  l as setActiveDrawingId
};
