import { at as v, aB as f, aT as m, aE as h, aK as p, aD as g, aU as T, s as l, aV as b, aH as _, aL as e, aW as A, aX as w, aY as k, aZ as $, a_ as x, a$ as B, aJ as S } from "./index-B5fBJpVD.js";
import { m as E, s as O, p as C, a as L, b as P, c as R, h as V, d as M, t as N, e as K, f as W, g as j, r as q, i as z, j as D } from "./type-DXCYXqQf.js";
import { p as F } from "./pencil-Zcl56xvg.js";
import { s as H } from "./scissors-z48SjUoX.js";
var J = /* @__PURE__ */ _("<button class=toolbar-btn>"), U = /* @__PURE__ */ _("<span class=hotkey-badge>");
const X = () => !l.nodeToolActive && !l.measureActive && !l.artboardToolActive && !l.cutToolActive && !l.widthToolActive && !l.shapeBuilderActive, r = (o, a, t, i) => ({
  id: o,
  icon: a,
  title: t,
  hotkey: i,
  active: () => l.selectedTool === o && X(),
  run: () => T(o)
}), c = (o, a, t, i, d, u) => ({
  id: o,
  icon: a,
  title: t,
  hotkey: u,
  active: i,
  run: () => {
    const n = i();
    l.selectedTool !== "selection" ? T("selection") : b(), n || d(!0);
  }
}), s = (o, a) => a ? `${o} (${a})` : o, Y = [
  r("selection", E, () => s(e("toolbarTool.selection"), "V"), "1"),
  c("node", O, () => s(e("workspace.tools.node"), "N"), () => l.nodeToolActive, (o) => A(o), "N"),
  r("path", C, () => s(e("toolbarTool.path"), "P"), "P"),
  r("fineliner", F, () => s(e("workspace.tools.pencil"), "7"), "7"),
  r("line", L, () => s(e("toolbarTool.line"), "L"), "6"),
  r("rectangle", P, () => s(e("toolbarTool.rectangle"), "R"), "2"),
  r("circle", R, () => s(e("toolbarTool.circle"), "O"), "4"),
  r("polygon", V, () => e("workspace.tools.polygon")),
  r("star", M, () => e("workspace.tools.star")),
  r("text", N, () => s(e("toolbarTool.text"), "T"), "8"),
  r("eraser", K, () => s(e("toolbarTool.eraser"), "E"), "0"),
  // The path tools a vector editor keeps in its toolbox; until now they were only in the
  // Vector Tools panel, so this workspace's own column had no way to cut a path.
  c("cut", H, () => e("workspace.tools.cut"), () => l.cutToolActive, (o) => w(o)),
  c("width", W, () => e("workspace.tools.width"), () => l.widthToolActive, (o) => k(o)),
  c("shapeBuilder", j, () => s(e("workspace.tools.shapeBuilder"), "Shift+M"), () => l.shapeBuilderActive, (o) => $(o)),
  c("measure", q, () => e("workspace.tools.measure"), () => l.measureActive, (o) => x(o)),
  r("crop", z, () => s(e("toolbarTool.crop"), "Shift+C")),
  c("artboard", D, () => s(e("toolbarTool.artboard"), "Shift+O"), () => l.artboardToolActive, (o) => B(o))
], y = () => v(g, {
  each: Y,
  children: (o) => (() => {
    var a = J();
    return a.$$click = () => o.run(), f(a, v(o.icon, {
      size: 16
    }), null), f(a, (() => {
      var t = m(() => !!o.hotkey);
      return () => t() && (() => {
        var i = U();
        return f(i, () => o.hotkey), i;
      })();
    })(), null), h((t) => {
      var i = !!o.active(), d = `pv-tool-${o.id}`, u = o.active(), n = o.title();
      return i !== t.e && a.classList.toggle("active", t.e = i), d !== t.t && p(a, "data-testid", t.t = d), u !== t.a && p(a, "aria-pressed", t.a = u), n !== t.o && p(a, "title", t.o = n), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), a;
  })()
});
S(["click"]);
export {
  Y as PRO_VECTOR_TOOLS,
  y as ProVectorToolbox,
  y as default
};
