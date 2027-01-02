import { al as M, aV as fe, ao as ye, aW as we, at as k, au as a, aB as Z, ay as v, az as b, aw as q, av as n, d as $e, aA as u, aX as Se, aJ as C, s as F, aY as Pe, aZ as Te, a_ as ke, b as Ce, aL as _e } from "./index-BwPsgkH3.js";
import { b as oe, c as Le, a as Me, w as de } from "./overlay-transform-BRLpRc7L.js";
import { o as ze } from "./use-escape-DhZDVK2i.js";
var Re = /* @__PURE__ */ C("<svg width=100% height=100% data-testid=layout-guides-preview style=position:fixed;inset:0;pointer-events:none;z-index:19990;overflow:visible>"), Ae = /* @__PURE__ */ C("<div role=status style=font-size:11px;color:#dc2626>"), Ge = /* @__PURE__ */ C('<div role=dialog data-testid=layout-guides-dialog style="position:fixed;top:72px;right:16px;width:260px;z-index:20000;background:var(--bg-panel, #fff);color:var(--text-primary, #1f2937);border-radius:12px;padding:14px;box-shadow:0 12px 40px rgba(0,0,0,0.25);display:flex;flex-direction:column;gap:8px"><div style=font-weight:600;font-size:14px></div><div style=font-size:11px;opacity:0.75> <b></b> · </div><div></div><label><input type=number min=1 max=200></label><label><input type=number min=0 step=any></label><div></div><label><input type=number min=1 max=200></label><label><input type=number min=0 step=any></label><div style=display:flex;justify-content:space-between;align-items:center><span></span><label style=font-weight:400;text-transform:none;display:flex;gap:4px;align-items:center><input type=checkbox></label></div><label style=display:flex;align-items:center;gap:6px;font-size:12px;margin-top:4px><input type=checkbox style=width:14px;height:14px;margin:0;flex:none><span></span></label><div style=display:flex;justify-content:flex-end;gap:8px;margin-top:4px><button style="padding:6px 14px;border-radius:6px;border:1px solid var(--border-color,#d1d5db);background:transparent;color:inherit;cursor:pointer"></button><button style="padding:6px 14px;border-radius:6px;border:none;background:var(--accent,#3b82f6);color:#fff;cursor:pointer">'), Ee = /* @__PURE__ */ C('<svg><rect fill=none stroke=#16b9c9 stroke-dasharray="4 3"></svg>', !1, !0, !1), Fe = /* @__PURE__ */ C("<svg><rect fill=rgba(236,72,153,0.16) stroke=#16b9c9 stroke-width=1></svg>", !1, !0, !1), Oe = /* @__PURE__ */ C("<label><input type=number min=0 step=any>");
const [H, Q] = M(!1), [O, Be] = M(null), De = () => {
  const g = Le(), z = Me(), m = de(g.x, g.y), $ = de(g.x + z.w, g.y + z.h);
  return {
    kind: "page",
    label: n("gridPanel.dlgVisible"),
    rect: {
      x: Math.min(m.x, $.x),
      y: Math.min(m.y, $.y),
      width: Math.abs($.x - m.x),
      height: Math.abs($.y - m.y)
    }
  };
}, Xe = () => {
  Be(Se() ?? De()), Q(!0);
}, je = H, Ie = () => {
  ze(H, () => Q(!1));
  const [g, z] = M({
    ...fe
  }), [m, $] = M(!0), [ee, ge] = M(!1), B = () => F.gridSettings.unit ?? "px", D = (t) => Te(t, B()), R = (t) => z((i) => ({
    ...i,
    ...t
  })), U = (t, i) => {
    const r = parseFloat(i);
    if (!Number.isFinite(r) || r < 0) return;
    const s = Pe(r, B());
    m() && t.startsWith("margin") ? R({
      marginTop: s,
      marginRight: s,
      marginBottom: s,
      marginLeft: s
    }) : R({
      [t]: s
    });
  }, te = (t, i) => {
    const r = parseInt(i, 10);
    Number.isFinite(r) && r >= 1 && R({
      [t]: Math.min(200, r)
    });
  }, S = ye(() => {
    const t = O();
    return t ? we(t.rect, g()) : {
      columns: [],
      rows: []
    };
  }), ne = (t, i, r, s) => {
    F.viewState.scale, F.viewState.panX, F.viewState.panY;
    const l = oe(t, i), d = oe(r, s);
    return {
      x: Math.min(l.x, d.x),
      y: Math.min(l.y, d.y),
      w: Math.abs(d.x - l.x),
      h: Math.abs(d.y - l.y)
    };
  }, Y = () => Q(!1), ce = () => {
    const t = O();
    if (!t) {
      Y();
      return;
    }
    const i = ke(g(), {
      rect: t.rect,
      replace: ee()
    });
    i.length && (Ce(n("gridPanel.dlgAdded", {
      count: i.length
    }), "success"), Y());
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
  }, W = {
    "font-size": "11px",
    "font-weight": 600,
    opacity: 0.7,
    "margin-top": "4px",
    "text-transform": "uppercase",
    "letter-spacing": "0.04em"
  };
  return k(Z, {
    get when() {
      return H();
    },
    get children() {
      return [(() => {
        var t = Re();
        return a(t, k(Z, {
          get when() {
            return O();
          },
          children: (i) => {
            const r = () => ne(i().rect.x, i().rect.y, i().rect.x + i().rect.width, i().rect.y + i().rect.height);
            return (() => {
              var s = Ee();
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
        }), null), a(t, k(q, {
          get each() {
            return S().columns;
          },
          children: ([i, r]) => k(q, {
            get each() {
              return S().rows;
            },
            children: ([s, l]) => {
              const d = () => ne(i, s, r, l);
              return (() => {
                var c = Fe();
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
        var t = Ge(), i = t.firstChild, r = i.nextSibling, s = r.firstChild, l = s.nextSibling;
        l.nextSibling;
        var d = r.nextSibling, c = d.nextSibling, o = c.firstChild, x = c.nextSibling, f = x.firstChild, P = x.nextSibling, y = P.nextSibling, A = y.firstChild, G = y.nextSibling, E = G.firstChild, X = G.nextSibling, ie = X.firstChild, re = ie.nextSibling, ae = re.firstChild, j = X.nextSibling, I = j.firstChild, ue = I.nextSibling, le = j.nextSibling, N = le.firstChild, V = N.nextSibling;
        return a(i, () => n("gridPanel.dlgTitle")), a(r, () => n("gridPanel.dlgFor"), s), a(l, () => O()?.label), a(r, () => n("gridPanel.dlgUnits", {
          unit: B()
        }), null), a(d, () => n("gridPanel.dlgColumns")), a(c, () => n("gridPanel.dlgCount"), o), o.$$input = (e) => te("columns", e.currentTarget.value), a(x, () => n("gridPanel.dlgGutter"), f), f.$$input = (e) => U("gutterX", e.currentTarget.value), a(P, () => n("gridPanel.dlgRows")), a(y, () => n("gridPanel.dlgCount"), A), A.$$input = (e) => te("rows", e.currentTarget.value), a(G, () => n("gridPanel.dlgGutter"), E), E.$$input = (e) => U("gutterY", e.currentTarget.value), a(ie, () => n("gridPanel.dlgMargins")), ae.addEventListener("change", (e) => {
          const w = e.currentTarget.checked;
          $e(() => {
            if ($(w), w) {
              const h = g().marginTop;
              R({
                marginRight: h,
                marginBottom: h,
                marginLeft: h
              });
            }
          });
        }), a(re, () => n("gridPanel.dlgSameSides"), null), a(t, k(q, {
          get each() {
            return m() ? [["marginTop", n("gridPanel.dlgAllSides")]] : [["marginTop", n("gridPanel.dlgTop")], ["marginRight", n("gridPanel.dlgRight")], ["marginBottom", n("gridPanel.dlgBottom")], ["marginLeft", n("gridPanel.dlgLeft")]];
          },
          children: ([e, w]) => (() => {
            var h = Oe(), T = h.firstChild;
            return a(h, w, T), T.$$input = (p) => U(e, p.currentTarget.value), v((p) => {
              var J = _, K = L;
              return p.e = u(h, J, p.e), p.t = u(T, K, p.t), p;
            }, {
              e: void 0,
              t: void 0
            }), v(() => T.value = D(g()[e])), h;
          })()
        }), j), I.addEventListener("change", (e) => ge(e.currentTarget.checked)), a(ue, () => n("gridPanel.dlgReplace")), a(t, k(Z, {
          get when() {
            return !S().columns.length || !S().rows.length;
          },
          get children() {
            var e = Ae();
            return a(e, () => n("gridPanel.dlgNoRoom")), e;
          }
        }), le), N.$$click = Y, a(N, () => n("gridPanel.dlgCancel")), V.$$click = ce, a(V, () => n("gridPanel.dlgAdd")), v((e) => {
          var w = n("gridPanel.dlgAria"), h = W, T = _, p = L, J = _, K = L, ve = W, xe = _, he = L, pe = _, be = L, me = {
            ...W
          }, se = !S().columns.length && !S().rows.length;
          return w !== e.e && b(t, "aria-label", e.e = w), e.t = u(d, h, e.t), e.a = u(c, T, e.a), e.o = u(o, p, e.o), e.i = u(x, J, e.i), e.n = u(f, K, e.n), e.s = u(P, ve, e.s), e.h = u(y, xe, e.h), e.r = u(A, he, e.r), e.d = u(G, pe, e.d), e.l = u(E, be, e.l), e.u = u(X, me, e.u), se !== e.c && (V.disabled = e.c = se), e;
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
        }), v(() => o.value = g().columns), v(() => f.value = D(g().gutterX)), v(() => A.value = g().rows), v(() => E.value = D(g().gutterY)), v(() => ae.checked = m()), v(() => I.checked = ee()), t;
      })()];
    }
  });
};
_e(["input", "click"]);
export {
  Ie as LayoutGuidesDialog,
  je as layoutGuidesDialogOpen,
  Xe as openLayoutGuidesDialog
};
