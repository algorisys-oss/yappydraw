import { av as P, az as R, s as r, aA as q, bs as B, aE as m, aw as g, aJ as L, aC as X, bx as z, aG as N, aN as i, aH as S, aP as w, bt as H, aS as J, aK as x, cU as I, aO as U, cV as Y, cW as Z, cX as Q, cY as ee, cZ as te, c_ as oe, c$ as le, d0 as ae, d1 as se, aM as re } from "./index-CY0ij_ZC.js";
import { c as ne, m as G, a as ie, l as ce, w as de, s as ue, p as ve, b as he, d as fe, e as me, h as ge, f as pe, t as be, g as we, i as Te, j as _e, k as ke, r as xe, n as $e, o as ye } from "./wand-sparkles-2voMAJZZ.js";
import { p as Ae } from "./pencil-BnRKjRkz.js";
import { s as Ce } from "./scissors-C9htoOQe.js";
function Ee(e, o, t, l = 4, n = 8) {
  const { width: d, height: s } = o, T = t.width - d - n, A = t.height - s - n, y = Math.max(0, e.left);
  if (y <= T) {
    const k = e.bottom + l;
    if (k <= A) return { left: y, top: k };
    const a = e.top - l - s;
    if (a >= n) return { left: y, top: a };
  }
  const c = Math.max(n, Math.min(e.top, Math.max(n, A))), u = e.left - l - d;
  if (u >= n) return { left: u, top: c };
  const _ = e.right + l;
  return _ <= T ? { left: _, top: c } : {
    left: Math.max(n, Math.min(y, T)),
    top: Math.max(n, Math.min(e.bottom + l, Math.max(n, A)))
  };
}
const Se = { width: 216, height: 120 }, Le = 768;
function Me(e) {
  const [o, t] = P(null);
  return { style: () => {
    const d = e();
    if (!d) return { top: "-9999px", left: "-9999px", bottom: void 0, transform: void 0 };
    const s = d.getBoundingClientRect();
    if (window.innerWidth <= Le)
      return {
        bottom: `${window.innerHeight - s.top + 8}px`,
        left: "50%",
        transform: "translateX(-50%)",
        top: void 0
      };
    const T = Ee(
      { left: s.left, top: s.top, right: s.right, bottom: s.bottom },
      o() ?? Se,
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
      const s = d.getBoundingClientRect();
      s.width && s.height && t({ width: s.width, height: s.height });
    });
  } };
}
var Pe = /* @__PURE__ */ x('<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M4 7 12 3l8 6-3 11H7z"stroke-dasharray="3 3"></path><circle cx=4 cy=7 r=1.6 fill=currentColor></circle><circle cx=12 cy=3 r=1.6 fill=currentColor></circle><circle cx=20 cy=9 r=1.6 fill=currentColor>'), Ve = /* @__PURE__ */ x("<span class=hotkey-badge>"), Ke = /* @__PURE__ */ x('<div class="pen-tool-dropdown select-tool-dropdown"role=menu>'), Oe = /* @__PURE__ */ x("<div class=pen-tool-group><button aria-haspopup=menu><div class=tool-icon-wrapper>"), Re = /* @__PURE__ */ x("<kbd class=select-tool-key>"), Be = /* @__PURE__ */ x("<button role=menuitemradio><span class=select-tool-label>");
const ze = (e) => (() => {
  var o = Pe();
  return S((t) => {
    var l = e.size ?? 24, n = e.size ?? 24;
    return l !== t.e && w(o, "width", t.e = l), n !== t.t && w(o, "height", t.t = n), t;
  }, {
    e: void 0,
    t: void 0
  }), o;
})(), M = [{
  v: "box",
  icon: G,
  labelKey: "selectBox",
  hint: "V"
}, {
  v: "ellipse",
  icon: ie,
  labelKey: "selectEllipse"
}, {
  v: "lasso",
  icon: ce,
  labelKey: "selectLasso",
  hint: "Shift+L"
}, {
  v: "polygon",
  icon: ze,
  labelKey: "selectPolygon"
}, {
  v: "wand",
  icon: de,
  labelKey: "selectWand"
}], [W, D] = P("box"), F = () => r.selectedTool === "selection" || r.selectedTool === "lasso", He = (e) => {
  const [o, t] = P(!1);
  let l, n;
  const d = Me(() => l), s = () => e.active ? e.active() : F(), T = () => M.find((c) => c.v === (s() ? r.selectVariant : W())) ?? M[0];
  R(() => {
    F() && D(r.selectVariant);
  }), R(() => {
    if (!o()) return;
    const c = (_) => {
      const k = _.target;
      l?.contains(k) || n?.contains(k) || t(!1);
    }, u = (_) => {
      _.key === "Escape" && t(!1);
    };
    document.addEventListener("pointerdown", c), document.addEventListener("keydown", u), q(() => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", u);
    });
  });
  const A = (c) => {
    I(c), D(c), t(!1);
  }, y = () => {
    if (s()) {
      t(!o());
      return;
    }
    I(W());
  }, V = (c) => i(`toolbarTool.${c.labelKey}`) + (c.hint ? ` (${c.hint})` : "");
  return (() => {
    var c = Oe(), u = c.firstChild, _ = u.firstChild;
    B(u, "click", y);
    var k = l;
    return typeof k == "function" ? z(k, u) : l = u, m(_, () => {
      const a = T().icon;
      return g(a, {
        size: 16
      });
    }, null), m(_, g(ne, {
      size: 9,
      class: "submenu-indicator"
    }), null), m(u, g(L, {
      get when() {
        return e.badge;
      },
      get children() {
        var a = Ve();
        return m(a, () => e.badge), a;
      }
    }), null), m(c, g(L, {
      get when() {
        return o();
      },
      get children() {
        return g(X, {
          get children() {
            var a = Ke();
            return z((v) => {
              n = v, d.attach(v);
            }, a), m(a, g(N, {
              each: M,
              children: (v) => (() => {
                var p = Be(), C = p.firstChild;
                return B(p, "click", () => A(v.v)), m(p, g(v.icon, {
                  size: 16
                }), C), m(C, () => i(`toolbarTool.${v.labelKey}`)), m(p, g(L, {
                  get when() {
                    return v.hint;
                  },
                  get children() {
                    var f = Re();
                    return m(f, () => v.hint), f;
                  }
                }), null), S((f) => {
                  var E = s() && r.selectVariant === v.v, K = `select-tool-item ${s() && r.selectVariant === v.v ? "active" : ""}`, O = v.v;
                  return E !== f.e && w(p, "aria-checked", f.e = E), K !== f.t && H(p, f.t = K), O !== f.a && w(p, "data-variant", f.a = O), f;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0
                }), p;
              })()
            })), S((v) => J(a, d.style(), v)), a;
          }
        });
      }
    }), null), S((a) => {
      var v = `toolbar-btn ${s() ? "active" : ""}`, p = e.testId ?? "select-tool-group", C = s(), f = o(), E = `${V(T())} — ${i("toolbarTool.selectGroupHint")}`;
      return v !== a.e && H(u, a.e = v), p !== a.t && w(u, "data-testid", a.t = p), C !== a.a && w(u, "aria-pressed", a.a = C), f !== a.o && w(u, "aria-expanded", a.o = f), E !== a.i && w(u, "title", a.i = E), a;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0
    }), c;
  })();
};
var Ie = /* @__PURE__ */ x("<button class=toolbar-btn>"), We = /* @__PURE__ */ x("<span class=hotkey-badge>");
const j = () => !r.nodeToolActive && !r.measureActive && !r.artboardToolActive && !r.cutToolActive && !r.segmentDeleteActive && !r.widthToolActive && !r.shapeBuilderActive, b = (e, o, t, l) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: l,
  active: () => r.selectedTool === e && j(),
  run: () => Y(e)
}), $ = (e, o, t, l, n, d) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: d,
  active: l,
  run: () => Z(l, n)
}), h = (e, o) => o ? `${e} (${o})` : e, De = [
  b("selection", G, () => h(i("toolbarTool.selection"), "V"), "V"),
  $("node", ue, () => h(i("workspace.tools.node"), "N"), () => r.nodeToolActive, (e) => Q(e), "N"),
  b("path", ve, () => h(i("toolbarTool.path"), "P"), "P"),
  b("fineliner", Ae, () => h(i("workspace.tools.pencil"), "7"), "7"),
  b("line", he, () => h(i("toolbarTool.line"), "L"), "L"),
  b("rectangle", fe, () => h(i("toolbarTool.rectangle"), "R"), "R"),
  b("circle", me, () => h(i("toolbarTool.circle"), "O"), "O"),
  b("polygon", ge, () => i("workspace.tools.polygon")),
  b("star", pe, () => i("workspace.tools.star")),
  b("text", be, () => h(i("toolbarTool.text"), "T"), "T"),
  b("eraser", we, () => h(i("toolbarTool.eraser"), "E"), "E"),
  // The path tools a vector editor keeps in its toolbox; until now they were only in the
  // Vector Tools panel, so this workspace's own column had no way to cut a path.
  $("cut", Ce, () => h(i("workspace.tools.cut"), "C"), () => r.cutToolActive, (e) => ee(e), "C"),
  $("segmentDelete", Te, () => i("workspace.tools.segmentDelete"), () => r.segmentDeleteActive, (e) => te(e)),
  $("width", _e, () => h(i("workspace.tools.width"), "Shift+W"), () => r.widthToolActive, (e) => oe(e)),
  $("shapeBuilder", ke, () => h(i("workspace.tools.shapeBuilder"), "Shift+M"), () => r.shapeBuilderActive, (e) => le(e)),
  $("measure", xe, () => i("workspace.tools.measure"), () => r.measureActive, (e) => ae(e)),
  b("crop", $e, () => h(i("toolbarTool.crop"), "Shift+C")),
  $("artboard", ye, () => h(i("toolbarTool.artboard"), "Shift+O"), () => r.artboardToolActive, (e) => se(e))
], qe = () => g(N, {
  each: De,
  children: (e) => g(L, {
    get when() {
      return e.id !== "selection";
    },
    get fallback() {
      return (
        // Select is a group: box, ellipse, lasso, polygon lasso, Magic Wand.
        g(He, {
          testId: "pv-tool-selection",
          badge: "V",
          active: () => (r.selectedTool === "selection" || r.selectedTool === "lasso") && j()
        })
      );
    },
    get children() {
      var o = Ie();
      return o.$$click = () => e.run(), m(o, g(e.icon, {
        size: 16
      }), null), m(o, (() => {
        var t = U(() => !!e.hotkey);
        return () => t() && (() => {
          var l = We();
          return m(l, () => e.hotkey), l;
        })();
      })(), null), S((t) => {
        var l = !!e.active(), n = `pv-tool-${e.id}`, d = e.active(), s = e.title();
        return l !== t.e && o.classList.toggle("active", t.e = l), n !== t.t && w(o, "data-testid", t.t = n), d !== t.a && w(o, "aria-pressed", t.a = d), s !== t.o && w(o, "title", t.o = s), t;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0
      }), o;
    }
  })
});
re(["click"]);
export {
  De as PRO_VECTOR_TOOLS,
  qe as ProVectorToolbox,
  qe as default
};
