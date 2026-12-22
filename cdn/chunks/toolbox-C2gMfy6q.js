import { aw as v, aE as f, aO as b, aH as m, aP as p, aG as h, aX as T, s as l, aY as g, aK as _, aN as e, aZ as w, a_ as A, a$ as k, b0 as $, b1 as x, b2 as O, aM as S } from "./index-CrkNdHd4.js";
import { m as B, s as E, p as P, a as C, b as M, c as N, h as R, d as L, t as V, e as K, f as j, g as q, r as z, i as F, j as G } from "./type-DDwwiMey.js";
import { p as H } from "./pencil-CISwzgi7.js";
import { s as W } from "./scissors-BiQU3qNL.js";
var X = /* @__PURE__ */ _("<button class=toolbar-btn>"), Y = /* @__PURE__ */ _("<span class=hotkey-badge>");
const Z = () => !l.nodeToolActive && !l.measureActive && !l.artboardToolActive && !l.cutToolActive && !l.widthToolActive && !l.shapeBuilderActive, r = (o, t, a, i) => ({
  id: o,
  icon: t,
  title: a,
  hotkey: i,
  active: () => l.selectedTool === o && Z(),
  run: () => T(o)
}), c = (o, t, a, i, d, u) => ({
  id: o,
  icon: t,
  title: a,
  hotkey: u,
  active: i,
  run: () => {
    const n = i();
    l.selectedTool !== "selection" ? T("selection") : g(), n || d(!0);
  }
}), s = (o, t) => t ? `${o} (${t})` : o, D = [
  r("selection", B, () => s(e("toolbarTool.selection"), "V"), "1"),
  c("node", E, () => s(e("workspace.tools.node"), "N"), () => l.nodeToolActive, (o) => w(o), "N"),
  r("path", P, () => s(e("toolbarTool.path"), "P"), "P"),
  r("fineliner", H, () => s(e("workspace.tools.pencil"), "7"), "7"),
  r("line", C, () => s(e("toolbarTool.line"), "L"), "6"),
  r("rectangle", M, () => s(e("toolbarTool.rectangle"), "R"), "2"),
  r("circle", N, () => s(e("toolbarTool.circle"), "O"), "4"),
  r("polygon", R, () => e("workspace.tools.polygon")),
  r("star", L, () => e("workspace.tools.star")),
  r("text", V, () => s(e("toolbarTool.text"), "T"), "8"),
  r("eraser", K, () => s(e("toolbarTool.eraser"), "E"), "0"),
  // The path tools a vector editor keeps in its toolbox; until now they were only in the
  // Vector Tools panel, so this workspace's own column had no way to cut a path.
  c("cut", W, () => e("workspace.tools.cut"), () => l.cutToolActive, (o) => A(o)),
  c("width", j, () => e("workspace.tools.width"), () => l.widthToolActive, (o) => k(o)),
  c("shapeBuilder", q, () => s(e("workspace.tools.shapeBuilder"), "Shift+M"), () => l.shapeBuilderActive, (o) => $(o)),
  c("measure", z, () => e("workspace.tools.measure"), () => l.measureActive, (o) => x(o)),
  r("crop", F, () => s(e("toolbarTool.crop"), "Shift+C")),
  c("artboard", G, () => s(e("toolbarTool.artboard"), "Shift+O"), () => l.artboardToolActive, (o) => O(o))
], y = () => v(h, {
  each: D,
  children: (o) => (() => {
    var t = X();
    return t.$$click = () => o.run(), f(t, v(o.icon, {
      size: 16
    }), null), f(t, (() => {
      var a = b(() => !!o.hotkey);
      return () => a() && (() => {
        var i = Y();
        return f(i, () => o.hotkey), i;
      })();
    })(), null), m((a) => {
      var i = !!o.active(), d = `pv-tool-${o.id}`, u = o.active(), n = o.title();
      return i !== a.e && t.classList.toggle("active", a.e = i), d !== a.t && p(t, "data-testid", a.t = d), u !== a.a && p(t, "aria-pressed", a.a = u), n !== a.o && p(t, "title", a.o = n), a;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), t;
  })()
});
S(["click"]);
export {
  D as PRO_VECTOR_TOOLS,
  y as ProVectorToolbox,
  y as default
};
