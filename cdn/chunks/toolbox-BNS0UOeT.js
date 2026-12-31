import { ad as P, aH as O, s as a, af as j, b_ as R, am as m, al as g, at as S, bU as J, bF as H, ao as W, an as i, aq as L, ar as w, cv as D, as as U, aB as y, cF as F, aK as X, cG as Q, cH as Y, cI as Z, cJ as ee, cK as te, cL as oe, cM as le, cN as ae, cO as se, cP as ne, aD as ie } from "./index-BsW0ReB5.js";
import { c as re, m as q, a as ce, l as de, w as ue, s as ve, p as he, b as fe, d as me, e as ge, f as pe, h as be, g as we, t as Te, i as _e, j as ke, k as xe, n as ye, r as $e, o as Ae, q as Ce, u as Ee } from "./wand-sparkles-CUXPSlKC.js";
import { s as Le } from "./scissors-BDV0Nkgv.js";
function Se(e, o, t, l = 4, r = 8) {
  const { width: d, height: n } = o, T = t.width - d - r, A = t.height - n - r, $ = Math.max(0, e.left);
  if ($ <= T) {
    const k = e.bottom + l;
    if (k <= A) return { left: $, top: k };
    const s = e.top - l - n;
    if (s >= r) return { left: $, top: s };
  }
  const c = Math.max(r, Math.min(e.top, Math.max(r, A))), u = e.left - l - d;
  if (u >= r) return { left: u, top: c };
  const _ = e.right + l;
  return _ <= T ? { left: _, top: c } : {
    left: Math.max(r, Math.min($, T)),
    top: Math.max(r, Math.min(e.bottom + l, Math.max(r, A)))
  };
}
const Me = { width: 216, height: 120 }, Pe = 768;
function Ke(e) {
  const [o, t] = P(null);
  return { style: () => {
    const d = e();
    if (!d) return { top: "-9999px", left: "-9999px", bottom: void 0, transform: void 0 };
    const n = d.getBoundingClientRect();
    if (window.innerWidth <= Pe)
      return {
        bottom: `${window.innerHeight - n.top + 8}px`,
        left: "50%",
        transform: "translateX(-50%)",
        top: void 0
      };
    const T = Se(
      { left: n.left, top: n.top, right: n.right, bottom: n.bottom },
      o() ?? Me,
      { width: window.innerWidth, height: window.innerHeight }
    );
    return { top: `${T.top}px`, left: `${T.left}px`, bottom: void 0, transform: void 0 };
  }, attach: (d) => {
    if (!d) {
      t(null);
      return;
    }
    requestAnimationFrame(() => {
      if (!d.isConnected) return;
      const n = d.getBoundingClientRect();
      n.width && n.height && t({ width: n.width, height: n.height });
    });
  } };
}
var Ve = /* @__PURE__ */ y('<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M4 7 12 3l8 6-3 11H7z"stroke-dasharray="3 3"></path><circle cx=4 cy=7 r=1.6 fill=currentColor></circle><circle cx=12 cy=3 r=1.6 fill=currentColor></circle><circle cx=20 cy=9 r=1.6 fill=currentColor>'), Be = /* @__PURE__ */ y("<span class=hotkey-badge>"), Oe = /* @__PURE__ */ y('<div class="pen-tool-dropdown select-tool-dropdown"role=menu>'), Re = /* @__PURE__ */ y("<div class=pen-tool-group><button aria-haspopup=menu><div class=tool-icon-wrapper>"), He = /* @__PURE__ */ y("<kbd class=select-tool-key>"), De = /* @__PURE__ */ y("<button role=menuitemradio><span class=select-tool-label>");
const Fe = (e) => (() => {
  var o = Ve();
  return L((t) => {
    var l = e.size ?? 24, r = e.size ?? 24;
    return l !== t.e && w(o, "width", t.e = l), r !== t.t && w(o, "height", t.t = r), t;
  }, {
    e: void 0,
    t: void 0
  }), o;
})(), M = [{
  v: "box",
  icon: q,
  labelKey: "selectBox",
  hint: "V"
}, {
  v: "ellipse",
  icon: ce,
  labelKey: "selectEllipse"
}, {
  v: "lasso",
  icon: de,
  labelKey: "selectLasso",
  hint: "Shift+L"
}, {
  v: "polygon",
  icon: Fe,
  labelKey: "selectPolygon"
}, {
  v: "wand",
  icon: ue,
  labelKey: "selectWand"
}], [I, z] = P("box"), N = () => a.selectedTool === "selection" || a.selectedTool === "lasso", Ie = (e) => {
  const [o, t] = P(!1);
  let l, r;
  const d = Ke(() => l), n = () => e.active ? e.active() : N(), T = () => M.find((c) => c.v === (n() ? a.selectVariant : I())) ?? M[0];
  O(() => {
    N() && z(a.selectVariant);
  }), O(() => {
    if (!o()) return;
    const c = (_) => {
      const k = _.target;
      l?.contains(k) || r?.contains(k) || t(!1);
    }, u = (_) => {
      _.key === "Escape" && t(!1);
    };
    document.addEventListener("pointerdown", c), document.addEventListener("keydown", u), j(() => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", u);
    });
  });
  const A = (c) => {
    F(c), z(c), t(!1);
  }, $ = () => {
    if (n()) {
      t(!o());
      return;
    }
    F(I());
  }, K = (c) => i(`toolbarTool.${c.labelKey}`) + (c.hint ? ` (${c.hint})` : "");
  return (() => {
    var c = Re(), u = c.firstChild, _ = u.firstChild;
    R(u, "click", $);
    var k = l;
    return typeof k == "function" ? H(k, u) : l = u, m(_, () => {
      const s = T().icon;
      return g(s, {
        size: 16
      });
    }, null), m(_, g(re, {
      size: 9,
      class: "submenu-indicator"
    }), null), m(u, g(S, {
      get when() {
        return e.badge;
      },
      get children() {
        var s = Be();
        return m(s, () => e.badge), s;
      }
    }), null), m(c, g(S, {
      get when() {
        return o();
      },
      get children() {
        return g(J, {
          get children() {
            var s = Oe();
            return H((v) => {
              r = v, d.attach(v);
            }, s), m(s, g(W, {
              each: M,
              children: (v) => (() => {
                var p = De(), C = p.firstChild;
                return R(p, "click", () => A(v.v)), m(p, g(v.icon, {
                  size: 16
                }), C), m(C, () => i(`toolbarTool.${v.labelKey}`)), m(p, g(S, {
                  get when() {
                    return v.hint;
                  },
                  get children() {
                    var f = He();
                    return m(f, () => v.hint), f;
                  }
                }), null), L((f) => {
                  var E = n() && a.selectVariant === v.v, V = `select-tool-item ${n() && a.selectVariant === v.v ? "active" : ""}`, B = v.v;
                  return E !== f.e && w(p, "aria-checked", f.e = E), V !== f.t && D(p, f.t = V), B !== f.a && w(p, "data-variant", f.a = B), f;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0
                }), p;
              })()
            })), L((v) => U(s, d.style(), v)), s;
          }
        });
      }
    }), null), L((s) => {
      var v = `toolbar-btn ${n() ? "active" : ""}`, p = e.testId ?? "select-tool-group", C = n(), f = o(), E = `${K(T())} — ${i("toolbarTool.selectGroupHint")}`;
      return v !== s.e && D(u, s.e = v), p !== s.t && w(u, "data-testid", s.t = p), C !== s.a && w(u, "aria-pressed", s.a = C), f !== s.o && w(u, "aria-expanded", s.o = f), E !== s.i && w(u, "title", s.i = E), s;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0
    }), c;
  })();
};
var ze = /* @__PURE__ */ y("<button class=toolbar-btn>"), Ne = /* @__PURE__ */ y("<span class=hotkey-badge>");
const G = () => !a.nodeToolActive && !a.measureActive && !a.dimensionToolActive && !a.artboardToolActive && !a.cutToolActive && !a.segmentDeleteActive && !a.widthToolActive && !a.shapeBuilderActive, b = (e, o, t, l) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: l,
  active: () => a.selectedTool === e && G(),
  run: () => Q(e)
}), x = (e, o, t, l, r, d) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: d,
  active: l,
  run: () => Y(l, r)
}), h = (e, o) => o ? `${e} (${o})` : e, We = [
  b("selection", q, () => h(i("toolbarTool.selection"), "V"), "V"),
  x("node", ve, () => h(i("workspace.tools.node"), "N"), () => a.nodeToolActive, (e) => Z(e), "N"),
  b("path", he, () => h(i("toolbarTool.path"), "P"), "P"),
  b("fineliner", fe, () => h(i("workspace.tools.pencil"), "7"), "7"),
  b("line", me, () => h(i("toolbarTool.line"), "L"), "L"),
  b("rectangle", ge, () => h(i("toolbarTool.rectangle"), "R"), "R"),
  b("circle", pe, () => h(i("toolbarTool.circle"), "O"), "O"),
  b("polygon", be, () => i("workspace.tools.polygon")),
  b("star", we, () => i("workspace.tools.star")),
  b("text", Te, () => h(i("toolbarTool.text"), "T"), "T"),
  b("eraser", _e, () => h(i("toolbarTool.eraser"), "E"), "E"),
  // The path tools a vector editor keeps in its toolbox; until now they were only in the
  // Vector Tools panel, so this workspace's own column had no way to cut a path.
  x("cut", Le, () => h(i("workspace.tools.cut"), "C"), () => a.cutToolActive, (e) => ee(e), "C"),
  x("segmentDelete", ke, () => i("workspace.tools.segmentDelete"), () => a.segmentDeleteActive, (e) => te(e)),
  x("width", xe, () => h(i("workspace.tools.width"), "Shift+W"), () => a.widthToolActive, (e) => oe(e)),
  x("shapeBuilder", ye, () => h(i("workspace.tools.shapeBuilder"), "Shift+M"), () => a.shapeBuilderActive, (e) => le(e)),
  x("measure", $e, () => i("workspace.tools.measure"), () => a.measureActive, (e) => ae(e)),
  x("dimension", Ae, () => i("workspace.tools.dimension"), () => a.dimensionToolActive, (e) => se(e)),
  b("crop", Ce, () => h(i("toolbarTool.crop"), "Shift+C")),
  x("artboard", Ee, () => h(i("toolbarTool.artboard"), "Shift+O"), () => a.artboardToolActive, (e) => ne(e))
], Je = () => g(W, {
  each: We,
  children: (e) => g(S, {
    get when() {
      return e.id !== "selection";
    },
    get fallback() {
      return (
        // Select is a group: box, ellipse, lasso, polygon lasso, Magic Wand.
        g(Ie, {
          testId: "pv-tool-selection",
          badge: "V",
          active: () => (a.selectedTool === "selection" || a.selectedTool === "lasso") && G()
        })
      );
    },
    get children() {
      var o = ze();
      return o.$$click = () => e.run(), m(o, g(e.icon, {
        size: 16
      }), null), m(o, (() => {
        var t = X(() => !!e.hotkey);
        return () => t() && (() => {
          var l = Ne();
          return m(l, () => e.hotkey), l;
        })();
      })(), null), L((t) => {
        var l = !!e.active(), r = `pv-tool-${e.id}`, d = e.active(), n = e.title();
        return l !== t.e && o.classList.toggle("active", t.e = l), r !== t.t && w(o, "data-testid", t.t = r), d !== t.a && w(o, "aria-pressed", t.a = d), n !== t.o && w(o, "title", t.o = n), t;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0
      }), o;
    }
  })
});
ie(["click"]);
export {
  We as PRO_VECTOR_TOOLS,
  Je as ProVectorToolbox,
  Je as default
};
