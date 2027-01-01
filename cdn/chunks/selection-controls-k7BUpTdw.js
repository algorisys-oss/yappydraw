import { am as o, al as r, c7 as we, c8 as ke, aq as h, c9 as ce, an as l, ar as i, ao as Y, aB as v, aD as K, ca as be, at as R, cb as Se, s as y, aK as b, cc as ze, ad as j, ag as L, cd as de, ce as N, cf as ye, cg as Pe, bE as Re, aH as Ce, af as Ee, bF as H, as as xe, ch as Ae, ci as Me, cj as Te, ck as ve, cl as Be, cm as We, cn as Fe, co as ue, cp as Le, a$ as Ne, cq as Oe, cr as qe, cs as pe, ct as X, cu as Ie, cv as je, b2 as Ge } from "./index-MMqeJ76g.js";
import { M as fe } from "./math-number-input-d1fFii2L.js";
import { c as Je, J as Ue } from "./join-style-picker-12gt4S9J.js";
import { s as De } from "./scissors-D1qRkScT.js";
import { l as He, m as Xe, a as Ye, d as Ke, b as Ve, c as Qe, e as Ze, f as et, g as tt, h as st, i as at, j as ot, k as nt, s as rt, r as lt, n as it, o as ct, p as dt, q as vt, t as ut } from "./square-square-D0zf4Cpy.js";
var pt = /* @__PURE__ */ v("<div class=pv-ref role=group>"), ft = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const ht = (g) => (() => {
  var _ = pt();
  return o(_, r(Y, {
    each: we,
    children: (c) => (() => {
      var n = ft();
      return n.$$click = () => ke(c), h((d) => {
        var S = ce() === c, x = ce() === c, A = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, C = l(`workspace.selection.ref.${c}`), M = `${g.testId ?? "pv-ref"}-${c}`;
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
K(["click"]);
var gt = /* @__PURE__ */ v("<button class=pv-icon>"), _t = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-node-join>"), he = /* @__PURE__ */ v("<span class=pv-sep>"), ge = /* @__PURE__ */ v("<span class=pv-field-label>"), mt = /* @__PURE__ */ v("<div class=pv-selection-controls data-testid=pv-node-bar data-keeps-nodes><button class=pv-icon data-testid=pv-node-cut>");
const $t = () => {
  const g = (_, c, n) => (() => {
    var d = gt();
    return d.$$click = () => ze(_), i(d, "data-testid", `pv-node-${_}`), o(d, r(c, {
      size: 14
    })), h(() => i(d, "title", l(n))), d;
  })();
  return r(R, {
    get when() {
      return b(() => !!(y.nodeToolActive && y.selectedTool === "selection"))() && y.nodeSelection.length >= 1;
    },
    get children() {
      var _ = mt(), c = _.firstChild;
      return c.$$click = () => be(), o(c, r(De, {
        size: 14
      })), o(_, r(R, {
        get when() {
          return y.nodeSelection.length === 2;
        },
        get children() {
          return [(() => {
            var n = _t();
            return n.$$click = () => Se(void 0, Je()), o(n, r(He, {
              size: 14
            })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
          })(), r(Ue, {
            testId: "pv-node-join-style"
          })];
        }
      }), null), o(_, r(R, {
        get when() {
          return y.nodeSelection.length >= 2;
        },
        get children() {
          return [he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.average")), n;
          })(), b(() => g("average-y", Xe, "workspace.nodes.averageY")), b(() => g("average-x", Ye, "workspace.nodes.averageX")), b(() => g("average", Ke, "workspace.nodes.averageBoth")), he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.align")), n;
          })(), b(() => g("left", Ve, "workspace.nodes.left")), b(() => g("center", Qe, "workspace.nodes.center")), b(() => g("right", Ze, "workspace.nodes.right")), b(() => g("top", et, "workspace.nodes.top")), b(() => g("middle", tt, "workspace.nodes.middle")), b(() => g("bottom", st, "workspace.nodes.bottom"))];
        }
      }), null), h(() => i(c, "title", `${l("pathCommands.cutAtAnchors")} (Shift+B)`)), _;
    }
  });
};
K(["click"]);
var wt = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), kt = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), bt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), St = /* @__PURE__ */ v("<option>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), yt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), Pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), Rt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), Et = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), xt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), At = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), Mt = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), Tt = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Bt = /* @__PURE__ */ v("<div class=pv-more-row>");
const qt = () => {
  const [g, _] = j(!1), c = L(() => {
    const e = new Set(y.selection);
    return y.elements.filter((t) => e.has(t.id));
  }), n = L(() => de(c(), {
    stroke: N()
  })), d = L(() => de(c())), S = L(() => ye(c())), x = () => g() || S(), A = () => !y.nodeToolActive && y.selectedTool === "selection" && !!n(), C = Ne, M = Ge, O = (e) => +(e * M()).toFixed(C() === "m" || C() === "ft" ? 4 : 2), V = (e) => e / M(), q = () => {
    const e = n();
    return e ? qe(e, pe()) : {
      x: 0,
      y: 0
    };
  }, Q = (e, t) => {
    if (!n() || !Number.isFinite(t)) return;
    const u = V(t) + X()[e] - q()[e];
    Math.abs(u) < 1e-9 || Ie(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, Z = (e, t) => {
    const s = n(), u = d();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const p = V(t) - (s[e] - u[e]);
    p > 0 && ue(je(c(), u, {
      [e]: p
    }, g(), pe()));
  }, ee = (e) => {
    Oe(e);
  }, te = L(() => Pe(c())), _e = (e) => {
    const t = n(), s = Fe(te(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ue(Le(c(), t, s, q()));
  }, se = () => [...y.selection], I = (e, t, s, u, p) => (() => {
    var f = wt(), $ = f.firstChild, w = $.nextSibling;
    return i(f, "title", t), o($, e), i(w, "data-testid", p), o(w, r(fe, {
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
  })(), P = [() => [(() => {
    var e = kt();
    return e.addEventListener("change", (t) => {
      Ae(t.currentTarget.value);
    }), o(e, () => Me.map((t) => (() => {
      var s = St();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = C()), e;
  })(), (() => {
    var e = bt();
    return e.$$click = () => Te(!N()), o(e, r(rt, {
      size: 14
    })), h((t) => {
      var s = !!N(), u = N(), p = N() ? l("workspace.selection.previewBoundsOn") : l("workspace.selection.previewBoundsOff");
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
    var e = Rt();
    return e.$$click = () => ve("vertical"), o(e, r(dt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = Ct();
    return e.$$click = () => Be(se()), o(e, r(vt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = Et();
    return e.$$click = () => We(se()), o(e, r(ut, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [T, me] = j(P.length), [B, G] = j(!1), [J, $e] = j(!1);
  let ae = 0;
  const oe = [];
  let k, W;
  const ne = [], re = 30, U = 4, D = () => {
    if (!k || !W) return;
    ne.forEach((f, $) => {
      f?.isConnected && f.offsetWidth > 0 && (oe[$] = f.offsetWidth);
    });
    const e = k.parentElement;
    let t = k.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, $ = [...e.children].filter((w) => w !== k && w.offsetWidth > 0);
      t = e.clientWidth - $.reduce((w, a) => w + a.offsetWidth + f, 0);
    }
    J() || (ae = W.offsetWidth);
    const s = ae + re + U > t;
    if (s !== J()) {
      $e(s), queueMicrotask(D);
      return;
    }
    let u = W.offsetWidth, p = 0;
    for (let f = 0; f < P.length; f++) {
      const $ = (oe[f] ?? 80) + U, w = f < P.length - 1 ? re + U : 0;
      if (u + $ + w <= t)
        u += $, p = f + 1;
      else break;
    }
    p !== T() && me(p), p === P.length && G(!1);
  };
  return Re(() => {
    const e = new ResizeObserver(() => D()), t = () => {
      k && (e.observe(k), k.parentElement && e.observe(k.parentElement));
    };
    t(), Ce(() => {
      A(), queueMicrotask(() => {
        t(), D();
      });
    });
    const s = (u) => {
      if (!B()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && G(!1);
    };
    window.addEventListener("pointerdown", s, !0), Ee(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r($t, {}), r(R, {
    get when() {
      return A();
    },
    get children() {
      return [(() => {
        var e = At(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, $ = k;
        typeof $ == "function" ? H($, e) : k = e;
        var w = W;
        return typeof w == "function" ? H(w, t) : W = t, o(t, r(ht, {}), s), o(t, () => I("X", l("workspace.selection.x"), () => O(q().x - X().x), (a) => Q("x", a), "pv-x"), s), o(t, () => I("Y", l("workspace.selection.y"), () => O(q().y - X().y), (a) => Q("y", a), "pv-y"), s), o(t, () => I("W", l("workspace.selection.width"), () => O(n().width), (a) => Z("width", a), "pv-w"), s), s.$$click = () => {
          S() || _(!g());
        }, o(s, r(R, {
          get when() {
            return x();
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
        })), o(t, () => I("H", l("workspace.selection.height"), () => O(n().height), (a) => Z("height", a), "pv-h"), u), o(f, r(fe, {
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
          children: (a, m) => r(R, {
            get when() {
              return m() < T();
            },
            get children() {
              var z = Tt();
              return z.firstChild, H((E) => {
                ne[m()] = E;
              }, z), o(z, a, null), z;
            }
          })
        }), null), o(e, r(R, {
          get when() {
            return T() < P.length;
          },
          get children() {
            var a = xt();
            return a.$$click = () => G(!B()), o(a, r(nt, {
              size: 14
            })), h((m) => {
              var z = !!B(), E = B(), F = l("workspace.selection.more");
              return z !== m.e && a.classList.toggle("is-on", m.e = z), E !== m.t && i(a, "aria-expanded", m.t = E), F !== m.a && i(a, "title", m.a = F), m;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var m = !!J(), z = !!x(), E = x(), F = S(), le = S() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), ie = l("workspace.selection.angle");
          return m !== a.e && e.classList.toggle("is-tight", a.e = m), z !== a.t && s.classList.toggle("is-on", a.t = z), E !== a.a && i(s, "aria-pressed", a.a = E), F !== a.o && i(s, "aria-disabled", a.o = F), le !== a.i && i(s, "title", a.i = le), ie !== a.n && i(u, "title", a.n = ie), a;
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
          return b(() => !!B())() && T() < P.length;
        },
        get children() {
          var e = Mt();
          return o(e, r(Y, {
            get each() {
              return P.slice(T());
            },
            children: (t) => (() => {
              var s = Bt();
              return o(s, t), s;
            })()
          })), h((t) => xe(e, (() => {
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
K(["click"]);
export {
  qt as SelectionControls,
  qt as default
};
