import { am as o, al as r, bP as $e, bQ as we, aq as h, bR as ie, an as l, ar as i, ao as X, aB as v, aD as Y, bS as be, at as y, bT as ke, s as P, aK as k, bU as Se, ad as j, ag as N, bV as ce, bW as F, bX as ze, bY as Pe, bk as Re, aH as ye, af as Ce, bl as H, as as Ee, bZ as xe, b_ as Ae, b$ as Me, c0 as de, c1 as Te, c2 as Be, c3 as We, c4 as ve, c5 as Le, a$ as Ne, c6 as Fe, c7 as Ie, c8 as ue, c9 as Oe, ca as qe, b2 as je } from "./index-amL4SXpf.js";
import { M as pe } from "./math-number-input-D25DY_dy.js";
import { c as Ue, J as Ge } from "./join-style-picker-BTFqQCZb.js";
import { s as Je } from "./scissors-UZE9gSEl.js";
import { l as De, m as He, a as Xe, d as Ye, b as Ve, c as Ke, e as Qe, f as Ze, g as et, h as tt, i as st, j as at, k as ot, s as nt, r as rt, n as lt, o as it, p as ct, q as dt, t as vt } from "./square-square-rCueS95V.js";
var ut = /* @__PURE__ */ v("<div class=pv-ref role=group>"), pt = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const ft = (g) => (() => {
  var _ = ut();
  return o(_, r(X, {
    each: $e,
    children: (c) => (() => {
      var n = pt();
      return n.$$click = () => we(c), h((d) => {
        var S = ie() === c, x = ie() === c, A = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, C = l(`workspace.selection.ref.${c}`), M = `${g.testId ?? "pv-ref"}-${c}`;
        return S !== d.e && n.classList.toggle("is-on", d.e = S), x !== d.t && i(n, "aria-pressed", d.t = x), A !== d.a && i(n, "title", d.a = A), C !== d.o && i(n, "aria-label", d.o = C), M !== d.i && i(n, "data-testid", d.i = M), d;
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
Y(["click"]);
var ht = /* @__PURE__ */ v("<button class=pv-icon>"), gt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-node-join>"), fe = /* @__PURE__ */ v("<span class=pv-sep>"), he = /* @__PURE__ */ v("<span class=pv-field-label>"), _t = /* @__PURE__ */ v("<div class=pv-selection-controls data-testid=pv-node-bar data-keeps-nodes><button class=pv-icon data-testid=pv-node-cut>");
const mt = () => {
  const g = (_, c, n) => (() => {
    var d = ht();
    return d.$$click = () => Se(_), i(d, "data-testid", `pv-node-${_}`), o(d, r(c, {
      size: 14
    })), h(() => i(d, "title", l(n))), d;
  })();
  return r(y, {
    get when() {
      return k(() => !!(P.nodeToolActive && P.selectedTool === "selection"))() && P.nodeSelection.length >= 1;
    },
    get children() {
      var _ = _t(), c = _.firstChild;
      return c.$$click = () => be(), o(c, r(Je, {
        size: 14
      })), o(_, r(y, {
        get when() {
          return P.nodeSelection.length === 2;
        },
        get children() {
          return [(() => {
            var n = gt();
            return n.$$click = () => ke(void 0, Ue()), o(n, r(De, {
              size: 14
            })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
          })(), r(Ge, {
            testId: "pv-node-join-style"
          })];
        }
      }), null), o(_, r(y, {
        get when() {
          return P.nodeSelection.length >= 2;
        },
        get children() {
          return [fe(), (() => {
            var n = he();
            return o(n, () => l("workspace.nodes.average")), n;
          })(), k(() => g("average-y", He, "workspace.nodes.averageY")), k(() => g("average-x", Xe, "workspace.nodes.averageX")), k(() => g("average", Ye, "workspace.nodes.averageBoth")), fe(), (() => {
            var n = he();
            return o(n, () => l("workspace.nodes.align")), n;
          })(), k(() => g("left", Ve, "workspace.nodes.left")), k(() => g("center", Ke, "workspace.nodes.center")), k(() => g("right", Qe, "workspace.nodes.right")), k(() => g("top", Ze, "workspace.nodes.top")), k(() => g("middle", et, "workspace.nodes.middle")), k(() => g("bottom", tt, "workspace.nodes.bottom"))];
        }
      }), null), h(() => i(c, "title", `${l("pathCommands.cutAtAnchors")} (Shift+B)`)), _;
    }
  });
};
Y(["click"]);
var $t = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), wt = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), bt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), kt = /* @__PURE__ */ v("<option>"), St = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), Pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), Rt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), yt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), Et = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), xt = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), At = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), Mt = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Tt = /* @__PURE__ */ v("<div class=pv-more-row>");
const It = () => {
  const [g, _] = j(!1), c = N(() => {
    const e = new Set(P.selection);
    return P.elements.filter((t) => e.has(t.id));
  }), n = N(() => ce(c(), {
    stroke: F()
  })), d = N(() => ce(c())), S = N(() => ze(c())), x = () => g() || S(), A = () => !P.nodeToolActive && P.selectedTool === "selection" && !!n(), C = Ne, M = je, I = (e) => +(e * M()).toFixed(C() === "m" || C() === "ft" ? 4 : 2), V = (e) => e / M(), O = () => {
    const e = n();
    return e ? Ie(e, ue()) : {
      x: 0,
      y: 0
    };
  }, K = (e, t) => {
    if (!n() || !Number.isFinite(t)) return;
    const u = V(t) - O()[e];
    Math.abs(u) < 1e-9 || Oe(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, Q = (e, t) => {
    const s = n(), u = d();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const p = V(t) - (s[e] - u[e]);
    p > 0 && ve(qe(c(), u, {
      [e]: p
    }, g(), ue()));
  }, Z = (e) => {
    Fe(e);
  }, ee = N(() => Pe(c())), ge = (e) => {
    const t = n(), s = We(ee(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ve(Le(c(), t, s, O()));
  }, te = () => [...P.selection], q = (e, t, s, u, p) => (() => {
    var f = $t(), $ = f.firstChild, w = $.nextSibling;
    return i(f, "title", t), o($, e), i(w, "data-testid", p), o(w, r(pe, {
      get value() {
        return s();
      },
      onCommit: u,
      step: 1,
      title: t,
      live: !1,
      get unit() {
        return C();
      }
    })), f;
  })(), R = [() => [(() => {
    var e = wt();
    return e.addEventListener("change", (t) => {
      xe(t.currentTarget.value);
    }), o(e, () => Ae.map((t) => (() => {
      var s = kt();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = C()), e;
  })(), (() => {
    var e = bt();
    return e.$$click = () => Me(!F()), o(e, r(nt, {
      size: 14
    })), h((t) => {
      var s = !!F(), u = F(), p = F() ? l("workspace.selection.previewBoundsOn") : l("workspace.selection.previewBoundsOff");
      return s !== t.e && e.classList.toggle("is-on", t.e = s), u !== t.t && i(e, "aria-pressed", t.t = u), p !== t.a && i(e, "title", t.a = p), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), e;
  })()], () => [(() => {
    var e = St();
    return e.$$click = () => Z(-1), o(e, r(rt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCcw"))), e;
  })(), (() => {
    var e = zt();
    return e.$$click = () => Z(1), o(e, r(lt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCw"))), e;
  })(), (() => {
    var e = Pt();
    return e.$$click = () => de("horizontal"), o(e, r(it, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipH"))), e;
  })(), (() => {
    var e = Rt();
    return e.$$click = () => de("vertical"), o(e, r(ct, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = yt();
    return e.$$click = () => Te(te()), o(e, r(dt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = Ct();
    return e.$$click = () => Be(te()), o(e, r(vt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [T, _e] = j(R.length), [B, U] = j(!1), [G, me] = j(!1);
  let se = 0;
  const ae = [];
  let b, W;
  const oe = [], ne = 30, J = 4, D = () => {
    if (!b || !W) return;
    oe.forEach((f, $) => {
      f?.isConnected && f.offsetWidth > 0 && (ae[$] = f.offsetWidth);
    });
    const e = b.parentElement;
    let t = b.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, $ = [...e.children].filter((w) => w !== b && w.offsetWidth > 0);
      t = e.clientWidth - $.reduce((w, a) => w + a.offsetWidth + f, 0);
    }
    G() || (se = W.offsetWidth);
    const s = se + ne + J > t;
    if (s !== G()) {
      me(s), queueMicrotask(D);
      return;
    }
    let u = W.offsetWidth, p = 0;
    for (let f = 0; f < R.length; f++) {
      const $ = (ae[f] ?? 80) + J, w = f < R.length - 1 ? ne + J : 0;
      if (u + $ + w <= t)
        u += $, p = f + 1;
      else break;
    }
    p !== T() && _e(p), p === R.length && U(!1);
  };
  return Re(() => {
    const e = new ResizeObserver(() => D()), t = () => {
      b && (e.observe(b), b.parentElement && e.observe(b.parentElement));
    };
    t(), ye(() => {
      A(), queueMicrotask(() => {
        t(), D();
      });
    });
    const s = (u) => {
      if (!B()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && U(!1);
    };
    window.addEventListener("pointerdown", s, !0), Ce(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r(mt, {}), r(y, {
    get when() {
      return A();
    },
    get children() {
      return [(() => {
        var e = xt(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, $ = b;
        typeof $ == "function" ? H($, e) : b = e;
        var w = W;
        return typeof w == "function" ? H(w, t) : W = t, o(t, r(ft, {}), s), o(t, () => q("X", l("workspace.selection.x"), () => I(O().x), (a) => K("x", a), "pv-x"), s), o(t, () => q("Y", l("workspace.selection.y"), () => I(O().y), (a) => K("y", a), "pv-y"), s), o(t, () => q("W", l("workspace.selection.width"), () => I(n().width), (a) => Q("width", a), "pv-w"), s), s.$$click = () => {
          S() || _(!g());
        }, o(s, r(y, {
          get when() {
            return x();
          },
          get fallback() {
            return r(at, {
              size: 14
            });
          },
          get children() {
            return r(st, {
              size: 14
            });
          }
        })), o(t, () => q("H", l("workspace.selection.height"), () => I(n().height), (a) => Q("height", a), "pv-h"), u), o(f, r(pe, {
          get value() {
            return ee() ?? void 0;
          },
          onCommit: ge,
          step: 1,
          get title() {
            return l("workspace.selection.angle");
          },
          live: !1
        })), o(e, r(X, {
          each: R,
          children: (a, m) => r(y, {
            get when() {
              return m() < T();
            },
            get children() {
              var z = Mt();
              return z.firstChild, H((E) => {
                oe[m()] = E;
              }, z), o(z, a, null), z;
            }
          })
        }), null), o(e, r(y, {
          get when() {
            return T() < R.length;
          },
          get children() {
            var a = Et();
            return a.$$click = () => U(!B()), o(a, r(ot, {
              size: 14
            })), h((m) => {
              var z = !!B(), E = B(), L = l("workspace.selection.more");
              return z !== m.e && a.classList.toggle("is-on", m.e = z), E !== m.t && i(a, "aria-expanded", m.t = E), L !== m.a && i(a, "title", m.a = L), m;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var m = !!G(), z = !!x(), E = x(), L = S(), re = S() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), le = l("workspace.selection.angle");
          return m !== a.e && e.classList.toggle("is-tight", a.e = m), z !== a.t && s.classList.toggle("is-on", a.t = z), E !== a.a && i(s, "aria-pressed", a.a = E), L !== a.o && i(s, "aria-disabled", a.o = L), re !== a.i && i(s, "title", a.i = re), le !== a.n && i(u, "title", a.n = le), a;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0,
          n: void 0
        }), e;
      })(), r(y, {
        get when() {
          return k(() => !!B())() && T() < R.length;
        },
        get children() {
          var e = At();
          return o(e, r(X, {
            get each() {
              return R.slice(T());
            },
            children: (t) => (() => {
              var s = Tt();
              return o(s, t), s;
            })()
          })), h((t) => Ee(e, (() => {
            const s = b?.querySelector('[data-testid="pv-more"]')?.getBoundingClientRect();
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
  It as SelectionControls,
  It as default
};
