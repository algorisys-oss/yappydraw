import { am as o, al as r, bN as be, bO as ke, aq as h, bP as ie, an as l, ar as i, ao as X, aB as v, aD as Y, bQ as Se, at as C, bR as ze, s as S, aK as k, bS as ye, ad as j, ag as I, bT as ce, bU as L, bV as Re, bW as Ce, bi as Pe, aH as xe, af as Ae, bj as H, as as Ee, bX as Te, bY as Me, bZ as de, b_ as Be, b$ as We, c0 as Ie, c1 as ve, c2 as Le, c3 as Ne, c4 as Oe, c5 as ue, c6 as qe, b0 as pe, c7 as Fe } from "./index-PnkwBRZZ.js";
import { M as fe } from "./math-number-input-C2dTRWqF.js";
import { c as je, J as Ue } from "./join-style-picker-2XiGVotK.js";
import { s as Ge } from "./scissors-BZvQfWXs.js";
import { l as Je, m as De, a as He, d as Xe, b as Ye, c as Ve, e as Ke, f as Qe, g as Ze, h as et, i as tt, j as st, k as at, s as ot, r as nt, n as rt, o as lt, p as it, q as ct, t as dt } from "./square-square-CEu9psUa.js";
var vt = /* @__PURE__ */ v("<div class=pv-ref role=group>"), ut = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const pt = (g) => (() => {
  var m = vt();
  return o(m, r(X, {
    each: be,
    children: (c) => (() => {
      var n = ut();
      return n.$$click = () => ke(c), h((d) => {
        var z = ie() === c, A = ie() === c, E = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, P = l(`workspace.selection.ref.${c}`), N = `${g.testId ?? "pv-ref"}-${c}`;
        return z !== d.e && n.classList.toggle("is-on", d.e = z), A !== d.t && i(n, "aria-pressed", d.t = A), E !== d.a && i(n, "title", d.a = E), P !== d.o && i(n, "aria-label", d.o = P), N !== d.i && i(n, "data-testid", d.i = N), d;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), n;
    })()
  })), h((c) => {
    var n = l("workspace.selection.ref.title"), d = l("workspace.selection.ref.title"), z = g.testId ?? "pv-ref";
    return n !== c.e && i(m, "aria-label", c.e = n), d !== c.t && i(m, "title", c.t = d), z !== c.a && i(m, "data-testid", c.a = z), c;
  }, {
    e: void 0,
    t: void 0,
    a: void 0
  }), m;
})();
Y(["click"]);
var ft = /* @__PURE__ */ v("<button class=pv-icon>"), ht = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-node-join>"), he = /* @__PURE__ */ v("<span class=pv-sep>"), ge = /* @__PURE__ */ v("<span class=pv-field-label>"), gt = /* @__PURE__ */ v("<div class=pv-selection-controls data-testid=pv-node-bar data-keeps-nodes><button class=pv-icon data-testid=pv-node-cut>");
const mt = () => {
  const g = (m, c, n) => (() => {
    var d = ft();
    return d.$$click = () => ye(m), i(d, "data-testid", `pv-node-${m}`), o(d, r(c, {
      size: 14
    })), h(() => i(d, "title", l(n))), d;
  })();
  return r(C, {
    get when() {
      return k(() => !!(S.nodeToolActive && S.selectedTool === "selection"))() && S.nodeSelection.length >= 1;
    },
    get children() {
      var m = gt(), c = m.firstChild;
      return c.$$click = () => Se(), o(c, r(Ge, {
        size: 14
      })), o(m, r(C, {
        get when() {
          return S.nodeSelection.length === 2;
        },
        get children() {
          return [(() => {
            var n = ht();
            return n.$$click = () => ze(void 0, je()), o(n, r(Je, {
              size: 14
            })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
          })(), r(Ue, {
            testId: "pv-node-join-style"
          })];
        }
      }), null), o(m, r(C, {
        get when() {
          return S.nodeSelection.length >= 2;
        },
        get children() {
          return [he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.average")), n;
          })(), k(() => g("average-y", De, "workspace.nodes.averageY")), k(() => g("average-x", He, "workspace.nodes.averageX")), k(() => g("average", Xe, "workspace.nodes.averageBoth")), he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.align")), n;
          })(), k(() => g("left", Ye, "workspace.nodes.left")), k(() => g("center", Ve, "workspace.nodes.center")), k(() => g("right", Ke, "workspace.nodes.right")), k(() => g("top", Qe, "workspace.nodes.top")), k(() => g("middle", Ze, "workspace.nodes.middle")), k(() => g("bottom", et, "workspace.nodes.bottom"))];
        }
      }), null), h(() => i(c, "title", `${l("pathCommands.cutAtAnchors")} (Shift+B)`)), m;
    }
  });
};
Y(["click"]);
var _t = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), $t = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), wt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), bt = /* @__PURE__ */ v("<option>"), kt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), St = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), yt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), Rt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), Pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), xt = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), At = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), Et = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Tt = /* @__PURE__ */ v("<div class=pv-more-row>");
const me = ["px", "mm", "in"], Nt = () => {
  const [g, m] = j(!1), c = I(() => {
    const e = new Set(S.selection);
    return S.elements.filter((t) => e.has(t.id));
  }), n = I(() => ce(c(), {
    stroke: L()
  })), d = I(() => ce(c())), z = I(() => Re(c())), A = () => g() || z(), E = () => !S.nodeToolActive && S.selectedTool === "selection" && !!n(), P = () => {
    const e = S.globalSettings.measurementUnit;
    return e && me.includes(e) ? e : "px";
  }, N = () => pe(1, P()), O = (e) => Math.round(pe(e, P()) * 100) / 100, V = (e) => e / N(), q = () => {
    const e = n();
    return e ? Oe(e, ue()) : {
      x: 0,
      y: 0
    };
  }, K = (e, t) => {
    if (!n() || !Number.isFinite(t)) return;
    const u = V(t) - q()[e];
    Math.abs(u) < 1e-9 || qe(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, Q = (e, t) => {
    const s = n(), u = d();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const p = V(t) - (s[e] - u[e]);
    p > 0 && ve(Fe(c(), u, {
      [e]: p
    }, g(), ue()));
  }, Z = (e) => {
    Ne(e);
  }, ee = I(() => Ce(c())), _e = (e) => {
    const t = n(), s = Ie(ee(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ve(Le(c(), t, s, q()));
  }, te = () => [...S.selection], F = (e, t, s, u, p) => (() => {
    var f = _t(), $ = f.firstChild, w = $.nextSibling;
    return i(f, "title", t), o($, e), i(w, "data-testid", p), o(w, r(fe, {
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
  })(), R = [() => [(() => {
    var e = $t();
    return e.addEventListener("change", (t) => {
      const s = t.currentTarget.value;
      Te({
        measurementUnit: s
      });
      try {
        localStorage.setItem("measurementUnit", s);
      } catch {
      }
    }), o(e, () => me.map((t) => (() => {
      var s = bt();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = P()), e;
  })(), (() => {
    var e = wt();
    return e.$$click = () => Me(!L()), o(e, r(ot, {
      size: 14
    })), h((t) => {
      var s = !!L(), u = L(), p = L() ? l("workspace.selection.previewBoundsOn") : l("workspace.selection.previewBoundsOff");
      return s !== t.e && e.classList.toggle("is-on", t.e = s), u !== t.t && i(e, "aria-pressed", t.t = u), p !== t.a && i(e, "title", t.a = p), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), e;
  })()], () => [(() => {
    var e = kt();
    return e.$$click = () => Z(-1), o(e, r(nt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCcw"))), e;
  })(), (() => {
    var e = St();
    return e.$$click = () => Z(1), o(e, r(rt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCw"))), e;
  })(), (() => {
    var e = zt();
    return e.$$click = () => de("horizontal"), o(e, r(lt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipH"))), e;
  })(), (() => {
    var e = yt();
    return e.$$click = () => de("vertical"), o(e, r(it, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = Rt();
    return e.$$click = () => Be(te()), o(e, r(ct, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = Ct();
    return e.$$click = () => We(te()), o(e, r(dt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [T, $e] = j(R.length), [M, U] = j(!1), [G, we] = j(!1);
  let se = 0;
  const ae = [];
  let b, B;
  const oe = [], ne = 30, J = 4, D = () => {
    if (!b || !B) return;
    oe.forEach((f, $) => {
      f?.isConnected && f.offsetWidth > 0 && (ae[$] = f.offsetWidth);
    });
    const e = b.parentElement;
    let t = b.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, $ = [...e.children].filter((w) => w !== b && w.offsetWidth > 0);
      t = e.clientWidth - $.reduce((w, a) => w + a.offsetWidth + f, 0);
    }
    G() || (se = B.offsetWidth);
    const s = se + ne + J > t;
    if (s !== G()) {
      we(s), queueMicrotask(D);
      return;
    }
    let u = B.offsetWidth, p = 0;
    for (let f = 0; f < R.length; f++) {
      const $ = (ae[f] ?? 80) + J, w = f < R.length - 1 ? ne + J : 0;
      if (u + $ + w <= t)
        u += $, p = f + 1;
      else break;
    }
    p !== T() && $e(p), p === R.length && U(!1);
  };
  return Pe(() => {
    const e = new ResizeObserver(() => D()), t = () => {
      b && (e.observe(b), b.parentElement && e.observe(b.parentElement));
    };
    t(), xe(() => {
      E(), queueMicrotask(() => {
        t(), D();
      });
    });
    const s = (u) => {
      if (!M()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && U(!1);
    };
    window.addEventListener("pointerdown", s, !0), Ae(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r(mt, {}), r(C, {
    get when() {
      return E();
    },
    get children() {
      return [(() => {
        var e = xt(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, $ = b;
        typeof $ == "function" ? H($, e) : b = e;
        var w = B;
        return typeof w == "function" ? H(w, t) : B = t, o(t, r(pt, {}), s), o(t, () => F("X", l("workspace.selection.x"), () => O(q().x), (a) => K("x", a), "pv-x"), s), o(t, () => F("Y", l("workspace.selection.y"), () => O(q().y), (a) => K("y", a), "pv-y"), s), o(t, () => F("W", l("workspace.selection.width"), () => O(n().width), (a) => Q("width", a), "pv-w"), s), s.$$click = () => {
          z() || m(!g());
        }, o(s, r(C, {
          get when() {
            return A();
          },
          get fallback() {
            return r(st, {
              size: 14
            });
          },
          get children() {
            return r(tt, {
              size: 14
            });
          }
        })), o(t, () => F("H", l("workspace.selection.height"), () => O(n().height), (a) => Q("height", a), "pv-h"), u), o(f, r(fe, {
          get value() {
            return ee() ?? void 0;
          },
          onCommit: _e,
          step: 1,
          get title() {
            return l("workspace.selection.angle");
          },
          live: !1
        })), o(e, r(X, {
          each: R,
          children: (a, _) => r(C, {
            get when() {
              return _() < T();
            },
            get children() {
              var y = Et();
              return y.firstChild, H((x) => {
                oe[_()] = x;
              }, y), o(y, a, null), y;
            }
          })
        }), null), o(e, r(C, {
          get when() {
            return T() < R.length;
          },
          get children() {
            var a = Pt();
            return a.$$click = () => U(!M()), o(a, r(at, {
              size: 14
            })), h((_) => {
              var y = !!M(), x = M(), W = l("workspace.selection.more");
              return y !== _.e && a.classList.toggle("is-on", _.e = y), x !== _.t && i(a, "aria-expanded", _.t = x), W !== _.a && i(a, "title", _.a = W), _;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var _ = !!G(), y = !!A(), x = A(), W = z(), re = z() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), le = l("workspace.selection.angle");
          return _ !== a.e && e.classList.toggle("is-tight", a.e = _), y !== a.t && s.classList.toggle("is-on", a.t = y), x !== a.a && i(s, "aria-pressed", a.a = x), W !== a.o && i(s, "aria-disabled", a.o = W), re !== a.i && i(s, "title", a.i = re), le !== a.n && i(u, "title", a.n = le), a;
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
          return k(() => !!M())() && T() < R.length;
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
  Nt as SelectionControls,
  Nt as default
};
