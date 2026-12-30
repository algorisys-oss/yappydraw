import { ad as P, aH as R, s as r, af as G, bE as O, am as m, al as g, at as L, by as X, bj as H, ao as q, an as i, aq as S, ar as w, c8 as z, as as J, aB as x, ci as D, aK as Q, cj as U, ck as Y, cl as Z, cm as ee, cn as te, co as oe, cp as le, cq as ae, cr as se, aD as re } from "./index-PnkwBRZZ.js";
import { c as ne, m as N, a as ie, l as ce, w as de, s as ue, p as ve, b as he, d as fe, e as me, f as ge, h as pe, g as be, t as we, i as Te, j as _e, k as ke, n as xe, r as ye, o as $e, q as Ae } from "./wand-sparkles-CQ-Nq55T.js";
import { s as Ee } from "./scissors-BZvQfWXs.js";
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
var Pe = /* @__PURE__ */ x('<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M4 7 12 3l8 6-3 11H7z"stroke-dasharray="3 3"></path><circle cx=4 cy=7 r=1.6 fill=currentColor></circle><circle cx=12 cy=3 r=1.6 fill=currentColor></circle><circle cx=20 cy=9 r=1.6 fill=currentColor>'), Ve = /* @__PURE__ */ x("<span class=hotkey-badge>"), Be = /* @__PURE__ */ x('<div class="pen-tool-dropdown select-tool-dropdown"role=menu>'), Ke = /* @__PURE__ */ x("<div class=pen-tool-group><button aria-haspopup=menu><div class=tool-icon-wrapper>"), Re = /* @__PURE__ */ x("<kbd class=select-tool-key>"), Oe = /* @__PURE__ */ x("<button role=menuitemradio><span class=select-tool-label>");
const He = (e) => (() => {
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
  icon: N,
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
  icon: He,
  labelKey: "selectPolygon"
}, {
  v: "wand",
  icon: de,
  labelKey: "selectWand"
}], [I, F] = P("box"), W = () => r.selectedTool === "selection" || r.selectedTool === "lasso", ze = (e) => {
  const [o, t] = P(!1);
  let l, n;
  const d = Me(() => l), s = () => e.active ? e.active() : W(), T = () => M.find((c) => c.v === (s() ? r.selectVariant : I())) ?? M[0];
  R(() => {
    W() && F(r.selectVariant);
  }), R(() => {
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
    D(c), F(c), t(!1);
  }, $ = () => {
    if (s()) {
      t(!o());
      return;
    }
    D(I());
  }, V = (c) => i(`toolbarTool.${c.labelKey}`) + (c.hint ? ` (${c.hint})` : "");
  return (() => {
    var c = Ke(), u = c.firstChild, _ = u.firstChild;
    O(u, "click", $);
    var k = l;
    return typeof k == "function" ? H(k, u) : l = u, m(_, () => {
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
            return H((v) => {
              n = v, d.attach(v);
            }, a), m(a, g(q, {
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
                    var f = Re();
                    return m(f, () => v.hint), f;
                  }
                }), null), S((f) => {
                  var C = s() && r.selectVariant === v.v, B = `select-tool-item ${s() && r.selectVariant === v.v ? "active" : ""}`, K = v.v;
                  return C !== f.e && w(p, "aria-checked", f.e = C), B !== f.t && z(p, f.t = B), K !== f.a && w(p, "data-variant", f.a = K), f;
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
      var v = `toolbar-btn ${s() ? "active" : ""}`, p = e.testId ?? "select-tool-group", E = s(), f = o(), C = `${V(T())} — ${i("toolbarTool.selectGroupHint")}`;
      return v !== a.e && z(u, a.e = v), p !== a.t && w(u, "data-testid", a.t = p), E !== a.a && w(u, "aria-pressed", a.a = E), f !== a.o && w(u, "aria-expanded", a.o = f), C !== a.i && w(u, "title", a.i = C), a;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0
    }), c;
  })();
};
var De = /* @__PURE__ */ x("<button class=toolbar-btn>"), Ie = /* @__PURE__ */ x("<span class=hotkey-badge>");
const j = () => !r.nodeToolActive && !r.measureActive && !r.artboardToolActive && !r.cutToolActive && !r.segmentDeleteActive && !r.widthToolActive && !r.shapeBuilderActive, b = (e, o, t, l) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: l,
  active: () => r.selectedTool === e && j(),
  run: () => U(e)
}), y = (e, o, t, l, n, d) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: d,
  active: l,
  run: () => Y(l, n)
}), h = (e, o) => o ? `${e} (${o})` : e, Fe = [
  b("selection", N, () => h(i("toolbarTool.selection"), "V"), "V"),
  y("node", ue, () => h(i("workspace.tools.node"), "N"), () => r.nodeToolActive, (e) => Z(e), "N"),
  b("path", ve, () => h(i("toolbarTool.path"), "P"), "P"),
  b("fineliner", he, () => h(i("workspace.tools.pencil"), "7"), "7"),
  b("line", fe, () => h(i("toolbarTool.line"), "L"), "L"),
  b("rectangle", me, () => h(i("toolbarTool.rectangle"), "R"), "R"),
  b("circle", ge, () => h(i("toolbarTool.circle"), "O"), "O"),
  b("polygon", pe, () => i("workspace.tools.polygon")),
  b("star", be, () => i("workspace.tools.star")),
  b("text", we, () => h(i("toolbarTool.text"), "T"), "T"),
  b("eraser", Te, () => h(i("toolbarTool.eraser"), "E"), "E"),
  // The path tools a vector editor keeps in its toolbox; until now they were only in the
  // Vector Tools panel, so this workspace's own column had no way to cut a path.
  y("cut", Ee, () => h(i("workspace.tools.cut"), "C"), () => r.cutToolActive, (e) => ee(e), "C"),
  y("segmentDelete", _e, () => i("workspace.tools.segmentDelete"), () => r.segmentDeleteActive, (e) => te(e)),
  y("width", ke, () => h(i("workspace.tools.width"), "Shift+W"), () => r.widthToolActive, (e) => oe(e)),
  y("shapeBuilder", xe, () => h(i("workspace.tools.shapeBuilder"), "Shift+M"), () => r.shapeBuilderActive, (e) => le(e)),
  y("measure", ye, () => i("workspace.tools.measure"), () => r.measureActive, (e) => ae(e)),
  b("crop", $e, () => h(i("toolbarTool.crop"), "Shift+C")),
  y("artboard", Ae, () => h(i("toolbarTool.artboard"), "Shift+O"), () => r.artboardToolActive, (e) => se(e))
], je = () => g(q, {
  each: Fe,
  children: (e) => g(L, {
    get when() {
      return e.id !== "selection";
    },
    get fallback() {
      return (
        // Select is a group: box, ellipse, lasso, polygon lasso, Magic Wand.
        g(ze, {
          testId: "pv-tool-selection",
          badge: "V",
          active: () => (r.selectedTool === "selection" || r.selectedTool === "lasso") && j()
        })
      );
    },
    get children() {
      var o = De();
      return o.$$click = () => e.run(), m(o, g(e.icon, {
        size: 16
      }), null), m(o, (() => {
        var t = Q(() => !!e.hotkey);
        return () => t() && (() => {
          var l = Ie();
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
  je as ProVectorToolbox,
  je as default
};
