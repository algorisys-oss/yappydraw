import { at as T, aB as u, aT as b, aE as _, aK as f, aD as g, aU as p, s as c, aV as h, aH as m, aL as t, aW as k, aX as A, aY as w, aJ as x } from "./index-CP_YNGrL.js";
import { m as $, s as E, p as O, a as L, b as P, c as R, h as S, d as V, t as C, e as N, r as K, f as M, g as q } from "./type-DKbK8Dt5.js";
import { p as z } from "./pencil-BaIhu5z5.js";
var B = /* @__PURE__ */ m("<button class=toolbar-btn>"), D = /* @__PURE__ */ m("<span class=hotkey-badge>");
const F = () => !c.nodeToolActive && !c.measureActive && !c.artboardToolActive, l = (o, e, a, r) => ({
  id: o,
  icon: e,
  title: a,
  hotkey: r,
  active: () => c.selectedTool === o && F(),
  run: () => p(o)
}), v = (o, e, a, r, i, d) => ({
  id: o,
  icon: e,
  title: a,
  hotkey: d,
  active: r,
  run: () => {
    const n = r();
    c.selectedTool !== "selection" ? p("selection") : h(), n || i(!0);
  }
}), s = (o, e) => e ? `${o} (${e})` : o, H = [l("selection", $, () => s(t("toolbarTool.selection"), "V"), "1"), v("node", E, () => s(t("workspace.tools.node"), "N"), () => c.nodeToolActive, (o) => k(o), "N"), l("path", O, () => s(t("toolbarTool.path"), "P"), "P"), l("fineliner", z, () => s(t("workspace.tools.pencil"), "7"), "7"), l("line", L, () => s(t("toolbarTool.line"), "L"), "6"), l("rectangle", P, () => s(t("toolbarTool.rectangle"), "R"), "2"), l("circle", R, () => s(t("toolbarTool.circle"), "O"), "4"), l("polygon", S, () => t("workspace.tools.polygon")), l("star", V, () => t("workspace.tools.star")), l("text", C, () => s(t("toolbarTool.text"), "T"), "8"), l("eraser", N, () => s(t("toolbarTool.eraser"), "E"), "0"), v("measure", K, () => t("workspace.tools.measure"), () => c.measureActive, (o) => A(o)), l("crop", M, () => s(t("toolbarTool.crop"), "Shift+C")), v("artboard", q, () => s(t("toolbarTool.artboard"), "Shift+O"), () => c.artboardToolActive, (o) => w(o))], X = () => T(g, {
  each: H,
  children: (o) => (() => {
    var e = B();
    return e.$$click = () => o.run(), u(e, T(o.icon, {
      size: 16
    }), null), u(e, (() => {
      var a = b(() => !!o.hotkey);
      return () => a() && (() => {
        var r = D();
        return u(r, () => o.hotkey), r;
      })();
    })(), null), _((a) => {
      var r = !!o.active(), i = `pv-tool-${o.id}`, d = o.active(), n = o.title();
      return r !== a.e && e.classList.toggle("active", a.e = r), i !== a.t && f(e, "data-testid", a.t = i), d !== a.a && f(e, "aria-pressed", a.a = d), n !== a.o && f(e, "title", a.o = n), a;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), e;
  })()
});
x(["click"]);
export {
  H as PRO_VECTOR_TOOLS,
  X as ProVectorToolbox,
  X as default
};
