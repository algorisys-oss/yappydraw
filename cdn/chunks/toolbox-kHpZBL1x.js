import { av as P, az as R, s as n, aA as X, bs as B, aE as p, aw as m, aJ as L, aC as D, bx as z, aG as G, aN as i, aH as S, aP as w, bt as H, aS as J, aK as x, cU as I, aO as U, cV as Y, cW as Z, cX as Q, cY as tt, cZ as et, c_ as ot, c$ as lt, d0 as at, aM as st } from "./index-Bzs4Tldy.js";
import { c as rt, m as j, a as nt, l as it, w as ct, s as dt, p as ut, b as vt, d as ht, e as ft, h as pt, f as mt, t as bt, g as gt, i as wt, j as Tt, r as _t, k as kt, n as xt } from "./wand-sparkles-DimfwNel.js";
import { p as $t } from "./pencil-CTl70Py7.js";
import { s as yt } from "./scissors-Bi_hjhlf.js";
function Ct(t, o, e, l = 4, r = 8) {
  const { width: d, height: s } = o, T = e.width - d - r, C = e.height - s - r, $ = Math.max(0, t.left);
  if ($ <= T) {
    const k = t.bottom + l;
    if (k <= C) return { left: $, top: k };
    const a = t.top - l - s;
    if (a >= r) return { left: $, top: a };
  }
  const c = Math.max(r, Math.min(t.top, Math.max(r, C))), u = t.left - l - d;
  if (u >= r) return { left: u, top: c };
  const _ = t.right + l;
  return _ <= T ? { left: _, top: c } : {
    left: Math.max(r, Math.min($, T)),
    top: Math.max(r, Math.min(t.bottom + l, Math.max(r, C)))
  };
}
const Et = { width: 216, height: 120 }, At = 768;
function St(t) {
  const [o, e] = P(null);
  return { style: () => {
    const d = t();
    if (!d) return { top: "-9999px", left: "-9999px", bottom: void 0, transform: void 0 };
    const s = d.getBoundingClientRect();
    if (window.innerWidth <= At)
      return {
        bottom: `${window.innerHeight - s.top + 8}px`,
        left: "50%",
        transform: "translateX(-50%)",
        top: void 0
      };
    const T = Ct(
      { left: s.left, top: s.top, right: s.right, bottom: s.bottom },
      o() ?? Et,
      { width: window.innerWidth, height: window.innerHeight }
    );
    return { top: `${T.top}px`, left: `${T.left}px`, bottom: void 0, transform: void 0 };
  }, attach: (d) => {
    if (!d) {
      e(null);
      return;
    }
    requestAnimationFrame(() => {
      if (!d.isConnected) return;
      const s = d.getBoundingClientRect();
      s.width && s.height && e({ width: s.width, height: s.height });
    });
  } };
}
var Lt = /* @__PURE__ */ x('<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M4 7 12 3l8 6-3 11H7z"stroke-dasharray="3 3"></path><circle cx=4 cy=7 r=1.6 fill=currentColor></circle><circle cx=12 cy=3 r=1.6 fill=currentColor></circle><circle cx=20 cy=9 r=1.6 fill=currentColor>'), Mt = /* @__PURE__ */ x("<span class=hotkey-badge>"), Pt = /* @__PURE__ */ x('<div class="pen-tool-dropdown select-tool-dropdown"role=menu>'), Vt = /* @__PURE__ */ x("<div class=pen-tool-group><button aria-haspopup=menu><div class=tool-icon-wrapper>"), Kt = /* @__PURE__ */ x("<kbd class=select-tool-key>"), Ot = /* @__PURE__ */ x("<button role=menuitemradio><span class=select-tool-label>");
const Rt = (t) => (() => {
  var o = Lt();
  return S((e) => {
    var l = t.size ?? 24, r = t.size ?? 24;
    return l !== e.e && w(o, "width", e.e = l), r !== e.t && w(o, "height", e.t = r), e;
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
  icon: nt,
  labelKey: "selectEllipse"
}, {
  v: "lasso",
  icon: it,
  labelKey: "selectLasso",
  hint: "Shift+L"
}, {
  v: "polygon",
  icon: Rt,
  labelKey: "selectPolygon"
}, {
  v: "wand",
  icon: ct,
  labelKey: "selectWand"
}], [W, F] = P("box"), N = () => n.selectedTool === "selection" || n.selectedTool === "lasso", Bt = (t) => {
  const [o, e] = P(!1);
  let l, r;
  const d = St(() => l), s = () => t.active ? t.active() : N(), T = () => M.find((c) => c.v === (s() ? n.selectVariant : W())) ?? M[0];
  R(() => {
    N() && F(n.selectVariant);
  }), R(() => {
    if (!o()) return;
    const c = (_) => {
      const k = _.target;
      l?.contains(k) || r?.contains(k) || e(!1);
    }, u = (_) => {
      _.key === "Escape" && e(!1);
    };
    document.addEventListener("pointerdown", c), document.addEventListener("keydown", u), X(() => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", u);
    });
  });
  const C = (c) => {
    I(c), F(c), e(!1);
  }, $ = () => {
    if (s()) {
      e(!o());
      return;
    }
    I(W());
  }, V = (c) => i(`toolbarTool.${c.labelKey}`) + (c.hint ? ` (${c.hint})` : "");
  return (() => {
    var c = Vt(), u = c.firstChild, _ = u.firstChild;
    B(u, "click", $);
    var k = l;
    return typeof k == "function" ? z(k, u) : l = u, p(_, () => {
      const a = T().icon;
      return m(a, {
        size: 16
      });
    }, null), p(_, m(rt, {
      size: 9,
      class: "submenu-indicator"
    }), null), p(u, m(L, {
      get when() {
        return t.badge;
      },
      get children() {
        var a = Mt();
        return p(a, () => t.badge), a;
      }
    }), null), p(c, m(L, {
      get when() {
        return o();
      },
      get children() {
        return m(D, {
          get children() {
            var a = Pt();
            return z((v) => {
              r = v, d.attach(v);
            }, a), p(a, m(G, {
              each: M,
              children: (v) => (() => {
                var b = Ot(), E = b.firstChild;
                return B(b, "click", () => C(v.v)), p(b, m(v.icon, {
                  size: 16
                }), E), p(E, () => i(`toolbarTool.${v.labelKey}`)), p(b, m(L, {
                  get when() {
                    return v.hint;
                  },
                  get children() {
                    var f = Kt();
                    return p(f, () => v.hint), f;
                  }
                }), null), S((f) => {
                  var A = s() && n.selectVariant === v.v, K = `select-tool-item ${s() && n.selectVariant === v.v ? "active" : ""}`, O = v.v;
                  return A !== f.e && w(b, "aria-checked", f.e = A), K !== f.t && H(b, f.t = K), O !== f.a && w(b, "data-variant", f.a = O), f;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0
                }), b;
              })()
            })), S((v) => J(a, d.style(), v)), a;
          }
        });
      }
    }), null), S((a) => {
      var v = `toolbar-btn ${s() ? "active" : ""}`, b = t.testId ?? "select-tool-group", E = s(), f = o(), A = `${V(T())} — ${i("toolbarTool.selectGroupHint")}`;
      return v !== a.e && H(u, a.e = v), b !== a.t && w(u, "data-testid", a.t = b), E !== a.a && w(u, "aria-pressed", a.a = E), f !== a.o && w(u, "aria-expanded", a.o = f), A !== a.i && w(u, "title", a.i = A), a;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0
    }), c;
  })();
};
var zt = /* @__PURE__ */ x("<button class=toolbar-btn>"), Ht = /* @__PURE__ */ x("<span class=hotkey-badge>");
const q = () => !n.nodeToolActive && !n.measureActive && !n.artboardToolActive && !n.cutToolActive && !n.widthToolActive && !n.shapeBuilderActive, g = (t, o, e, l) => ({
  id: t,
  icon: o,
  title: e,
  hotkey: l,
  active: () => n.selectedTool === t && q(),
  run: () => Y(t)
}), y = (t, o, e, l, r, d) => ({
  id: t,
  icon: o,
  title: e,
  hotkey: d,
  active: l,
  run: () => Z(l, r)
}), h = (t, o) => o ? `${t} (${o})` : t, It = [
  g("selection", j, () => h(i("toolbarTool.selection"), "V"), "V"),
  y("node", dt, () => h(i("workspace.tools.node"), "N"), () => n.nodeToolActive, (t) => Q(t), "N"),
  g("path", ut, () => h(i("toolbarTool.path"), "P"), "P"),
  g("fineliner", $t, () => h(i("workspace.tools.pencil"), "7"), "7"),
  g("line", vt, () => h(i("toolbarTool.line"), "L"), "L"),
  g("rectangle", ht, () => h(i("toolbarTool.rectangle"), "R"), "R"),
  g("circle", ft, () => h(i("toolbarTool.circle"), "O"), "O"),
  g("polygon", pt, () => i("workspace.tools.polygon")),
  g("star", mt, () => i("workspace.tools.star")),
  g("text", bt, () => h(i("toolbarTool.text"), "T"), "T"),
  g("eraser", gt, () => h(i("toolbarTool.eraser"), "E"), "E"),
  // The path tools a vector editor keeps in its toolbox; until now they were only in the
  // Vector Tools panel, so this workspace's own column had no way to cut a path.
  y("cut", yt, () => h(i("workspace.tools.cut"), "C"), () => n.cutToolActive, (t) => tt(t), "C"),
  y("width", wt, () => h(i("workspace.tools.width"), "Shift+W"), () => n.widthToolActive, (t) => et(t)),
  y("shapeBuilder", Tt, () => h(i("workspace.tools.shapeBuilder"), "Shift+M"), () => n.shapeBuilderActive, (t) => ot(t)),
  y("measure", _t, () => i("workspace.tools.measure"), () => n.measureActive, (t) => lt(t)),
  g("crop", kt, () => h(i("toolbarTool.crop"), "Shift+C")),
  y("artboard", xt, () => h(i("toolbarTool.artboard"), "Shift+O"), () => n.artboardToolActive, (t) => at(t))
], jt = () => m(G, {
  each: It,
  children: (t) => m(L, {
    get when() {
      return t.id !== "selection";
    },
    get fallback() {
      return (
        // Select is a group: box, ellipse, lasso, polygon lasso, Magic Wand.
        m(Bt, {
          testId: "pv-tool-selection",
          badge: "V",
          active: () => (n.selectedTool === "selection" || n.selectedTool === "lasso") && q()
        })
      );
    },
    get children() {
      var o = zt();
      return o.$$click = () => t.run(), p(o, m(t.icon, {
        size: 16
      }), null), p(o, (() => {
        var e = U(() => !!t.hotkey);
        return () => e() && (() => {
          var l = Ht();
          return p(l, () => t.hotkey), l;
        })();
      })(), null), S((e) => {
        var l = !!t.active(), r = `pv-tool-${t.id}`, d = t.active(), s = t.title();
        return l !== e.e && o.classList.toggle("active", e.e = l), r !== e.t && w(o, "data-testid", e.t = r), d !== e.a && w(o, "aria-pressed", e.a = d), s !== e.o && w(o, "title", e.o = s), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0
      }), o;
    }
  })
});
st(["click"]);
export {
  It as PRO_VECTOR_TOOLS,
  jt as ProVectorToolbox,
  jt as default
};
