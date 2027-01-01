import { am as me, an as Ae, ao as oe, ap as ye, aq as Le, ar as W, as as _e, at as A, au as a, av as h, aw as K, ax as Pe, ay as w, az as s, aA as C, aB as de, aC as Oe, aD as se, al as te, d as ce, b as Fe, s as N, aE as ze, aF as ue, aG as We, aH as Me, aI as ae, aJ as L, aK as ke, p as we, aL as He } from "./index-Bx14QkhY.js";
import { c as Ie, a as Re, w as Ke } from "./overlay-transform-qjwvupcV.js";
import { o as je } from "./use-escape-D9xhz9ZU.js";
var qe = /* @__PURE__ */ L("<label><input type=range><span style=min-width:34px;text-align:right>"), Be = /* @__PURE__ */ L("<div><div style=display:flex;gap:4px>"), be = /* @__PURE__ */ L("<button>"), Ge = /* @__PURE__ */ L("<label><input type=checkbox>"), Ne = /* @__PURE__ */ L("<span style=margin-left:auto;display:flex;gap:4px;align-items:center;opacity:0.8><input type=checkbox>"), Ve = /* @__PURE__ */ L("<label style=justify-content:flex-start><input type=color style=width:28px;height:22px;padding:0;border:none;background:none><span>"), Qe = /* @__PURE__ */ L('<div style=position:fixed;top:0;right:0;bottom:0;display:flex;align-items:center;z-index:20000;padding:20px;pointer-events:none><div role=dialog aria-modal=true class=doodle-dialog style="width:340px;max-height:92vh;overflow-y:auto;pointer-events:auto;background:var(--bg-panel, #fff);color:var(--text-primary, #1f2937);border-radius:12px;padding:16px;box-shadow:0 12px 40px rgba(0,0,0,0.28);display:flex;flex-direction:column;gap:10px"><div style=font-weight:600;font-size:15px></div><div style=font-size:11px;opacity:0.7;margin-top:-6px></div><div style=display:flex;flex-wrap:wrap;gap:5px></div><div></div><div><div style=display:flex;gap:5px;align-items:center><input type=number min=1 data-doodle-seed style="width:84px;padding:3px 5px;border-radius:5px;border:1px solid var(--border-color,#d1d5db);background:var(--bg-secondary,#fff);color:inherit;font-size:12px"><button data-doodle-reroll></button></div></div><div><button style=text-transform:none;font-weight:400;letter-spacing:0></button></div><div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:6px"></div><div></div><div style=display:flex;flex-wrap:wrap;gap:5px></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"></div><label><input type=range min=0.5 max=6 step=0.25><span style=min-width:34px;text-align:right></span></label><label><input type=checkbox data-doodle-colouring></label><div style=display:flex;justify-content:flex-end;gap:8px;margin-top:4px><button style="padding:6px 14px"></button><button data-doodle-done style="padding:6px 14px;border-radius:6px;border:none;background:var(--accent,#3b82f6);color:#fff;cursor:pointer">'), Ue = /* @__PURE__ */ L("<svg><rect></svg>", !1, !0, !1), Ye = /* @__PURE__ */ L('<button class=doodle-variation style="padding:0;border:1px solid var(--border-color,#e5e7eb);border-radius:6px;background:transparent;cursor:pointer;overflow:hidden"><svg width=100% height=100% preserveAspectRatio="xMidYMid meet">'), Je = /* @__PURE__ */ L("<svg><path vector-effect=non-scaling-stroke fill-rule=evenodd></svg>", !1, !0, !1), Xe = /* @__PURE__ */ L("<button style=padding:3px;display:flex;gap:0>"), Ze = /* @__PURE__ */ L("<span style=width:11px;height:16px>");
const et = [{
  name: "Ink & coral",
  palette: me
}, {
  name: "Harbour",
  palette: {
    paper: "#eef6f8",
    ink: "#0b3954",
    fill1: "#087e8b",
    fill2: "#bfd7ea"
  }
}, {
  name: "Moss",
  palette: {
    paper: "#f3f1e7",
    ink: "#2d3a2e",
    fill1: "#6b8f4e",
    fill2: "#d9b44a"
  }
}, {
  name: "Clay",
  palette: {
    paper: "#f6ede3",
    ink: "#5b3a29",
    fill1: "#c8553d",
    fill2: "#f0b67f"
  }
}, {
  name: "Midnight",
  palette: {
    paper: "#1b1b2f",
    ink: "#e8e8f0",
    fill1: "#e43f6f",
    fill2: "#f6c90e"
  }
}, {
  name: "Pencil",
  palette: {
    paper: "transparent",
    ink: "#111111",
    fill1: "#9ca3af",
    fill2: "#e5e7eb"
  }
}], $e = (i = "truchet") => ({
  kind: i,
  seed: ae(),
  params: ke(i),
  palette: {
    ...me
  },
  lineWeight: 1.5,
  colouring: !1
}), [j, Z] = te(!1), [ie, ee] = te(null), [y, fe] = te($e()), [tt, at] = te(0);
let E = {
  created: !1,
  touched: !1,
  baseline: 0,
  original: null
}, ve = null;
const ut = j;
function it() {
  const i = Ie(), c = Re(), S = Ke(i.x + c.w / 2, i.y + c.h / 2), P = N.viewState.scale || 1;
  let p = c.h * 0.75 / P, m = p / Math.SQRT2;
  const z = c.w * 0.6 / P;
  return m > z && (m = z, p = m * Math.SQRT2), {
    x: S.x - m / 2,
    y: S.y - p / 2,
    width: m,
    height: p
  };
}
function ft(i) {
  if (j() && X(!0), i) {
    const p = W.getDoodle(i);
    if (!p) return;
    const m = {
      kind: p.spec.kind,
      seed: p.spec.seed,
      params: p.spec.params,
      palette: p.palette,
      lineWeight: p.lineWeight,
      colouring: p.colouring
    };
    E = {
      created: !1,
      touched: !1,
      baseline: 0,
      original: m
    }, ce(() => {
      fe(m), ee(p.id), Z(!0);
    });
    return;
  }
  const c = ve ? {
    ...ve,
    seed: ae()
  } : $e(), S = it(), P = W.createDoodle(c.kind, S.x, S.y, S.width, S.height, c);
  if (!P) {
    Fe(h("doodle.tooSmall"), "info");
    return;
  }
  E = {
    created: !0,
    touched: !1,
    baseline: N.undoStackLength,
    original: null
  }, ce(() => {
    fe(c), ee(P), Z(!0);
  });
}
let _ = 0;
function nt() {
  _ || (_ = requestAnimationFrame(() => {
    _ = 0;
    const i = ie();
    if (!(!i || !j())) {
      if (!W.getDoodle(i)) {
        Z(!1);
        return;
      }
      !E.created && !E.touched && (we(), E.touched = !0, E.baseline = N.undoStackLength), Se(i);
    }
  }));
}
function Se(i) {
  const c = ue(() => W.updateDoodle(i, y()));
  c && ee(c);
}
function F(i) {
  fe((c) => ({
    ...c,
    ...i
  })), nt();
}
function lt() {
  if (!_) return;
  cancelAnimationFrame(_), _ = 0;
  const i = ie();
  i && W.getDoodle(i) && (!E.created && !E.touched && (we(), E.touched = !0, E.baseline = N.undoStackLength), Se(i));
}
function X(i) {
  const c = ie();
  if (i)
    lt(), ve = y();
  else if (_ && (cancelAnimationFrame(_), _ = 0), c && (E.created || E.touched))
    if (N.undoStackLength === E.baseline)
      ze();
    else if (E.created) {
      const S = W.getDoodle(c);
      S && ue(() => We(S.elementIds));
    } else E.original && ue(() => W.updateDoodle(c, E.original));
  ce(() => {
    Z(!1), ee(null);
  });
}
function rt(i, c = 6) {
  const S = ye(i.kind);
  return S ? Array.from({
    length: c
  }, () => {
    const P = {
      ...i.params
    };
    for (const p of S.params) {
      if (p.type !== "range") continue;
      const m = p.max - p.min;
      P[p.key] = i.params[p.key] + (Math.random() - 0.5) * m * 0.35;
    }
    return {
      ...i,
      seed: ae(),
      params: Me(S, P)
    };
  }) : [];
}
const ot = (i, c) => {
  switch (i) {
    case "paper":
      return {
        fill: c.paper,
        stroke: "none",
        w: 0
      };
    case "fill1":
      return {
        fill: c.fill1,
        stroke: "none",
        w: 0
      };
    case "fill2":
      return {
        fill: c.fill2,
        stroke: "none",
        w: 0
      };
    case "ink":
      return {
        fill: "none",
        stroke: c.ink,
        w: 0.6
      };
    case "inkBold":
      return {
        fill: "none",
        stroke: c.ink,
        w: 1.2
      };
  }
}, vt = () => {
  je(j, () => X(!1)), Ae(() => {
    _ && cancelAnimationFrame(_);
  });
  const i = oe(() => ye(y().kind)), c = oe(() => y().kind), S = oe(() => {
    tt();
    const x = ie();
    return c(), !j() || !x ? [] : Le(() => {
      const T = W.getDoodle(x);
      if (!T) return [];
      const o = y(), {
        x: d,
        y: l,
        width: n,
        height: t
      } = T.spec;
      return rt(o).map((u) => {
        let b = _e({
          kind: u.kind,
          seed: u.seed,
          params: u.params,
          x: d,
          y: l,
          width: n,
          height: t
        });
        return u.colouring && (b = b.filter((D) => D.role !== "fill1" && D.role !== "fill2")), {
          settings: u,
          layers: b,
          box: {
            x: d,
            y: l,
            width: n,
            height: t
          }
        };
      });
    });
  }, void 0, {
    equals: !1
  }), P = (x) => {
    x !== y().kind && F({
      kind: x,
      params: ke(x)
    });
  }, p = (x, T) => F({
    params: {
      ...y().params,
      [x]: T
    }
  }), m = {
    display: "flex",
    "align-items": "center",
    "justify-content": "space-between",
    gap: "8px",
    "font-size": "12px"
  }, z = {
    padding: "5px 9px",
    "border-radius": "6px",
    cursor: "pointer",
    "font-size": "11px",
    border: "1px solid var(--border-color,#d1d5db)",
    background: "transparent",
    color: "inherit"
  }, ge = {
    background: "var(--accent,#3b82f6)",
    color: "#fff",
    border: "1px solid var(--accent,#3b82f6)"
  }, ne = {
    "font-size": "11px",
    "font-weight": 600,
    "text-transform": "uppercase",
    "letter-spacing": "0.04em",
    opacity: 0.6,
    "margin-top": "4px"
  }, De = (x) => {
    const T = () => y().params[x.def.key], o = x.def;
    return o.type === "range" ? (() => {
      var d = qe(), l = d.firstChild, n = l.nextSibling;
      return a(d, () => o.label, l), l.$$input = (t) => p(o.key, parseFloat(t.currentTarget.value)), a(n, () => T()), w((t) => {
        var u = m, b = o.hint, D = o.min, O = o.max, M = o.step, q = o.key;
        return t.e = C(d, u, t.e), b !== t.t && s(d, "title", t.t = b), D !== t.a && s(l, "min", t.a = D), O !== t.o && s(l, "max", t.o = O), M !== t.i && s(l, "step", t.i = M), q !== t.n && s(l, "data-doodle-param", t.n = q), t;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0,
        n: void 0
      }), w(() => l.value = T()), d;
    })() : o.type === "choice" ? (() => {
      var d = Be(), l = d.firstChild;
      return a(d, () => o.label, l), a(l, A(K, {
        get each() {
          return o.options;
        },
        children: (n) => (() => {
          var t = be();
          return t.$$click = () => p(o.key, n.value), a(t, () => n.label), w((u) => {
            var b = {
              ...z,
              ...T() === n.value ? ge : {}
            }, D = o.key;
            return u.e = C(t, b, u.e), D !== u.t && s(t, "data-doodle-param", u.t = D), u;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })()
      })), w((n) => {
        var t = m, u = o.hint;
        return n.e = C(d, t, n.e), u !== n.t && s(d, "title", n.t = u), n;
      }, {
        e: void 0,
        t: void 0
      }), d;
    })() : (() => {
      var d = Ge(), l = d.firstChild;
      return a(d, () => o.label, l), l.addEventListener("change", (n) => p(o.key, n.currentTarget.checked)), w((n) => {
        var t = m, u = o.hint, b = o.key;
        return n.e = C(d, t, n.e), u !== n.t && s(d, "title", n.t = u), b !== n.a && s(l, "data-doodle-param", n.a = b), n;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), w(() => l.checked = T()), d;
    })();
  }, V = (x) => {
    const T = () => y().palette[x.role], o = () => T() === "transparent";
    return (() => {
      var d = Ve(), l = d.firstChild, n = l.nextSibling;
      return l.$$input = (t) => F({
        palette: {
          ...y().palette,
          [x.role]: t.currentTarget.value
        }
      }), a(n, () => x.name), a(d, A(de, {
        get when() {
          return x.role === "paper";
        },
        get children() {
          var t = Ne(), u = t.firstChild;
          return u.addEventListener("change", (b) => F({
            palette: {
              ...y().palette,
              paper: b.currentTarget.checked ? "#fbf8f1" : "transparent"
            }
          })), a(t, () => h("doodle.showPaper"), null), w(() => u.checked = !o()), t;
        }
      }), null), w((t) => {
        var u = {
          ...m
        }, b = o(), D = x.role, O = o() ? 0.35 : 1;
        return t.e = C(d, u, t.e), b !== t.t && (l.disabled = t.t = b), D !== t.a && s(l, "data-doodle-colour", t.a = D), O !== t.o && se(l, "opacity", t.o = O), t;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0
      }), w(() => l.value = o() ? "#ffffff" : T()), d;
    })();
  };
  return A(de, {
    get when() {
      return j();
    },
    get children() {
      var x = Qe(), T = x.firstChild, o = T.firstChild, d = o.nextSibling, l = d.nextSibling, n = l.nextSibling, t = n.nextSibling, u = t.firstChild, b = u.firstChild, D = b.nextSibling, O = t.nextSibling, M = O.firstChild, q = O.nextSibling, le = q.nextSibling, pe = le.nextSibling, B = pe.nextSibling, Q = B.nextSibling, U = Q.firstChild, Ce = U.nextSibling, G = Q.nextSibling, re = G.firstChild, Ee = G.nextSibling, Y = Ee.firstChild, he = Y.nextSibling;
      return a(o, () => h("doodle.title")), a(d, () => h("doodle.hint")), a(l, A(K, {
        each: Pe,
        children: (e) => (() => {
          var v = be();
          return v.$$click = () => P(e.id), a(v, () => e.name), w((g) => {
            var r = e.hint, f = e.id, k = {
              ...z,
              ...y().kind === e.id ? ge : {}
            };
            return r !== g.e && s(v, "title", g.e = r), f !== g.t && s(v, "data-doodle-kind", g.t = f), g.a = C(v, k, g.a), g;
          }, {
            e: void 0,
            t: void 0,
            a: void 0
          }), v;
        })()
      })), a(n, () => h("doodle.pattern")), a(T, A(K, {
        get each() {
          return i()?.params ?? [];
        },
        children: (e) => A(De, {
          def: e
        })
      }), t), a(t, () => h("doodle.seed"), u), b.addEventListener("change", (e) => {
        const v = parseInt(e.currentTarget.value, 10);
        v > 0 && F({
          seed: v
        });
      }), D.$$click = () => F({
        seed: ae()
      }), a(D, () => h("doodle.reroll")), a(O, () => h("doodle.variations"), M), M.$$click = () => at((e) => e + 1), a(M, () => h("doodle.more")), a(q, A(K, {
        get each() {
          return S();
        },
        children: (e) => (() => {
          var v = Ye(), g = v.firstChild;
          return v.$$click = () => F({
            seed: e.settings.seed,
            params: e.settings.params
          }), a(g, A(de, {
            get when() {
              return y().palette.paper !== "transparent";
            },
            get children() {
              var r = Ue();
              return w((f) => {
                var k = e.box.x, $ = e.box.y, H = e.box.width, I = e.box.height, R = y().palette.paper;
                return k !== f.e && s(r, "x", f.e = k), $ !== f.t && s(r, "y", f.t = $), H !== f.a && s(r, "width", f.a = H), I !== f.o && s(r, "height", f.o = I), R !== f.i && s(r, "fill", f.i = R), f;
              }, {
                e: void 0,
                t: void 0,
                a: void 0,
                o: void 0,
                i: void 0
              }), r;
            }
          }), null), a(g, A(K, {
            get each() {
              return e.layers;
            },
            children: (r) => {
              const f = ot(r.role, y().palette);
              return (() => {
                var k = Je();
                return w(($) => {
                  var H = Oe(r.subpaths), I = f.fill, R = f.stroke, J = f.w;
                  return H !== $.e && s(k, "d", $.e = H), I !== $.t && s(k, "fill", $.t = I), R !== $.a && s(k, "stroke", $.a = R), J !== $.o && s(k, "stroke-width", $.o = J), $;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0
                }), k;
              })();
            }
          }), null), w((r) => {
            var f = h("doodle.useVariation"), k = `${e.box.width} / ${e.box.height}`, $ = `${e.box.x} ${e.box.y} ${e.box.width} ${e.box.height}`;
            return f !== r.e && s(v, "title", r.e = f), k !== r.t && se(v, "aspect-ratio", r.t = k), $ !== r.a && s(g, "viewBox", r.a = $), r;
          }, {
            e: void 0,
            t: void 0,
            a: void 0
          }), v;
        })()
      })), a(le, () => h("doodle.colour")), a(pe, A(K, {
        each: et,
        children: (e) => (() => {
          var v = Xe();
          return v.$$click = () => F({
            palette: {
              ...e.palette
            }
          }), a(v, A(K, {
            get each() {
              return [e.palette.paper, e.palette.ink, e.palette.fill1, e.palette.fill2];
            },
            children: (g) => (() => {
              var r = Ze();
              return se(r, "background", g === "transparent" ? "repeating-linear-gradient(45deg,#ddd 0 3px,#fff 3px 6px)" : g), r;
            })()
          })), w((g) => {
            var r = e.name, f = e.name, k = {
              ...z
            };
            return r !== g.e && s(v, "title", g.e = r), f !== g.t && s(v, "data-doodle-palette", g.t = f), g.a = C(v, k, g.a), g;
          }, {
            e: void 0,
            t: void 0,
            a: void 0
          }), v;
        })()
      })), a(B, A(V, {
        role: "paper",
        get name() {
          return h("doodle.paper");
        }
      }), null), a(B, A(V, {
        role: "ink",
        get name() {
          return h("doodle.ink");
        }
      }), null), a(B, A(V, {
        role: "fill1",
        get name() {
          return h("doodle.fill1");
        }
      }), null), a(B, A(V, {
        role: "fill2",
        get name() {
          return h("doodle.fill2");
        }
      }), null), a(Q, () => h("doodle.lineWeight"), U), U.$$input = (e) => F({
        lineWeight: parseFloat(e.currentTarget.value)
      }), a(Ce, () => y().lineWeight), a(G, () => h("doodle.lineArt"), re), re.addEventListener("change", (e) => F({
        colouring: e.currentTarget.checked
      })), Y.$$click = () => X(!1), a(Y, () => h("doodle.cancel")), he.$$click = () => X(!0), a(he, () => h("doodle.done")), w((e) => {
        var v = ne, g = m, r = h("doodle.seedHint"), f = z, k = h("doodle.rerollHint"), $ = {
          ...m,
          ...ne
        }, H = {
          ...z
        }, I = ne, R = m, J = m, xe = h("doodle.lineArtHint"), Te = {
          ...z
        };
        return e.e = C(n, v, e.e), e.t = C(t, g, e.t), r !== e.a && s(t, "title", e.a = r), e.o = C(D, f, e.o), k !== e.i && s(D, "title", e.i = k), e.n = C(O, $, e.n), e.s = C(M, H, e.s), e.h = C(le, I, e.h), e.r = C(Q, R, e.r), e.d = C(G, J, e.d), xe !== e.l && s(G, "title", e.l = xe), e.u = C(Y, Te, e.u), e;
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
        u: void 0
      }), w(() => b.value = y().seed), w(() => U.value = y().lineWeight), w(() => re.checked = y().colouring), x;
    }
  });
};
He(["input", "click"]);
export {
  et as DOODLE_PALETTES,
  vt as DoodleDialog,
  vt as default,
  ut as doodleDialogOpen,
  ft as openDoodleDialog
};
