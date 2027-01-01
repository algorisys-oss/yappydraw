import { al as P, aP as O, s as a, an as G, c5 as K, au as m, at as g, aB as L, b$ as X, bM as z, aw as N, av as i, ay as E, az as w, cD as D, aA as J, aJ as y, cN as H, aS as Q, cO as U, cP as Y, cQ as Z, cR as ee, cS as te, cT as oe, cU as le, cV as ae, cW as se, cX as ne, aL as ie } from "./index-Bx14QkhY.js";
import { c as re, m as q, a as ce, l as de, w as ue, s as ve, p as he, b as fe, d as me, e as ge, f as pe, h as be, g as we, t as Te, i as _e, j as ke, k as xe, n as ye, r as $e, o as Ae, q as Se, u as Ce } from "./wand-sparkles-DC3i2LCI.js";
import { s as Ee } from "./scissors-Czr73dcS.js";
function Le(e, o, t, l = 4, r = 8) {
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
function Ve(e) {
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
    const T = Le(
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
var Re = /* @__PURE__ */ y('<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M4 7 12 3l8 6-3 11H7z"stroke-dasharray="3 3"></path><circle cx=4 cy=7 r=1.6 fill=currentColor></circle><circle cx=12 cy=3 r=1.6 fill=currentColor></circle><circle cx=20 cy=9 r=1.6 fill=currentColor>'), Be = /* @__PURE__ */ y("<span class=hotkey-badge>"), Oe = /* @__PURE__ */ y('<div class="pen-tool-dropdown select-tool-dropdown"role=menu>'), Ke = /* @__PURE__ */ y("<div class=pen-tool-group><button aria-haspopup=menu><div class=tool-icon-wrapper>"), ze = /* @__PURE__ */ y("<kbd class=select-tool-key>"), De = /* @__PURE__ */ y("<button role=menuitemradio><span class=select-tool-label>");
const He = (e) => (() => {
  var o = Re();
  return E((t) => {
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
  icon: He,
  labelKey: "selectPolygon"
}, {
  v: "wand",
  icon: ue,
  labelKey: "selectWand"
}], [I, W] = P("box"), F = () => a.selectedTool === "selection" || a.selectedTool === "lasso", Ie = (e) => {
  const [o, t] = P(!1);
  let l, r;
  const d = Ve(() => l), n = () => e.active ? e.active() : F(), T = () => M.find((c) => c.v === (n() ? a.selectVariant : I())) ?? M[0];
  O(() => {
    F() && W(a.selectVariant);
  }), O(() => {
    if (!o()) return;
    const c = (_) => {
      const k = _.target;
      l?.contains(k) || r?.contains(k) || t(!1);
    }, u = (_) => {
      _.key === "Escape" && t(!1);
    };
    document.addEventListener("pointerdown", c), document.addEventListener("keydown", u), G(() => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", u);
    });
  });
  const A = (c) => {
    H(c), W(c), t(!1);
  }, $ = () => {
    if (n()) {
      t(!o());
      return;
    }
    H(I());
  }, V = (c) => i(`toolbarTool.${c.labelKey}`) + (c.hint ? ` (${c.hint})` : "");
  return (() => {
    var c = Ke(), u = c.firstChild, _ = u.firstChild;
    K(u, "click", $);
    var k = l;
    return typeof k == "function" ? z(k, u) : l = u, m(_, () => {
      const s = T().icon;
      return g(s, {
        size: 16
      });
    }, null), m(_, g(re, {
      size: 9,
      class: "submenu-indicator"
    }), null), m(u, g(L, {
      get when() {
        return e.badge;
      },
      get children() {
        var s = Be();
        return m(s, () => e.badge), s;
      }
    }), null), m(c, g(L, {
      get when() {
        return o();
      },
      get children() {
        return g(X, {
          get children() {
            var s = Oe();
            return z((v) => {
              r = v, d.attach(v);
            }, s), m(s, g(N, {
              each: M,
              children: (v) => (() => {
                var p = De(), S = p.firstChild;
                return K(p, "click", () => A(v.v)), m(p, g(v.icon, {
                  size: 16
                }), S), m(S, () => i(`toolbarTool.${v.labelKey}`)), m(p, g(L, {
                  get when() {
                    return v.hint;
                  },
                  get children() {
                    var f = ze();
                    return m(f, () => v.hint), f;
                  }
                }), null), E((f) => {
                  var C = n() && a.selectVariant === v.v, R = `select-tool-item ${n() && a.selectVariant === v.v ? "active" : ""}`, B = v.v;
                  return C !== f.e && w(p, "aria-checked", f.e = C), R !== f.t && D(p, f.t = R), B !== f.a && w(p, "data-variant", f.a = B), f;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0
                }), p;
              })()
            })), E((v) => J(s, d.style(), v)), s;
          }
        });
      }
    }), null), E((s) => {
      var v = `toolbar-btn ${n() ? "active" : ""}`, p = e.testId ?? "select-tool-group", S = n(), f = o(), C = `${V(T())} — ${i("toolbarTool.selectGroupHint")}`;
      return v !== s.e && D(u, s.e = v), p !== s.t && w(u, "data-testid", s.t = p), S !== s.a && w(u, "aria-pressed", s.a = S), f !== s.o && w(u, "aria-expanded", s.o = f), C !== s.i && w(u, "title", s.i = C), s;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0
    }), c;
  })();
};
var We = /* @__PURE__ */ y("<button class=toolbar-btn>"), Fe = /* @__PURE__ */ y("<span class=hotkey-badge>");
const j = () => !a.nodeToolActive && !a.measureActive && !a.dimensionToolActive && !a.artboardToolActive && !a.cutToolActive && !a.segmentDeleteActive && !a.widthToolActive && !a.shapeBuilderActive, b = (e, o, t, l) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: l,
  active: () => a.selectedTool === e && j(),
  run: () => U(e)
}), x = (e, o, t, l, r, d) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: d,
  active: l,
  run: () => Y(l, r)
}), h = (e, o) => o ? `${e} (${o})` : e, Ne = [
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
  x("cut", Ee, () => h(i("workspace.tools.cut"), "C"), () => a.cutToolActive, (e) => ee(e), "C"),
  x("segmentDelete", ke, () => i("workspace.tools.segmentDelete"), () => a.segmentDeleteActive, (e) => te(e)),
  x("width", xe, () => h(i("workspace.tools.width"), "Shift+W"), () => a.widthToolActive, (e) => oe(e)),
  x("shapeBuilder", ye, () => h(i("workspace.tools.shapeBuilder"), "Shift+M"), () => a.shapeBuilderActive, (e) => le(e)),
  x("measure", $e, () => i("workspace.tools.measure"), () => a.measureActive, (e) => ae(e)),
  x("dimension", Ae, () => i("workspace.tools.dimension"), () => a.dimensionToolActive, (e) => se(e)),
  b("crop", Se, () => h(i("toolbarTool.crop"), "Shift+C")),
  x("artboard", Ce, () => h(i("toolbarTool.artboard"), "Shift+O"), () => a.artboardToolActive, (e) => ne(e))
], Xe = () => g(N, {
  each: Ne,
  children: (e) => g(L, {
    get when() {
      return e.id !== "selection";
    },
    get fallback() {
      return (
        // Select is a group: box, ellipse, lasso, polygon lasso, Magic Wand.
        g(Ie, {
          testId: "pv-tool-selection",
          badge: "V",
          active: () => (a.selectedTool === "selection" || a.selectedTool === "lasso") && j()
        })
      );
    },
    get children() {
      var o = We();
      return o.$$click = () => e.run(), m(o, g(e.icon, {
        size: 16
      }), null), m(o, (() => {
        var t = Q(() => !!e.hotkey);
        return () => t() && (() => {
          var l = Fe();
          return m(l, () => e.hotkey), l;
        })();
      })(), null), E((t) => {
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
  Ne as PRO_VECTOR_TOOLS,
  Xe as ProVectorToolbox,
  Xe as default
};
