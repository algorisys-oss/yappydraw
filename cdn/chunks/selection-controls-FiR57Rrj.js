import { aw as o, av as r, cg as $e, ch as ke, aA as h, ci as ce, ax as l, aB as i, ay as Y, aL as v, aN as V, cj as be, aD as R, ck as Se, s as z, aU as b, cl as ye, an as j, aq as O, cm as de, cn as W, co as ze, cp as Ce, bN as Re, aR as Pe, ap as xe, bO as H, aC as Ee, cq as Ae, cr as Me, cs as Be, ct as ve, cu as Te, cv as Ne, cw as Le, cx as ue, cy as Oe, b9 as We, cz as qe, cA as Fe, cB as pe, cC as X, cD as Ie, cE as je, bc as Ue } from "./index-DWLrgdNT.js";
import { M as fe } from "./math-number-input-Dfputmy6.js";
import { c as De, J as Ge } from "./join-style-picker-CYkRKrVz.js";
import { s as Je } from "./scissors-UfuDxn2Y.js";
import { l as He, m as Xe, a as Ye, d as Ve, b as Ke, c as Qe, e as Ze, f as et, g as tt, h as st, i as at, j as ot, k as nt, s as rt, r as lt, n as it, o as ct, p as dt, q as vt, t as ut } from "./square-square-COJdEhIK.js";
var pt = /* @__PURE__ */ v("<div class=pv-ref role=group>"), ft = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const ht = (g) => (() => {
  var _ = pt();
  return o(_, r(Y, {
    each: $e,
    children: (c) => (() => {
      var n = ft();
      return n.$$click = () => ke(c), h((d) => {
        var S = ce() === c, E = ce() === c, A = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, P = l(`workspace.selection.ref.${c}`), M = `${g.testId ?? "pv-ref"}-${c}`;
        return S !== d.e && n.classList.toggle("is-on", d.e = S), E !== d.t && i(n, "aria-pressed", d.t = E), A !== d.a && i(n, "title", d.a = A), P !== d.o && i(n, "aria-label", d.o = P), M !== d.i && i(n, "data-testid", d.i = M), d;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), n;
    })()
  })), h((c) => {
    var n = l("workspace.selection.ref.title"), d = l("workspace.selection.ref.title"), S = g.testId ?? "pv-ref";
    return n !== c.e && i(_, "aria-label", c.e = n), d !== c.t && i(_, "title", c.t = d), S !== c.a && i(_, "data-testid", c.a = S), c;
  }, {
    e: void 0,
    t: void 0,
    a: void 0
  }), _;
})();
V(["click"]);
var gt = /* @__PURE__ */ v("<button class=pv-icon>"), _t = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-node-join>"), he = /* @__PURE__ */ v("<span class=pv-sep>"), ge = /* @__PURE__ */ v("<span class=pv-field-label>"), mt = /* @__PURE__ */ v("<div class=pv-selection-controls data-testid=pv-node-bar data-keeps-nodes><button class=pv-icon data-testid=pv-node-cut>");
const wt = () => {
  const g = (_, c, n) => (() => {
    var d = gt();
    return d.$$click = () => ye(_), i(d, "data-testid", `pv-node-${_}`), o(d, r(c, {
      size: 14
    })), h(() => i(d, "title", l(n))), d;
  })();
  return r(R, {
    get when() {
      return b(() => !!(z.nodeToolActive && z.selectedTool === "selection"))() && z.nodeSelection.length >= 1;
    },
    get children() {
      var _ = mt(), c = _.firstChild;
      return c.$$click = () => be(), o(c, r(Je, {
        size: 14
      })), o(_, r(R, {
        get when() {
          return z.nodeSelection.length === 2;
        },
        get children() {
          return [(() => {
            var n = _t();
            return n.$$click = () => Se(void 0, De()), o(n, r(He, {
              size: 14
            })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
          })(), r(Ge, {
            testId: "pv-node-join-style"
          })];
        }
      }), null), o(_, r(R, {
        get when() {
          return z.nodeSelection.length >= 2;
        },
        get children() {
          return [he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.average")), n;
          })(), b(() => g("average-y", Xe, "workspace.nodes.averageY")), b(() => g("average-x", Ye, "workspace.nodes.averageX")), b(() => g("average", Ve, "workspace.nodes.averageBoth")), he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.align")), n;
          })(), b(() => g("left", Ke, "workspace.nodes.left")), b(() => g("center", Qe, "workspace.nodes.center")), b(() => g("right", Ze, "workspace.nodes.right")), b(() => g("top", et, "workspace.nodes.top")), b(() => g("middle", tt, "workspace.nodes.middle")), b(() => g("bottom", st, "workspace.nodes.bottom"))];
        }
      }), null), h(() => i(c, "title", `${l("pathCommands.cutAtAnchors")} (Shift+B)`)), _;
    }
  });
};
V(["click"]);
var $t = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), kt = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), bt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), St = /* @__PURE__ */ v("<option>"), yt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), Rt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), Pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), xt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), Et = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), At = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), Mt = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), Bt = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Tt = /* @__PURE__ */ v("<div class=pv-more-row>");
const Ft = () => {
  const [g, _] = j(!1), c = O(() => {
    const e = new Set(z.selection);
    return z.elements.filter((t) => e.has(t.id));
  }), n = O(() => de(c(), {
    stroke: W()
  })), d = O(() => de(c())), S = O(() => ze(c())), E = () => g() || S(), A = () => !z.nodeToolActive && z.selectedTool === "selection" && !!n(), P = We, M = Ue, q = (e) => +(e * M()).toFixed(P() === "m" || P() === "ft" ? 4 : 2), K = (e) => e / M(), F = () => {
    const e = n();
    return e ? Fe(e, pe()) : {
      x: 0,
      y: 0
    };
  }, Q = (e, t) => {
    if (!n() || !Number.isFinite(t)) return;
    const u = K(t) + X()[e] - F()[e];
    Math.abs(u) < 1e-9 || Ie(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, Z = (e, t) => {
    const s = n(), u = d();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const p = K(t) - (s[e] - u[e]);
    p > 0 && ue(je(c(), u, {
      [e]: p
    }, g(), pe()));
  }, ee = (e) => {
    qe(e);
  }, te = O(() => Ce(c())), _e = (e) => {
    const t = n(), s = Le(te(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ue(Oe(c(), t, s, F()));
  }, se = () => [...z.selection], I = (e, t, s, u, p) => (() => {
    var f = $t(), w = f.firstChild, $ = w.nextSibling;
    return i(f, "title", t), o(w, e), i($, "data-testid", p), o($, r(fe, {
      get value() {
        return s();
      },
      onCommit: u,
      step: 1,
      title: t,
      live: !1,
      get unit() {
        return P();
      }
    })), f;
  })(), C = [() => [(() => {
    var e = kt();
    return e.addEventListener("change", (t) => {
      Ae(t.currentTarget.value);
    }), o(e, () => Me.map((t) => (() => {
      var s = St();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = P()), e;
  })(), (() => {
    var e = bt();
    return e.$$click = () => Be(!W()), o(e, r(rt, {
      size: 14
    })), h((t) => {
      var s = !!W(), u = W(), p = W() ? l("workspace.selection.previewBoundsOn") : l("workspace.selection.previewBoundsOff");
      return s !== t.e && e.classList.toggle("is-on", t.e = s), u !== t.t && i(e, "aria-pressed", t.t = u), p !== t.a && i(e, "title", t.a = p), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), e;
  })()], () => [(() => {
    var e = yt();
    return e.$$click = () => ee(-1), o(e, r(lt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCcw"))), e;
  })(), (() => {
    var e = zt();
    return e.$$click = () => ee(1), o(e, r(it, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCw"))), e;
  })(), (() => {
    var e = Ct();
    return e.$$click = () => ve("horizontal"), o(e, r(ct, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipH"))), e;
  })(), (() => {
    var e = Rt();
    return e.$$click = () => ve("vertical"), o(e, r(dt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = Pt();
    return e.$$click = () => Te(se()), o(e, r(vt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = xt();
    return e.$$click = () => Ne(se()), o(e, r(ut, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [B, me] = j(C.length), [T, U] = j(!1), [D, we] = j(!1);
  let ae = 0;
  const oe = [];
  let k, N;
  const ne = [], re = 30, G = 4, J = () => {
    if (!k || !N) return;
    ne.forEach((f, w) => {
      f?.isConnected && f.offsetWidth > 0 && (oe[w] = f.offsetWidth);
    });
    const e = k.parentElement;
    let t = k.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, w = [...e.children].filter(($) => $ !== k && $.offsetWidth > 0);
      t = e.clientWidth - w.reduce(($, a) => $ + a.offsetWidth + f, 0);
    }
    D() || (ae = N.offsetWidth);
    const s = ae + re + G > t;
    if (s !== D()) {
      we(s), queueMicrotask(J);
      return;
    }
    let u = N.offsetWidth, p = 0;
    for (let f = 0; f < C.length; f++) {
      const w = (oe[f] ?? 80) + G, $ = f < C.length - 1 ? re + G : 0;
      if (u + w + $ <= t)
        u += w, p = f + 1;
      else break;
    }
    p !== B() && me(p), p === C.length && U(!1);
  };
  return Re(() => {
    const e = new ResizeObserver(() => J()), t = () => {
      k && (e.observe(k), k.parentElement && e.observe(k.parentElement));
    };
    t(), Pe(() => {
      A(), queueMicrotask(() => {
        t(), J();
      });
    });
    const s = (u) => {
      if (!T()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && U(!1);
    };
    window.addEventListener("pointerdown", s, !0), xe(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r(wt, {}), r(R, {
    get when() {
      return A();
    },
    get children() {
      return [(() => {
        var e = At(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, w = k;
        typeof w == "function" ? H(w, e) : k = e;
        var $ = N;
        return typeof $ == "function" ? H($, t) : N = t, o(t, r(ht, {}), s), o(t, () => I("X", l("workspace.selection.x"), () => q(F().x - X().x), (a) => Q("x", a), "pv-x"), s), o(t, () => I("Y", l("workspace.selection.y"), () => q(F().y - X().y), (a) => Q("y", a), "pv-y"), s), o(t, () => I("W", l("workspace.selection.width"), () => q(n().width), (a) => Z("width", a), "pv-w"), s), s.$$click = () => {
          S() || _(!g());
        }, o(s, r(R, {
          get when() {
            return E();
          },
          get fallback() {
            return r(ot, {
              size: 14
            });
          },
          get children() {
            return r(at, {
              size: 14
            });
          }
        })), o(t, () => I("H", l("workspace.selection.height"), () => q(n().height), (a) => Z("height", a), "pv-h"), u), o(f, r(fe, {
          get value() {
            return te() ?? void 0;
          },
          onCommit: _e,
          step: 1,
          get title() {
            return l("workspace.selection.angle");
          },
          live: !1
        })), o(e, r(Y, {
          each: C,
          children: (a, m) => r(R, {
            get when() {
              return m() < B();
            },
            get children() {
              var y = Bt();
              return y.firstChild, H((x) => {
                ne[m()] = x;
              }, y), o(y, a, null), y;
            }
          })
        }), null), o(e, r(R, {
          get when() {
            return B() < C.length;
          },
          get children() {
            var a = Et();
            return a.$$click = () => U(!T()), o(a, r(nt, {
              size: 14
            })), h((m) => {
              var y = !!T(), x = T(), L = l("workspace.selection.more");
              return y !== m.e && a.classList.toggle("is-on", m.e = y), x !== m.t && i(a, "aria-expanded", m.t = x), L !== m.a && i(a, "title", m.a = L), m;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var m = !!D(), y = !!E(), x = E(), L = S(), le = S() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), ie = l("workspace.selection.angle");
          return m !== a.e && e.classList.toggle("is-tight", a.e = m), y !== a.t && s.classList.toggle("is-on", a.t = y), x !== a.a && i(s, "aria-pressed", a.a = x), L !== a.o && i(s, "aria-disabled", a.o = L), le !== a.i && i(s, "title", a.i = le), ie !== a.n && i(u, "title", a.n = ie), a;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0,
          n: void 0
        }), e;
      })(), r(R, {
        get when() {
          return b(() => !!T())() && B() < C.length;
        },
        get children() {
          var e = Mt();
          return o(e, r(Y, {
            get each() {
              return C.slice(B());
            },
            children: (t) => (() => {
              var s = Tt();
              return o(s, t), s;
            })()
          })), h((t) => Ee(e, (() => {
            const s = k?.querySelector('[data-testid="pv-more"]')?.getBoundingClientRect();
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
V(["click"]);
export {
  Ft as SelectionControls,
  Ft as default
};
