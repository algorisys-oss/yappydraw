import { ad as M, aN as fe, ag as ye, aO as we, al as k, am as a, at as V, aq as v, ar as b, ao as H, an as n, d as Se, as as u, aP as $e, aB as C, s as D, aQ as Pe, aR as Te, aS as ke, b as Ce, aD as _e } from "./index-PnkwBRZZ.js";
import { b as oe, c as Le, a as Me, w as de } from "./overlay-transform-BkNcdVeM.js";
import { o as Re } from "./use-escape-BpoIuCus.js";
var ze = /* @__PURE__ */ C("<svg width=100% height=100% data-testid=layout-guides-preview style=position:fixed;inset:0;pointer-events:none;z-index:19990;overflow:visible>"), Ge = /* @__PURE__ */ C("<div role=status style=font-size:11px;color:#dc2626>"), Ae = /* @__PURE__ */ C('<div role=dialog data-testid=layout-guides-dialog style="position:fixed;top:72px;right:16px;width:260px;z-index:20000;background:var(--bg-panel, #fff);color:var(--text-primary, #1f2937);border-radius:12px;padding:14px;box-shadow:0 12px 40px rgba(0,0,0,0.25);display:flex;flex-direction:column;gap:8px"><div style=font-weight:600;font-size:14px></div><div style=font-size:11px;opacity:0.75> <b></b> · </div><div></div><label><input type=number min=1 max=200></label><label><input type=number min=0 step=any></label><div></div><label><input type=number min=1 max=200></label><label><input type=number min=0 step=any></label><div style=display:flex;justify-content:space-between;align-items:center><span></span><label style=font-weight:400;text-transform:none;display:flex;gap:4px;align-items:center><input type=checkbox></label></div><label style=display:flex;align-items:center;gap:6px;font-size:12px;margin-top:4px><input type=checkbox style=width:14px;height:14px;margin:0;flex:none><span></span></label><div style=display:flex;justify-content:flex-end;gap:8px;margin-top:4px><button style="padding:6px 14px;border-radius:6px;border:1px solid var(--border-color,#d1d5db);background:transparent;color:inherit;cursor:pointer"></button><button style="padding:6px 14px;border-radius:6px;border:none;background:var(--accent,#3b82f6);color:#fff;cursor:pointer">'), Oe = /* @__PURE__ */ C('<svg><rect fill=none stroke=#16b9c9 stroke-dasharray="4 3"></svg>', !1, !0, !1), De = /* @__PURE__ */ C("<svg><rect fill=rgba(236,72,153,0.16) stroke=#16b9c9 stroke-width=1></svg>", !1, !0, !1), Ee = /* @__PURE__ */ C("<label><input type=number min=0 step=any>");
const [J, Z] = M(!1), [E, Fe] = M(null), Be = () => {
  const g = Le(), R = Me(), m = de(g.x, g.y), S = de(g.x + R.w, g.y + R.h);
  return {
    kind: "page",
    label: n("gridPanel.dlgVisible"),
    rect: {
      x: Math.min(m.x, S.x),
      y: Math.min(m.y, S.y),
      width: Math.abs(S.x - m.x),
      height: Math.abs(S.y - m.y)
    }
  };
}, je = () => {
  Fe($e() ?? Be()), Z(!0);
}, Ie = J, We = () => {
  Re(J, () => Z(!1));
  const [g, R] = M({
    ...fe
  }), [m, S] = M(!0), [ee, ge] = M(!1), F = () => D.gridSettings.unit ?? "px", B = (t) => Te(t, F()), z = (t) => R((i) => ({
    ...i,
    ...t
  })), U = (t, i) => {
    const r = parseFloat(i);
    if (!Number.isFinite(r) || r < 0) return;
    const s = Pe(r, F());
    m() && t.startsWith("margin") ? z({
      marginTop: s,
      marginRight: s,
      marginBottom: s,
      marginLeft: s
    }) : z({
      [t]: s
    });
  }, te = (t, i) => {
    const r = parseInt(i, 10);
    Number.isFinite(r) && r >= 1 && z({
      [t]: Math.min(200, r)
    });
  }, $ = ye(() => {
    const t = E();
    return t ? we(t.rect, g()) : {
      columns: [],
      rows: []
    };
  }), ne = (t, i, r, s) => {
    D.viewState.scale, D.viewState.panX, D.viewState.panY;
    const l = oe(t, i), d = oe(r, s);
    return {
      x: Math.min(l.x, d.x),
      y: Math.min(l.y, d.y),
      w: Math.abs(d.x - l.x),
      h: Math.abs(d.y - l.y)
    };
  }, N = () => Z(!1), ce = () => {
    const t = E();
    if (!t) {
      N();
      return;
    }
    const i = ke(g(), {
      rect: t.rect,
      replace: ee()
    });
    i.length && (Ce(n("gridPanel.dlgAdded", {
      count: i.length
    }), "success"), N());
  }, _ = {
    display: "flex",
    "align-items": "center",
    "justify-content": "space-between",
    gap: "8px",
    "font-size": "12px"
  }, L = {
    width: "64px",
    padding: "3px 5px",
    "border-radius": "5px",
    border: "1px solid var(--border-color, #d1d5db)",
    background: "var(--bg-secondary, #fff)",
    color: "inherit",
    "font-size": "12px"
  }, Y = {
    "font-size": "11px",
    "font-weight": 600,
    opacity: 0.7,
    "margin-top": "4px",
    "text-transform": "uppercase",
    "letter-spacing": "0.04em"
  };
  return k(V, {
    get when() {
      return J();
    },
    get children() {
      return [(() => {
        var t = ze();
        return a(t, k(V, {
          get when() {
            return E();
          },
          children: (i) => {
            const r = () => ne(i().rect.x, i().rect.y, i().rect.x + i().rect.width, i().rect.y + i().rect.height);
            return (() => {
              var s = Oe();
              return v((l) => {
                var d = r().x, c = r().y, o = r().w, x = r().h;
                return d !== l.e && b(s, "x", l.e = d), c !== l.t && b(s, "y", l.t = c), o !== l.a && b(s, "width", l.a = o), x !== l.o && b(s, "height", l.o = x), l;
              }, {
                e: void 0,
                t: void 0,
                a: void 0,
                o: void 0
              }), s;
            })();
          }
        }), null), a(t, k(H, {
          get each() {
            return $().columns;
          },
          children: ([i, r]) => k(H, {
            get each() {
              return $().rows;
            },
            children: ([s, l]) => {
              const d = () => ne(i, s, r, l);
              return (() => {
                var c = De();
                return v((o) => {
                  var x = d().x, f = d().y, P = d().w, y = d().h;
                  return x !== o.e && b(c, "x", o.e = x), f !== o.t && b(c, "y", o.t = f), P !== o.a && b(c, "width", o.a = P), y !== o.o && b(c, "height", o.o = y), o;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0
                }), c;
              })();
            }
          })
        }), null), t;
      })(), (() => {
        var t = Ae(), i = t.firstChild, r = i.nextSibling, s = r.firstChild, l = s.nextSibling;
        l.nextSibling;
        var d = r.nextSibling, c = d.nextSibling, o = c.firstChild, x = c.nextSibling, f = x.firstChild, P = x.nextSibling, y = P.nextSibling, G = y.firstChild, A = y.nextSibling, O = A.firstChild, j = A.nextSibling, ie = j.firstChild, re = ie.nextSibling, ae = re.firstChild, I = j.nextSibling, W = I.firstChild, ue = W.nextSibling, le = I.nextSibling, X = le.firstChild, q = X.nextSibling;
        return a(i, () => n("gridPanel.dlgTitle")), a(r, () => n("gridPanel.dlgFor"), s), a(l, () => E()?.label), a(r, () => n("gridPanel.dlgUnits", {
          unit: F()
        }), null), a(d, () => n("gridPanel.dlgColumns")), a(c, () => n("gridPanel.dlgCount"), o), o.$$input = (e) => te("columns", e.currentTarget.value), a(x, () => n("gridPanel.dlgGutter"), f), f.$$input = (e) => U("gutterX", e.currentTarget.value), a(P, () => n("gridPanel.dlgRows")), a(y, () => n("gridPanel.dlgCount"), G), G.$$input = (e) => te("rows", e.currentTarget.value), a(A, () => n("gridPanel.dlgGutter"), O), O.$$input = (e) => U("gutterY", e.currentTarget.value), a(ie, () => n("gridPanel.dlgMargins")), ae.addEventListener("change", (e) => {
          const w = e.currentTarget.checked;
          Se(() => {
            if (S(w), w) {
              const h = g().marginTop;
              z({
                marginRight: h,
                marginBottom: h,
                marginLeft: h
              });
            }
          });
        }), a(re, () => n("gridPanel.dlgSameSides"), null), a(t, k(H, {
          get each() {
            return m() ? [["marginTop", n("gridPanel.dlgAllSides")]] : [["marginTop", n("gridPanel.dlgTop")], ["marginRight", n("gridPanel.dlgRight")], ["marginBottom", n("gridPanel.dlgBottom")], ["marginLeft", n("gridPanel.dlgLeft")]];
          },
          children: ([e, w]) => (() => {
            var h = Ee(), T = h.firstChild;
            return a(h, w, T), T.$$input = (p) => U(e, p.currentTarget.value), v((p) => {
              var K = _, Q = L;
              return p.e = u(h, K, p.e), p.t = u(T, Q, p.t), p;
            }, {
              e: void 0,
              t: void 0
            }), v(() => T.value = B(g()[e])), h;
          })()
        }), I), W.addEventListener("change", (e) => ge(e.currentTarget.checked)), a(ue, () => n("gridPanel.dlgReplace")), a(t, k(V, {
          get when() {
            return !$().columns.length || !$().rows.length;
          },
          get children() {
            var e = Ge();
            return a(e, () => n("gridPanel.dlgNoRoom")), e;
          }
        }), le), X.$$click = N, a(X, () => n("gridPanel.dlgCancel")), q.$$click = ce, a(q, () => n("gridPanel.dlgAdd")), v((e) => {
          var w = n("gridPanel.dlgAria"), h = Y, T = _, p = L, K = _, Q = L, ve = Y, xe = _, he = L, pe = _, be = L, me = {
            ...Y
          }, se = !$().columns.length && !$().rows.length;
          return w !== e.e && b(t, "aria-label", e.e = w), e.t = u(d, h, e.t), e.a = u(c, T, e.a), e.o = u(o, p, e.o), e.i = u(x, K, e.i), e.n = u(f, Q, e.n), e.s = u(P, ve, e.s), e.h = u(y, xe, e.h), e.r = u(G, he, e.r), e.d = u(A, pe, e.d), e.l = u(O, be, e.l), e.u = u(j, me, e.u), se !== e.c && (q.disabled = e.c = se), e;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0,
          n: void 0,
          s: void 0,
          h: void 0,
          r: void 0,
          d: void 0,
          l: void 0,
          u: void 0,
          c: void 0
        }), v(() => o.value = g().columns), v(() => f.value = B(g().gutterX)), v(() => G.value = g().rows), v(() => O.value = B(g().gutterY)), v(() => ae.checked = m()), v(() => W.checked = ee()), t;
      })()];
    }
  });
};
_e(["input", "click"]);
export {
  We as LayoutGuidesDialog,
  Ie as layoutGuidesDialogOpen,
  je as openLayoutGuidesDialog
};
