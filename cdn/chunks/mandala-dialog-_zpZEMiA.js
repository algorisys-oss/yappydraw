import { ad as y, aI as R, ag as Q, aJ as Je, al as f, am as o, ao as z, ar as E, aq as l, s as ce, as as a, at as U, aK as Ye, aL as Ge, aM as ge, aB as m, d as Qe, aj as Ue, aD as Ve } from "./index-CR5psdGO.js";
import { b as Xe, c as Ze, a as et, w as tt } from "./overlay-transform-DRzyy89S.js";
import { o as nt } from "./use-escape-CtEEgs4n.js";
var it = /* @__PURE__ */ m("<svg class=mandala-preview-svg width=100% height=100% style=position:fixed;inset:0;pointer-events:none;z-index:19990;overflow:visible>"), at = /* @__PURE__ */ m('<div style=display:flex;flex-direction:column;gap:8px><button style="border:1px dashed var(--border-color,#d1d5db)">+ Add band'), rt = /* @__PURE__ */ m('<div style=position:fixed;top:0;right:0;bottom:0;display:flex;align-items:center;z-index:20000;padding:20px;pointer-events:none><div style="width:340px;max-height:90vh;overflow-y:auto;pointer-events:auto;background:var(--bg-panel, #fff);color:var(--text-primary, #1f2937);border-radius:12px;padding:16px;box-shadow:0 12px 40px rgba(0,0,0,0.28);display:flex;flex-direction:column;gap:11px"><div style=font-weight:600;font-size:15px>Mandala</div><div style=font-size:11px;opacity:0.7;margin-top:-7px>Outline preview on the canvas. Apply draws it in your current style; Cancel leaves nothing behind.</div><div style=display:flex;flex-wrap:wrap;gap:5px></div><label>Size<input type=range min=60 max=600 step=10><span style=min-width:34px;text-align:right></span></label><label>Line weight<input type=range min=1 max=8 step=0.5><span style=min-width:34px;text-align:right></span></label><label title="Point Kaleidoscope symmetry at this mandala, so anything you draw next lands on its spokes">Arm symmetry after<input type=checkbox></label><div style=font-size:11px;opacity:0.7> shapes</div><button></button><div style=display:flex;justify-content:flex-end;gap:8px;margin-top:2px><button style="padding:6px 14px">Cancel</button><button style="padding:6px 14px;border-radius:6px;border:none;background:var(--accent,#3b82f6);color:#fff;cursor:pointer">Apply'), lt = /* @__PURE__ */ m('<svg><polygon fill=none stroke="var(--accent, #3b82f6)"stroke-linejoin=round opacity=0.9></svg>', !1, !0, !1), st = /* @__PURE__ */ m('<button style="padding:5px 9px">'), ot = /* @__PURE__ */ m('<div style="border:1px solid var(--border-color,#e5e7eb);border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px"><div style=display:flex;gap:6px;align-items:center><select style=flex:1;font-size:11px;padding:3px></select><button title="Remove this band"style="padding:2px 7px">✕</button></div><div style=display:flex;gap:6px><label title="Copies around the centre"style=flex:1>n<input type=number min=1 max=120></label><label title="Rotate this band against its neighbours (degrees)"style=flex:1>∠<input type=number step=1></label></div><div style=display:flex;gap:6px><label title="Inner edge of the band"style=flex:1>in<input type=number min=0></label><label title="Outer edge of the band"style=flex:1>out<input type=number min=1></label></div><label title="How fat the motif is within its wedge">width<input type=range min=0.1 max=1 step=0.05><span style=min-width:26px;text-align:right>'), dt = /* @__PURE__ */ m("<option>");
const [F, V] = y(!1), gt = () => V(!0), vt = F, ue = () => {
  const p = Ze(), u = et();
  return tt(p.x + u.w / 2, p.y + u.h / 2);
}, xe = (p) => p.map((u) => ({
  ...u
})), pt = (p, u) => {
  const b = ge({
    rings: p
  });
  if (!(b > 0) || !(u > 0)) return p;
  const h = u / b;
  return p.map((g) => ({
    ...g,
    rInner: g.rInner * h,
    rOuter: g.rOuter * h
  }));
}, bt = () => {
  const [p, u] = y(R[0].id), [b, h] = y(xe(R[0].rings)), [g, ve] = y(220), [k, be] = y(2), [X, he] = y(!0), [Z, fe] = y(!1), ye = Q(() => pt(b(), g())), ee = Q(() => {
    if (!F()) return [];
    const n = ue();
    return Je({
      cx: n.x,
      cy: n.y,
      rings: ye()
    }).map((r) => r.anchors.map((s) => {
      const x = Xe(s.x, s.y);
      return `${x.x.toFixed(1)},${x.y.toFixed(1)}`;
    }).join(" "));
  }), te = Q(() => ee().length), ne = () => V(!1);
  nt(F, ne);
  const me = () => {
    const n = ue();
    Ue.createMandala(n.x, n.y, {
      rings: b(),
      radius: g(),
      armSymmetry: X()
    }, {
      strokeWidth: k(),
      strokeColor: ce.defaultElementStyles.strokeColor || "#111111",
      backgroundColor: "transparent"
    }), V(!1);
  }, $e = (n) => {
    const r = R.find((s) => s.id === n);
    r && Qe(() => {
      u(n), h(xe(r.rings));
    });
  }, $ = (n, r) => h((s) => s.map((x, M) => M === n ? {
    ...x,
    ...r
  } : x)), _e = () => h((n) => {
    const r = ge({
      rings: n
    });
    return [...n, {
      motif: "petal",
      count: 12,
      rInner: r + 2,
      rOuter: r + 60,
      phase: 0,
      width: 0.8
    }];
  }), we = (n) => h((r) => r.filter((s, x) => x !== n)), v = {
    display: "flex",
    "align-items": "center",
    "justify-content": "space-between",
    gap: "8px",
    "font-size": "12px"
  }, C = {
    width: "58px",
    padding: "3px 5px",
    "border-radius": "5px",
    border: "1px solid var(--border-color, #d1d5db)",
    background: "var(--bg-secondary, #fff)",
    color: "inherit",
    "font-size": "12px"
  }, S = {
    padding: "5px",
    "border-radius": "6px",
    cursor: "pointer",
    "font-size": "11px",
    border: "1px solid var(--border-color,#d1d5db)",
    background: "transparent",
    color: "inherit"
  };
  return f(U, {
    get when() {
      return F();
    },
    get children() {
      return [(() => {
        var n = it();
        return o(n, f(z, {
          get each() {
            return ee();
          },
          children: (r) => (() => {
            var s = lt();
            return E(s, "points", r), l(() => E(s, "stroke-width", Math.max(1, k() * (ce.viewState.scale || 1)))), s;
          })()
        })), n;
      })(), (() => {
        var n = rt(), r = n.firstChild, s = r.firstChild, x = s.nextSibling, M = x.nextSibling, D = M.nextSibling, Se = D.firstChild, L = Se.nextSibling, ke = L.nextSibling, P = D.nextSibling, Ce = P.firstChild, j = Ce.nextSibling, Me = j.nextSibling, W = P.nextSibling, Ie = W.firstChild, ie = Ie.nextSibling, I = W.nextSibling, Ae = I.firstChild, A = I.nextSibling, ae = A.nextSibling, K = ae.firstChild, Oe = K.nextSibling;
        return o(M, f(z, {
          each: R,
          children: (t) => (() => {
            var c = st();
            return c.$$click = () => $e(t.id), o(c, () => t.name), l((i) => {
              var d = t.hint, _ = {
                ...S,
                background: p() === t.id ? "var(--accent,#3b82f6)" : "transparent",
                color: p() === t.id ? "#fff" : "inherit"
              };
              return d !== i.e && E(c, "title", i.e = d), i.t = a(c, _, i.t), i;
            }, {
              e: void 0,
              t: void 0
            }), c;
          })()
        })), L.$$input = (t) => ve(parseInt(t.currentTarget.value, 10)), o(ke, g), j.$$input = (t) => be(parseFloat(t.currentTarget.value)), o(Me, k), ie.addEventListener("change", (t) => he(t.currentTarget.checked)), o(I, te, Ae), o(I, f(U, {
          get when() {
            return te() > 250;
          },
          children: " — heavy; consider fewer copies per band"
        }), null), A.$$click = () => fe((t) => !t), o(A, (() => {
          var t = Ye(() => !!Z());
          return () => t() ? "Hide bands" : `Edit bands (${b().length})`;
        })()), o(r, f(U, {
          get when() {
            return Z();
          },
          get children() {
            var t = at(), c = t.firstChild;
            return o(t, f(z, {
              get each() {
                return b();
              },
              children: (i, d) => (() => {
                var _ = ot(), O = _.firstChild, T = O.firstChild, re = T.nextSibling, le = O.nextSibling, H = le.firstChild, Te = H.firstChild, N = Te.nextSibling, se = H.nextSibling, Re = se.firstChild, q = Re.nextSibling, oe = le.nextSibling, B = oe.firstChild, ze = B.firstChild, J = ze.nextSibling, de = B.nextSibling, Ee = de.firstChild, Y = Ee.nextSibling, pe = oe.nextSibling, Fe = pe.firstChild, G = Fe.nextSibling, De = G.nextSibling;
                return T.addEventListener("change", (e) => $(d(), {
                  motif: e.currentTarget.value
                })), o(T, f(z, {
                  each: Ge,
                  children: (e) => (() => {
                    var w = dt();
                    return o(w, () => e.label), l(() => E(w, "title", e.hint)), l(() => w.value = e.id), w;
                  })()
                })), re.$$click = () => we(d()), N.$$input = (e) => $(d(), {
                  count: Math.max(1, parseInt(e.currentTarget.value, 10) || 1)
                }), q.$$input = (e) => $(d(), {
                  phase: parseFloat(e.currentTarget.value) || 0
                }), J.$$input = (e) => $(d(), {
                  rInner: Math.max(0, parseFloat(e.currentTarget.value) || 0)
                }), Y.$$input = (e) => $(d(), {
                  rOuter: Math.max(1, parseFloat(e.currentTarget.value) || 1)
                }), G.$$input = (e) => $(d(), {
                  width: parseFloat(e.currentTarget.value)
                }), o(De, () => i.width.toFixed(2)), l((e) => {
                  var w = {
                    ...S
                  }, Le = {
                    ...v
                  }, Pe = C, je = {
                    ...v
                  }, We = C, Ke = {
                    ...v
                  }, He = C, Ne = {
                    ...v
                  }, qe = C, Be = v;
                  return e.e = a(re, w, e.e), e.t = a(H, Le, e.t), e.a = a(N, Pe, e.a), e.o = a(se, je, e.o), e.i = a(q, We, e.i), e.n = a(B, Ke, e.n), e.s = a(J, He, e.s), e.h = a(de, Ne, e.h), e.r = a(Y, qe, e.r), e.d = a(pe, Be, e.d), e;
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
                  d: void 0
                }), l(() => T.value = i.motif), l(() => N.value = i.count), l(() => q.value = Math.round(i.phase)), l(() => J.value = Math.round(i.rInner)), l(() => Y.value = Math.round(i.rOuter)), l(() => G.value = i.width), _;
              })()
            }), c), c.$$click = _e, l((i) => a(c, {
              ...S
            }, i)), t;
          }
        }), ae), K.$$click = ne, Oe.$$click = me, l((t) => {
          var c = v, i = v, d = v, _ = S, O = {
            ...S
          };
          return t.e = a(D, c, t.e), t.t = a(P, i, t.t), t.a = a(W, d, t.a), t.o = a(A, _, t.o), t.i = a(K, O, t.i), t;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0
        }), l(() => L.value = g()), l(() => j.value = k()), l(() => ie.checked = X()), n;
      })()];
    }
  });
};
Ve(["input", "click"]);
export {
  bt as MandalaDialog,
  bt as default,
  vt as mandalaDialogOpen,
  gt as openMandalaDialog
};
