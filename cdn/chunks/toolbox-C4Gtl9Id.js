import { aw as f, aE as n, aO as _, aH as b, aP as p, aG as g, aX as h, s, aY as m, aK as T, aN as e, aZ as w, a_ as A, a$ as k, b0 as S, b1 as O, b2 as $, aM as C } from "./index-BO2dBnL6.js";
import { m as E, s as x, p as B, a as P, b as R, c as L, h as M, d as N, t as V, e as K, f as W, g as j, r as q, i as z, j as F } from "./type-hCaYgzTi.js";
import { p as G } from "./pencil-BEIC6RK7.js";
import { s as H } from "./scissors-BiXZkeW0.js";
var X = /* @__PURE__ */ T("<button class=toolbar-btn>"), Y = /* @__PURE__ */ T("<span class=hotkey-badge>");
const Z = () => !s.nodeToolActive && !s.measureActive && !s.artboardToolActive && !s.cutToolActive && !s.widthToolActive && !s.shapeBuilderActive, r = (o, a, t, i) => ({
  id: o,
  icon: a,
  title: t,
  hotkey: i,
  active: () => s.selectedTool === o && Z(),
  run: () => h(o)
}), c = (o, a, t, i, d, u) => ({
  id: o,
  icon: a,
  title: t,
  hotkey: u,
  active: i,
  run: () => m(i, d)
}), l = (o, a) => a ? `${o} (${a})` : o, D = [
  r("selection", E, () => l(e("toolbarTool.selection"), "V"), "V"),
  c("node", x, () => l(e("workspace.tools.node"), "N"), () => s.nodeToolActive, (o) => w(o), "N"),
  r("path", B, () => l(e("toolbarTool.path"), "P"), "P"),
  r("fineliner", G, () => l(e("workspace.tools.pencil"), "7"), "7"),
  r("line", P, () => l(e("toolbarTool.line"), "L"), "L"),
  r("rectangle", R, () => l(e("toolbarTool.rectangle"), "R"), "R"),
  r("circle", L, () => l(e("toolbarTool.circle"), "O"), "O"),
  r("polygon", M, () => e("workspace.tools.polygon")),
  r("star", N, () => e("workspace.tools.star")),
  r("text", V, () => l(e("toolbarTool.text"), "T"), "T"),
  r("eraser", K, () => l(e("toolbarTool.eraser"), "E"), "E"),
  // The path tools a vector editor keeps in its toolbox; until now they were only in the
  // Vector Tools panel, so this workspace's own column had no way to cut a path.
  c("cut", H, () => l(e("workspace.tools.cut"), "C"), () => s.cutToolActive, (o) => A(o), "C"),
  c("width", W, () => l(e("workspace.tools.width"), "Shift+W"), () => s.widthToolActive, (o) => k(o)),
  c("shapeBuilder", j, () => l(e("workspace.tools.shapeBuilder"), "Shift+M"), () => s.shapeBuilderActive, (o) => S(o)),
  c("measure", q, () => e("workspace.tools.measure"), () => s.measureActive, (o) => O(o)),
  r("crop", z, () => l(e("toolbarTool.crop"), "Shift+C")),
  c("artboard", F, () => l(e("toolbarTool.artboard"), "Shift+O"), () => s.artboardToolActive, (o) => $(o))
], y = () => f(g, {
  each: D,
  children: (o) => (() => {
    var a = X();
    return a.$$click = () => o.run(), n(a, f(o.icon, {
      size: 16
    }), null), n(a, (() => {
      var t = _(() => !!o.hotkey);
      return () => t() && (() => {
        var i = Y();
        return n(i, () => o.hotkey), i;
      })();
    })(), null), b((t) => {
      var i = !!o.active(), d = `pv-tool-${o.id}`, u = o.active(), v = o.title();
      return i !== t.e && a.classList.toggle("active", t.e = i), d !== t.t && p(a, "data-testid", t.t = d), u !== t.a && p(a, "aria-pressed", t.a = u), v !== t.o && p(a, "title", t.o = v), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), a;
  })()
});
C(["click"]);
export {
  D as PRO_VECTOR_TOOLS,
  y as ProVectorToolbox,
  y as default
};
