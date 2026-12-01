import { aB as a, at as d, cj as we, ck as ke, aE as m, cl as re, aL as l, aK as r, aD as X, aH as p, aJ as Y, aT as ge, s as x, aG as P, cm as $e, as as q, aZ as W, cn as ie, co as N, cp as be, cq as Se, bm as xe, aw as ze, ax as ye, bx as j, aN as Re, cr as Ce, cs as Pe, ct as ce, cu as Ee, cv as Te, cw as Me, cx as de, cy as Be, cz as Le, cA as We, cB as ve, cC as Ne, aS as ue, cD as Ae } from "./index-CP_YNGrL.js";
import { M as pe } from "./math-number-input-CoSPnev0.js";
import { m as Ie, a as Oe, d as Fe, b as qe, c as Ge, e as Ue, f as De, g as He, h as je, l as Xe, i as Ye, s as Je, r as Ke, j as Ve, k as Ze, n as Qe, o as et } from "./square-square-B0Qnsws1.js";
import { l as tt } from "./lock-CCQH_IXp.js";
import { r as st } from "./rotate-ccw-pbXJ91fx.js";
var at = /* @__PURE__ */ p("<div class=pv-ref role=group>"), ot = /* @__PURE__ */ p("<button type=button class=pv-ref-dot>");
const nt = (h) => (() => {
  var v = at();
  return a(v, d(X, {
    each: we,
    children: (n) => (() => {
      var i = ot();
      return i.$$click = () => ke(n), m((c) => {
        var b = re() === n, R = re() === n, E = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${n}`)}`, C = l(`workspace.selection.ref.${n}`), A = `${h.testId ?? "pv-ref"}-${n}`;
        return b !== c.e && i.classList.toggle("is-on", c.e = b), R !== c.t && r(i, "aria-pressed", c.t = R), E !== c.a && r(i, "title", c.a = E), C !== c.o && r(i, "aria-label", c.o = C), A !== c.i && r(i, "data-testid", c.i = A), c;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), i;
    })()
  })), m((n) => {
    var i = l("workspace.selection.ref.title"), c = l("workspace.selection.ref.title"), b = h.testId ?? "pv-ref";
    return i !== n.e && r(v, "aria-label", n.e = i), c !== n.t && r(v, "title", n.t = c), b !== n.a && r(v, "data-testid", n.a = b), n;
  }, {
    e: void 0,
    t: void 0,
    a: void 0
  }), v;
})();
Y(["click"]);
var lt = /* @__PURE__ */ p("<button class=pv-icon>"), rt = /* @__PURE__ */ p("<div class=pv-selection-controls data-testid=pv-node-bar data-keeps-nodes><span class=pv-field-label></span><span class=pv-sep></span><span class=pv-field-label>");
const it = () => {
  const h = (v, n, i) => (() => {
    var c = lt();
    return c.$$click = () => $e(v), r(c, "data-testid", `pv-node-${v}`), a(c, d(n, {
      size: 14
    })), m(() => r(c, "title", l(i))), c;
  })();
  return d(P, {
    get when() {
      return ge(() => !!(x.nodeToolActive && x.selectedTool === "selection"))() && x.nodeSelection.length >= 2;
    },
    get children() {
      var v = rt(), n = v.firstChild, i = n.nextSibling, c = i.nextSibling;
      return a(n, () => l("workspace.nodes.average")), a(v, () => h("average-y", Ie, "workspace.nodes.averageY"), i), a(v, () => h("average-x", Oe, "workspace.nodes.averageX"), i), a(v, () => h("average", Fe, "workspace.nodes.averageBoth"), i), a(c, () => l("workspace.nodes.align")), a(v, () => h("left", qe, "workspace.nodes.left"), null), a(v, () => h("center", Ge, "workspace.nodes.center"), null), a(v, () => h("right", Ue, "workspace.nodes.right"), null), a(v, () => h("top", De, "workspace.nodes.top"), null), a(v, () => h("middle", He, "workspace.nodes.middle"), null), a(v, () => h("bottom", je, "workspace.nodes.bottom"), null), v;
    }
  });
};
Y(["click"]);
var ct = /* @__PURE__ */ p("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), dt = /* @__PURE__ */ p("<select class=pv-unit data-testid=pv-unit>"), vt = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-preview-bounds>"), ut = /* @__PURE__ */ p("<option>"), pt = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-rotate-ccw>"), ft = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-rotate-cw>"), gt = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-flip-h>"), ht = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-flip-v>"), mt = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-raise>"), _t = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-lower>"), wt = /* @__PURE__ */ p("<button class=pv-icon data-testid=pv-more>"), kt = /* @__PURE__ */ p('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), $t = /* @__PURE__ */ p("<div class=pv-more-menu data-testid=pv-more-menu>"), bt = /* @__PURE__ */ p("<span class=pv-group><span class=pv-sep>"), St = /* @__PURE__ */ p("<div class=pv-more-row>");
const fe = ["px", "mm", "in"], Pt = () => {
  const [h, v] = q(!1), n = W(() => {
    const e = new Set(x.selection);
    return x.elements.filter((t) => e.has(t.id));
  }), i = W(() => ie(n(), {
    stroke: N()
  })), c = W(() => ie(n())), b = W(() => be(n())), R = () => h() || b(), E = () => !x.nodeToolActive && x.selectedTool === "selection" && !!i(), C = () => {
    const e = x.globalSettings.measurementUnit;
    return e && fe.includes(e) ? e : "px";
  }, A = () => ue(1, C()), I = (e) => Math.round(ue(e, C()) * 100) / 100, J = (e) => e / A(), O = () => {
    const e = i();
    return e ? We(e, ve()) : {
      x: 0,
      y: 0
    };
  }, K = (e, t) => {
    if (!i() || !Number.isFinite(t)) return;
    const u = J(t) - O()[e];
    Math.abs(u) < 1e-9 || Ne(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, V = (e, t) => {
    const s = i(), u = c();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const f = J(t) - (s[e] - u[e]);
    f > 0 && de(Ae(n(), u, {
      [e]: f
    }, h(), ve()));
  }, Z = (e) => {
    Le(e);
  }, Q = W(() => Se(n())), he = (e) => {
    const t = i(), s = Me(Q(), e);
    !t || s === null || Math.abs(s) < 1e-12 || de(Be(n(), t, s, O()));
  }, ee = () => [...x.selection], F = (e, t, s, u, f) => (() => {
    var g = ct(), w = g.firstChild, k = w.nextSibling;
    return r(g, "title", t), a(w, e), r(k, "data-testid", f), a(k, d(pe, {
      get value() {
        return s();
      },
      onCommit: u,
      step: 1,
      title: t,
      live: !1
    })), g;
  })(), z = [() => [(() => {
    var e = dt();
    return e.addEventListener("change", (t) => {
      const s = t.currentTarget.value;
      Ce({
        measurementUnit: s
      });
      try {
        localStorage.setItem("measurementUnit", s);
      } catch {
      }
    }), a(e, () => fe.map((t) => (() => {
      var s = ut();
      return s.value = t, a(s, t), s;
    })())), m(() => r(e, "title", l("workspace.selection.unit"))), m(() => e.value = C()), e;
  })(), (() => {
    var e = vt();
    return e.$$click = () => Pe(!N()), a(e, d(Je, {
      size: 14
    })), m((t) => {
      var s = !!N(), u = N(), f = N() ? l("workspace.selection.previewBoundsOn") : l("workspace.selection.previewBoundsOff");
      return s !== t.e && e.classList.toggle("is-on", t.e = s), u !== t.t && r(e, "aria-pressed", t.t = u), f !== t.a && r(e, "title", t.a = f), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), e;
  })()], () => [(() => {
    var e = pt();
    return e.$$click = () => Z(-1), a(e, d(st, {
      size: 14
    })), m(() => r(e, "title", l("workspace.selection.rotateCcw"))), e;
  })(), (() => {
    var e = ft();
    return e.$$click = () => Z(1), a(e, d(Ke, {
      size: 14
    })), m(() => r(e, "title", l("workspace.selection.rotateCw"))), e;
  })(), (() => {
    var e = gt();
    return e.$$click = () => ce("horizontal"), a(e, d(Ve, {
      size: 14
    })), m(() => r(e, "title", l("workspace.selection.flipH"))), e;
  })(), (() => {
    var e = ht();
    return e.$$click = () => ce("vertical"), a(e, d(Ze, {
      size: 14
    })), m(() => r(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = mt();
    return e.$$click = () => Ee(ee()), a(e, d(Qe, {
      size: 14
    })), m(() => r(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = _t();
    return e.$$click = () => Te(ee()), a(e, d(et, {
      size: 14
    })), m(() => r(e, "title", l("workspace.selection.lower"))), e;
  })()]], [T, me] = q(z.length), [M, G] = q(!1), [U, _e] = q(!1);
  let te = 0;
  const se = [];
  let $, B;
  const ae = [], oe = 30, D = 4, H = () => {
    if (!$ || !B) return;
    ae.forEach((g, w) => {
      g?.isConnected && g.offsetWidth > 0 && (se[w] = g.offsetWidth);
    });
    const e = $.parentElement;
    let t = $.clientWidth;
    if (e) {
      const g = parseFloat(getComputedStyle(e).columnGap || "0") || 0, w = [...e.children].filter((k) => k !== $ && k.offsetWidth > 0);
      t = e.clientWidth - w.reduce((k, o) => k + o.offsetWidth + g, 0);
    }
    U() || (te = B.offsetWidth);
    const s = te + oe + D > t;
    if (s !== U()) {
      _e(s), queueMicrotask(H);
      return;
    }
    let u = B.offsetWidth, f = 0;
    for (let g = 0; g < z.length; g++) {
      const w = (se[g] ?? 80) + D, k = g < z.length - 1 ? oe + D : 0;
      if (u + w + k <= t)
        u += w, f = g + 1;
      else break;
    }
    f !== T() && me(f), f === z.length && G(!1);
  };
  return xe(() => {
    const e = new ResizeObserver(() => H()), t = () => {
      $ && (e.observe($), $.parentElement && e.observe($.parentElement));
    };
    t(), ze(() => {
      E(), queueMicrotask(() => {
        t(), H();
      });
    });
    const s = (u) => {
      if (!M()) return;
      const f = u.target;
      !f.closest(".pv-more-menu") && !f.closest('[data-testid="pv-more"]') && G(!1);
    };
    window.addEventListener("pointerdown", s, !0), ye(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [d(it, {}), d(P, {
    get when() {
      return E();
    },
    get children() {
      return [(() => {
        var e = kt(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, f = u.firstChild, g = f.nextSibling, w = $;
        typeof w == "function" ? j(w, e) : $ = e;
        var k = B;
        return typeof k == "function" ? j(k, t) : B = t, a(t, d(nt, {}), s), a(t, () => F("X", l("workspace.selection.x"), () => I(O().x), (o) => K("x", o), "pv-x"), s), a(t, () => F("Y", l("workspace.selection.y"), () => I(O().y), (o) => K("y", o), "pv-y"), s), a(t, () => F("W", l("workspace.selection.width"), () => I(i().width), (o) => V("width", o), "pv-w"), s), s.$$click = () => {
          b() || v(!h());
        }, a(s, d(P, {
          get when() {
            return R();
          },
          get fallback() {
            return d(Xe, {
              size: 14
            });
          },
          get children() {
            return d(tt, {
              size: 14
            });
          }
        })), a(t, () => F("H", l("workspace.selection.height"), () => I(i().height), (o) => V("height", o), "pv-h"), u), a(g, d(pe, {
          get value() {
            return Q() ?? void 0;
          },
          onCommit: he,
          step: 1,
          get title() {
            return l("workspace.selection.angle");
          },
          live: !1
        })), a(e, d(X, {
          each: z,
          children: (o, _) => d(P, {
            get when() {
              return _() < T();
            },
            get children() {
              var S = bt();
              return S.firstChild, j((y) => {
                ae[_()] = y;
              }, S), a(S, o, null), S;
            }
          })
        }), null), a(e, d(P, {
          get when() {
            return T() < z.length;
          },
          get children() {
            var o = wt();
            return o.$$click = () => G(!M()), a(o, d(Ye, {
              size: 14
            })), m((_) => {
              var S = !!M(), y = M(), L = l("workspace.selection.more");
              return S !== _.e && o.classList.toggle("is-on", _.e = S), y !== _.t && r(o, "aria-expanded", _.t = y), L !== _.a && r(o, "title", _.a = L), _;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), o;
          }
        }), null), m((o) => {
          var _ = !!U(), S = !!R(), y = R(), L = b(), ne = b() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), le = l("workspace.selection.angle");
          return _ !== o.e && e.classList.toggle("is-tight", o.e = _), S !== o.t && s.classList.toggle("is-on", o.t = S), y !== o.a && r(s, "aria-pressed", o.a = y), L !== o.o && r(s, "aria-disabled", o.o = L), ne !== o.i && r(s, "title", o.i = ne), le !== o.n && r(u, "title", o.n = le), o;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0,
          n: void 0
        }), e;
      })(), d(P, {
        get when() {
          return ge(() => !!M())() && T() < z.length;
        },
        get children() {
          var e = $t();
          return a(e, d(X, {
            get each() {
              return z.slice(T());
            },
            children: (t) => (() => {
              var s = St();
              return a(s, t), s;
            })()
          })), m((t) => Re(e, (() => {
            const s = $?.querySelector('[data-testid="pv-more"]')?.getBoundingClientRect();
            return s ? {
              left: `${Math.max(8, s.right - 220)}px`,
              top: `${s.bottom + 6}px`
            } : {};
          })(), t)), e;
        }
      })];
    }
  })];
};
Y(["click"]);
export {
  Pt as SelectionControls,
  Pt as default
};
