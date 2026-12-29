import { aw as P, aA as O, s as r, aB as G, bu as R, aF as m, ax as g, aK as S, aD as X, bo as H, aH as N, aO as i, aI as L, aQ as w, bv as I, aT as Q, aL as x, cV as z, aP as Y, cW as Z, cX as J, cY as U, cZ as ee, c_ as te, c$ as oe, d0 as le, d1 as ae, d2 as se, aN as re } from "./index-9Ko2yRMJ.js";
import { c as ne, m as j, a as ie, l as ce, w as de, s as ue, p as ve, b as he, d as fe, e as me, h as ge, f as pe, t as be, g as we, i as Te, j as _e, k as ke, r as xe, n as $e, o as ye } from "./wand-sparkles-CtsiSOKM.js";
import { p as Ae } from "./pencil-dEf3JPlR.js";
import { s as Ce } from "./scissors-Bry-5dRK.js";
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
const Le = { width: 216, height: 120 }, Se = 768;
function Me(e) {
  const [o, t] = P(null);
  return { style: () => {
    const d = e();
    if (!d) return { top: "-9999px", left: "-9999px", bottom: void 0, transform: void 0 };
    const s = d.getBoundingClientRect();
    if (window.innerWidth <= Se)
      return {
        bottom: `${window.innerHeight - s.top + 8}px`,
        left: "50%",
        transform: "translateX(-50%)",
        top: void 0
      };
    const T = Ee(
      { left: s.left, top: s.top, right: s.right, bottom: s.bottom },
      o() ?? Le,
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
var Pe = /* @__PURE__ */ x('<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M4 7 12 3l8 6-3 11H7z"stroke-dasharray="3 3"></path><circle cx=4 cy=7 r=1.6 fill=currentColor></circle><circle cx=12 cy=3 r=1.6 fill=currentColor></circle><circle cx=20 cy=9 r=1.6 fill=currentColor>'), Ve = /* @__PURE__ */ x("<span class=hotkey-badge>"), Be = /* @__PURE__ */ x('<div class="pen-tool-dropdown select-tool-dropdown"role=menu>'), Ke = /* @__PURE__ */ x("<div class=pen-tool-group><button aria-haspopup=menu><div class=tool-icon-wrapper>"), Oe = /* @__PURE__ */ x("<kbd class=select-tool-key>"), Re = /* @__PURE__ */ x("<button role=menuitemradio><span class=select-tool-label>");
const He = (e) => (() => {
  var o = Pe();
  return L((t) => {
    var l = e.size ?? 24, n = e.size ?? 24;
    return l !== t.e && w(o, "width", t.e = l), n !== t.t && w(o, "height", t.t = n), t;
  }, {
    e: void 0,
    t: void 0
  }), o;
})(), M = [{
  v: "box",
  icon: j,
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
}], [D, F] = P("box"), W = () => r.selectedTool === "selection" || r.selectedTool === "lasso", Ie = (e) => {
  const [o, t] = P(!1);
  let l, n;
  const d = Me(() => l), s = () => e.active ? e.active() : W(), T = () => M.find((c) => c.v === (s() ? r.selectVariant : D())) ?? M[0];
  O(() => {
    W() && F(r.selectVariant);
  }), O(() => {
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
    z(c), F(c), t(!1);
  }, y = () => {
    if (s()) {
      t(!o());
      return;
    }
    z(D());
  }, V = (c) => i(`toolbarTool.${c.labelKey}`) + (c.hint ? ` (${c.hint})` : "");
  return (() => {
    var c = Ke(), u = c.firstChild, _ = u.firstChild;
    R(u, "click", y);
    var k = l;
    return typeof k == "function" ? H(k, u) : l = u, m(_, () => {
      const a = T().icon;
      return g(a, {
        size: 16
      });
    }, null), m(_, g(ne, {
      size: 9,
      class: "submenu-indicator"
    }), null), m(u, g(S, {
      get when() {
        return e.badge;
      },
      get children() {
        var a = Ve();
        return m(a, () => e.badge), a;
      }
    }), null), m(c, g(S, {
      get when() {
        return o();
      },
      get children() {
        return g(X, {
          get children() {
            var a = Be();
            return H((v) => {
              n = v, d.attach(v);
            }, a), m(a, g(N, {
              each: M,
              children: (v) => (() => {
                var p = Re(), C = p.firstChild;
                return R(p, "click", () => A(v.v)), m(p, g(v.icon, {
                  size: 16
                }), C), m(C, () => i(`toolbarTool.${v.labelKey}`)), m(p, g(S, {
                  get when() {
                    return v.hint;
                  },
                  get children() {
                    var f = Oe();
                    return m(f, () => v.hint), f;
                  }
                }), null), L((f) => {
                  var E = s() && r.selectVariant === v.v, B = `select-tool-item ${s() && r.selectVariant === v.v ? "active" : ""}`, K = v.v;
                  return E !== f.e && w(p, "aria-checked", f.e = E), B !== f.t && I(p, f.t = B), K !== f.a && w(p, "data-variant", f.a = K), f;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0
                }), p;
              })()
            })), L((v) => Q(a, d.style(), v)), a;
          }
        });
      }
    }), null), L((a) => {
      var v = `toolbar-btn ${s() ? "active" : ""}`, p = e.testId ?? "select-tool-group", C = s(), f = o(), E = `${V(T())} — ${i("toolbarTool.selectGroupHint")}`;
      return v !== a.e && I(u, a.e = v), p !== a.t && w(u, "data-testid", a.t = p), C !== a.a && w(u, "aria-pressed", a.a = C), f !== a.o && w(u, "aria-expanded", a.o = f), E !== a.i && w(u, "title", a.i = E), a;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0
    }), c;
  })();
};
var ze = /* @__PURE__ */ x("<button class=toolbar-btn>"), De = /* @__PURE__ */ x("<span class=hotkey-badge>");
const q = () => !r.nodeToolActive && !r.measureActive && !r.artboardToolActive && !r.cutToolActive && !r.segmentDeleteActive && !r.widthToolActive && !r.shapeBuilderActive, b = (e, o, t, l) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: l,
  active: () => r.selectedTool === e && q(),
  run: () => Z(e)
}), $ = (e, o, t, l, n, d) => ({
  id: e,
  icon: o,
  title: t,
  hotkey: d,
  active: l,
  run: () => J(l, n)
}), h = (e, o) => o ? `${e} (${o})` : e, Fe = [
  b("selection", j, () => h(i("toolbarTool.selection"), "V"), "V"),
  $("node", ue, () => h(i("workspace.tools.node"), "N"), () => r.nodeToolActive, (e) => U(e), "N"),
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
], Ge = () => g(N, {
  each: Fe,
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
          active: () => (r.selectedTool === "selection" || r.selectedTool === "lasso") && q()
        })
      );
    },
    get children() {
      var o = ze();
      return o.$$click = () => e.run(), m(o, g(e.icon, {
        size: 16
      }), null), m(o, (() => {
        var t = Y(() => !!e.hotkey);
        return () => t() && (() => {
          var l = De();
          return m(l, () => e.hotkey), l;
        })();
      })(), null), L((t) => {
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
