import { au as o, at as r, ce as $e, cf as ke, ay as h, cg as ce, av as l, az as i, aw as Y, aJ as v, aL as V, ch as be, aB as C, ci as Se, s as y, aS as b, cj as ze, al as j, ao as N, ck as de, cl as O, cm as ye, cn as Pe, bL as Ce, aP as Re, an as xe, bM as H, aA as Ae, co as Ee, cp as Me, cq as Be, cr as ve, cs as Te, ct as Le, cu as We, cv as ue, cw as Ne, b7 as Oe, cx as Fe, cy as Ie, cz as pe, cA as X, cB as qe, cC as je, ba as Je } from "./index-BwPsgkH3.js";
import { M as fe } from "./math-number-input-YauKF75Z.js";
import { c as Ge, J as Ue } from "./join-style-picker-P4oljanj.js";
import { s as De } from "./scissors-Tm79GedZ.js";
import { l as He, m as Xe, a as Ye, d as Ve, b as Ke, c as Qe, e as Ze, f as et, g as tt, h as st, i as at, j as ot, k as nt, s as rt, r as lt, n as it, o as ct, p as dt, q as vt, t as ut } from "./square-square-B6d4HsmB.js";
var pt = /* @__PURE__ */ v("<div class=pv-ref role=group>"), ft = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const ht = (g) => (() => {
  var _ = pt();
  return o(_, r(Y, {
    each: $e,
    children: (c) => (() => {
      var n = ft();
      return n.$$click = () => ke(c), h((d) => {
        var S = ce() === c, A = ce() === c, E = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, R = l(`workspace.selection.ref.${c}`), M = `${g.testId ?? "pv-ref"}-${c}`;
        return S !== d.e && n.classList.toggle("is-on", d.e = S), A !== d.t && i(n, "aria-pressed", d.t = A), E !== d.a && i(n, "title", d.a = E), R !== d.o && i(n, "aria-label", d.o = R), M !== d.i && i(n, "data-testid", d.i = M), d;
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
    return d.$$click = () => ze(_), i(d, "data-testid", `pv-node-${_}`), o(d, r(c, {
      size: 14
    })), h(() => i(d, "title", l(n))), d;
  })();
  return r(C, {
    get when() {
      return b(() => !!(y.nodeToolActive && y.selectedTool === "selection"))() && y.nodeSelection.length >= 1;
    },
    get children() {
      var _ = mt(), c = _.firstChild;
      return c.$$click = () => be(), o(c, r(De, {
        size: 14
      })), o(_, r(C, {
        get when() {
          return y.nodeSelection.length === 2;
        },
        get children() {
          return [(() => {
            var n = _t();
            return n.$$click = () => Se(void 0, Ge()), o(n, r(He, {
              size: 14
            })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
          })(), r(Ue, {
            testId: "pv-node-join-style"
          })];
        }
      }), null), o(_, r(C, {
        get when() {
          return y.nodeSelection.length >= 2;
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
var $t = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), kt = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), bt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), St = /* @__PURE__ */ v("<option>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), yt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), Pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), Rt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), xt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), At = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), Et = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), Mt = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), Bt = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Tt = /* @__PURE__ */ v("<div class=pv-more-row>");
const It = () => {
  const [g, _] = j(!1), c = N(() => {
    const e = new Set(y.selection);
    return y.elements.filter((t) => e.has(t.id));
  }), n = N(() => de(c(), {
    stroke: O()
  })), d = N(() => de(c())), S = N(() => ye(c())), A = () => g() || S(), E = () => !y.nodeToolActive && y.selectedTool === "selection" && !!n(), R = Oe, M = Je, F = (e) => +(e * M()).toFixed(R() === "m" || R() === "ft" ? 4 : 2), K = (e) => e / M(), I = () => {
    const e = n();
    return e ? Ie(e, pe()) : {
      x: 0,
      y: 0
    };
  }, Q = (e, t) => {
    if (!n() || !Number.isFinite(t)) return;
    const u = K(t) + X()[e] - I()[e];
    Math.abs(u) < 1e-9 || qe(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, Z = (e, t) => {
    const s = n(), u = d();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const p = K(t) - (s[e] - u[e]);
    p > 0 && ue(je(c(), u, {
      [e]: p
    }, g(), pe()));
  }, ee = (e) => {
    Fe(e);
  }, te = N(() => Pe(c())), _e = (e) => {
    const t = n(), s = We(te(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ue(Ne(c(), t, s, I()));
  }, se = () => [...y.selection], q = (e, t, s, u, p) => (() => {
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
        return R();
      }
    })), f;
  })(), P = [() => [(() => {
    var e = kt();
    return e.addEventListener("change", (t) => {
      Ee(t.currentTarget.value);
    }), o(e, () => Me.map((t) => (() => {
      var s = St();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = R()), e;
  })(), (() => {
    var e = bt();
    return e.$$click = () => Be(!O()), o(e, r(rt, {
      size: 14
    })), h((t) => {
      var s = !!O(), u = O(), p = O() ? l("workspace.selection.previewBoundsOn") : l("workspace.selection.previewBoundsOff");
      return s !== t.e && e.classList.toggle("is-on", t.e = s), u !== t.t && i(e, "aria-pressed", t.t = u), p !== t.a && i(e, "title", t.a = p), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), e;
  })()], () => [(() => {
    var e = zt();
    return e.$$click = () => ee(-1), o(e, r(lt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCcw"))), e;
  })(), (() => {
    var e = yt();
    return e.$$click = () => ee(1), o(e, r(it, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCw"))), e;
  })(), (() => {
    var e = Pt();
    return e.$$click = () => ve("horizontal"), o(e, r(ct, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipH"))), e;
  })(), (() => {
    var e = Ct();
    return e.$$click = () => ve("vertical"), o(e, r(dt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = Rt();
    return e.$$click = () => Te(se()), o(e, r(vt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = xt();
    return e.$$click = () => Le(se()), o(e, r(ut, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [B, me] = j(P.length), [T, J] = j(!1), [G, we] = j(!1);
  let ae = 0;
  const oe = [];
  let k, L;
  const ne = [], re = 30, U = 4, D = () => {
    if (!k || !L) return;
    ne.forEach((f, w) => {
      f?.isConnected && f.offsetWidth > 0 && (oe[w] = f.offsetWidth);
    });
    const e = k.parentElement;
    let t = k.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, w = [...e.children].filter(($) => $ !== k && $.offsetWidth > 0);
      t = e.clientWidth - w.reduce(($, a) => $ + a.offsetWidth + f, 0);
    }
    G() || (ae = L.offsetWidth);
    const s = ae + re + U > t;
    if (s !== G()) {
      we(s), queueMicrotask(D);
      return;
    }
    let u = L.offsetWidth, p = 0;
    for (let f = 0; f < P.length; f++) {
      const w = (oe[f] ?? 80) + U, $ = f < P.length - 1 ? re + U : 0;
      if (u + w + $ <= t)
        u += w, p = f + 1;
      else break;
    }
    p !== B() && me(p), p === P.length && J(!1);
  };
  return Ce(() => {
    const e = new ResizeObserver(() => D()), t = () => {
      k && (e.observe(k), k.parentElement && e.observe(k.parentElement));
    };
    t(), Re(() => {
      E(), queueMicrotask(() => {
        t(), D();
      });
    });
    const s = (u) => {
      if (!T()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && J(!1);
    };
    window.addEventListener("pointerdown", s, !0), xe(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r(wt, {}), r(C, {
    get when() {
      return E();
    },
    get children() {
      return [(() => {
        var e = Et(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, w = k;
        typeof w == "function" ? H(w, e) : k = e;
        var $ = L;
        return typeof $ == "function" ? H($, t) : L = t, o(t, r(ht, {}), s), o(t, () => q("X", l("workspace.selection.x"), () => F(I().x - X().x), (a) => Q("x", a), "pv-x"), s), o(t, () => q("Y", l("workspace.selection.y"), () => F(I().y - X().y), (a) => Q("y", a), "pv-y"), s), o(t, () => q("W", l("workspace.selection.width"), () => F(n().width), (a) => Z("width", a), "pv-w"), s), s.$$click = () => {
          S() || _(!g());
        }, o(s, r(C, {
          get when() {
            return A();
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
        })), o(t, () => q("H", l("workspace.selection.height"), () => F(n().height), (a) => Z("height", a), "pv-h"), u), o(f, r(fe, {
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
          each: P,
          children: (a, m) => r(C, {
            get when() {
              return m() < B();
            },
            get children() {
              var z = Bt();
              return z.firstChild, H((x) => {
                ne[m()] = x;
              }, z), o(z, a, null), z;
            }
          })
        }), null), o(e, r(C, {
          get when() {
            return B() < P.length;
          },
          get children() {
            var a = At();
            return a.$$click = () => J(!T()), o(a, r(nt, {
              size: 14
            })), h((m) => {
              var z = !!T(), x = T(), W = l("workspace.selection.more");
              return z !== m.e && a.classList.toggle("is-on", m.e = z), x !== m.t && i(a, "aria-expanded", m.t = x), W !== m.a && i(a, "title", m.a = W), m;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var m = !!G(), z = !!A(), x = A(), W = S(), le = S() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), ie = l("workspace.selection.angle");
          return m !== a.e && e.classList.toggle("is-tight", a.e = m), z !== a.t && s.classList.toggle("is-on", a.t = z), x !== a.a && i(s, "aria-pressed", a.a = x), W !== a.o && i(s, "aria-disabled", a.o = W), le !== a.i && i(s, "title", a.i = le), ie !== a.n && i(u, "title", a.n = ie), a;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0,
          n: void 0
        }), e;
      })(), r(C, {
        get when() {
          return b(() => !!T())() && B() < P.length;
        },
        get children() {
          var e = Mt();
          return o(e, r(Y, {
            get each() {
              return P.slice(B());
            },
            children: (t) => (() => {
              var s = Tt();
              return o(s, t), s;
            })()
          })), h((t) => Ae(e, (() => {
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
  It as SelectionControls,
  It as default
};
