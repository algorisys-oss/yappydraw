import { aM as g, aN as d, aO as p, s as o, al as y } from "./index-Bx14QkhY.js";
const [l, r] = y(0);
typeof window < "u" && window.addEventListener("resize", () => r((e) => e + 1));
const s = () => document.querySelector(".canvas-drop-zone canvas");
let u = null, i = null, a = !1;
function w(e) {
  if (!e) {
    a || (a = !0, requestAnimationFrame(() => {
      a = !1, r((n) => n + 1);
    }));
    return;
  }
  e !== u && (u = e, i?.disconnect(), i = new ResizeObserver(() => r((n) => n + 1)), i.observe(e), requestAnimationFrame(() => r((n) => n + 1)));
}
function f() {
  l(), d();
  const e = s();
  w(e);
  const n = e?.getBoundingClientRect();
  return { x: n?.left ?? 0, y: n?.top ?? 0 };
}
function S() {
  l(), d();
  const e = s();
  w(e);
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
