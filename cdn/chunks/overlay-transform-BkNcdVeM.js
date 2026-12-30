import { aE as g, aF as d, aG as p, s as o, ad as y } from "./index-PnkwBRZZ.js";
const [w, r] = y(0);
typeof window < "u" && window.addEventListener("resize", () => r((e) => e + 1));
const s = () => document.querySelector(".canvas-drop-zone canvas");
let u = null, i = null, a = !1;
function l(e) {
  if (!e) {
    a || (a = !0, requestAnimationFrame(() => {
      a = !1, r((n) => n + 1);
    }));
    return;
  }
  e !== u && (u = e, i?.disconnect(), i = new ResizeObserver(() => r((n) => n + 1)), i.observe(e), requestAnimationFrame(() => r((n) => n + 1)));
}
function f() {
  w(), d();
  const e = s();
  l(e);
  const n = e?.getBoundingClientRect();
  return { x: n?.left ?? 0, y: n?.top ?? 0 };
}
function S() {
  w(), d();
  const e = s();
  l(e);
  const n = e?.getBoundingClientRect();
  return { w: n?.width ?? window.innerWidth, h: n?.height ?? window.innerHeight };
}
function v() {
  const e = s();
  return {
    scale: o.viewState.scale,
    panX: o.viewState.panX,
    panY: o.viewState.panY,
    rotation: o.viewState.rotation,
    centerX: e ? e.width / 2 : 0,
    centerY: e ? e.height / 2 : 0
  };
}
function m(e, n) {
  const t = g(e, n, v()), c = f();
  return { x: t.x + c.x, y: t.y + c.y };
}
function x(e, n) {
  const t = f();
  return p(e - t.x, n - t.y, v());
}
export {
  S as a,
  m as b,
  f as c,
  x as w
};
