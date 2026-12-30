import { ah as P, al as K, s as r, am as G, bg as O, aq as m, ai as g, av as L, ao as X, ba as z, as as N, az as i, at as S, aB as w, bh as H, aE as Y, aw as x, cX as I, aA as Z, cY as J, cZ as Q, c_ as U, c$ as ee, d0 as te, d1 as oe, d2 as le, d3 as ae, d4 as se, ay as re } from "./index-BfaWHEdm.js";
import { c as ne, m as q, a as ie, l as ce, w as de, s as ue, p as ve, b as he, d as fe, e as me, h as ge, f as pe, t as be, g as we, i as Te, j as _e, k as ke, r as xe, n as ye, o as $e } from "./wand-sparkles-C6KiGpZE.js";
import { p as Ae } from "./pencil-CWK_PHsM.js";
import { s as Ee } from "./scissors-D00I1Vzq.js";
function Ce(e, o, t, l = 4, n = 8) {
  const { width: d, height: s } = o, T = t.width - d - n, A = t.height - s - n, $ = Math.max(0, e.left);
  if ($ <= T) {
    const k = e.bottom + l;
    if (k <= A) return { left: $, top: k };
    const a = e.top - l - s;
    if (a >= n) return { left: $, top: a };
  }
  const c = Math.max(n, Math.min(e.top, Math.max(n, A))), u = e.left - l - d;
  if (u >= n) return { left: u, top: c };
  const _ = e.right + l;
  return _ <= T ? { left: _, top: c } : {
    left: Math.max(n, Math.min($, T)),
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
    const T = Ce(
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
var Pe = /* @__PURE__ */ x('<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M4 7 12 3l8 6-3 11H7z"stroke-dasharray="3 3"></path><circle cx=4 cy=7 r=1.6 fill=currentColor></circle><circle cx=12 cy=3 r=1.6 fill=currentColor></circle><circle cx=20 cy=9 r=1.6 fill=currentColor>'), Ve = /* @__PURE__ */ x("<span class=hotkey-badge>"), Be = /* @__PURE__ */ x('<div class="pen-tool-dropdown select-tool-dropdown"role=menu>'), Re = /* @__PURE__ */ x("<div class=pen-tool-group><button aria-haspopup=menu><div class=tool-icon-wrapper>"), Ke = /* @__PURE__ */ x("<kbd class=select-tool-key>"), Oe = /* @__PURE__ */ x("<button role=menuitemradio><span class=select-tool-label>");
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
  icon: q,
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
}], [D, F] = P("box"), W = () => r.selectedTool === "selection" || r.selectedTool === "lasso", He = (e) => {
  const [o, t] = P(!1);
  let l, n;
  const d = Me(() => l), s = () => e.active ? e.active() : W(), T = () => M.find((c) => c.v === (s() ? r.selectVariant : D())) ?? M[0];
  K(() => {
    W() && F(r.selectVariant);
  }), K(() => {
    if (!o()) return;
    const c = (_) => {
      const k = _.target;
      l?.contains(k) || n?.contains(k) || t(!1);
    }, u = (_) => {
      _.key === "Escape" && t(!1);
    };
    document.addEventListener("pointerdown", c), document.addEventListener("keydown", u), G(() => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", u);
    });
  });
  const A = (c) => {
    I(c), F(c), t(!1);
  }, $ = () => {
    if (s()) {
      t(!o());
      return;
    }
    I(D());
  }, V = (c) => i(`toolbarTool.${c.labelKey}`) + (c.hint ? ` (${c.hint})` : "");
  return (() => {
    var c = Re(), u = c.firstChild, _ = u.firstChild;
    O(u, "click", $);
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
            var a = Be();
            return z((v) => {
              n = v, d.attach(v);
            }, a), m(a, g(N, {
              each: M,
              children: (v) => (() => {
                var p = Oe(), E = p.firstChild;
                return O(p, "click", () => A(v.v)), m(p, g(v.icon, {
                  size: 16
                }), E), m(E, () => i(`toolbarTool.${v.labelKey}`)), m(p, g(L, {
                  get when() {
                    return v.hint;
                  },
                  get children() {
                    var f = Ke();
                    return m(f, () => v.hint), f;
                  }
                }), null), S((f) => {
                  var C = s() && r.selectVariant === v.v, B = `select-tool-item ${s() && r.selectVariant === v.v ? "active" : ""}`, R = v.v;
                  return C !== f.e && w(p, "aria-checked", f.e = C), B !== f.t && H(p, f.t = B), R !== f.a && w(p, "data-variant", f.a = R), f;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0
                }), p;
              })()
            })), S((v) => Y(a, d.style(), v)), a;
          }
        });
      }
    }), null), S((a) => {
      var v = `toolbar-btn ${s() ? "active" : ""}`, p = e.testId ?? "select-tool-group", E = s(), f = o(), C = `${V(T())} — ${i("toolbarTool.selectGroupHint")}`;
      return v !== a.e && H(u, a.e = v), p !== a.t && w(u, "data-testid", a.t = p), E !== a.a && w(u, "aria-pressed", a.a = E), f !== a.o && w(u, "aria-expanded", a.o = f), C !== a.i && w(u, "title", a.i = C), a;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0
    }), c;
  })();
};
var Ie = /* @__PURE__ */ x("<button class=toolbar-btn>"), De = /* @__PURE__ */ x("<span class=hotkey-badge>");
const j = () => !r.nodeToolActive && !r.measureActive && !r.artboardToolActive && !r.cutToolActive && !r.segmentDeleteActive && !r.widthToolActive && !r.shapeBuilderActive, b = (e, o, t, l) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: l,
  active: () => r.selectedTool === e && j(),
  run: () => J(e)
}), y = (e, o, t, l, n, d) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: d,
  active: l,
  run: () => Q(l, n)
}), h = (e, o) => o ? `${e} (${o})` : e, Fe = [
  b("selection", q, () => h(i("toolbarTool.selection"), "V"), "V"),
  y("node", ue, () => h(i("workspace.tools.node"), "N"), () => r.nodeToolActive, (e) => U(e), "N"),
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
  y("cut", Ee, () => h(i("workspace.tools.cut"), "C"), () => r.cutToolActive, (e) => ee(e), "C"),
  y("segmentDelete", Te, () => i("workspace.tools.segmentDelete"), () => r.segmentDeleteActive, (e) => te(e)),
  y("width", _e, () => h(i("workspace.tools.width"), "Shift+W"), () => r.widthToolActive, (e) => oe(e)),
  y("shapeBuilder", ke, () => h(i("workspace.tools.shapeBuilder"), "Shift+M"), () => r.shapeBuilderActive, (e) => le(e)),
  y("measure", xe, () => i("workspace.tools.measure"), () => r.measureActive, (e) => ae(e)),
  b("crop", ye, () => h(i("toolbarTool.crop"), "Shift+C")),
  y("artboard", $e, () => h(i("toolbarTool.artboard"), "Shift+O"), () => r.artboardToolActive, (e) => se(e))
], Ge = () => g(N, {
  each: Fe,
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
        var t = Z(() => !!e.hotkey);
        return () => t() && (() => {
          var l = De();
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
  Fe as PRO_VECTOR_TOOLS,
  Ge as ProVectorToolbox,
  Ge as default
};
