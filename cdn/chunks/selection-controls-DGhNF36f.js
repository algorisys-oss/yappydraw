import { aB as o, at as r, cn as ke, co as be, aE as h, cp as ie, aK as l, aM as i, aD as X, aH as v, aJ as Y, cq as Se, aG as x, cr as ze, s as S, aL as b, cs as ye, as as G, b0 as L, ct as ce, cu as W, cv as Ce, cw as xe, bq as Pe, aw as Re, ax as Ee, bB as H, aP as Ae, cx as Be, cy as Me, cz as de, cA as Te, cB as Ie, cC as Le, cD as ve, cE as We, cF as Ne, cG as Fe, cH as ue, cI as Oe, aN as pe, cJ as qe } from "./index-D6jHPQov.js";
import { M as fe } from "./math-number-input-D98dE-NU.js";
import { e as Ge } from "./join-style-DzX9Vxf8.js";
import { J as Je } from "./join-style-picker-C0YPnp57.js";
import { s as je } from "./scissors-J0SdWwzU.js";
import { l as Ue, m as De, a as He, d as Xe, b as Ye, c as Ke, e as Ve, f as Qe, g as Ze, h as et, i as tt, j as st, s as at, r as ot, k as nt, n as rt, o as lt, p as it } from "./square-square-_SbE3lsD.js";
import { l as ct } from "./lock-CodxdsmV.js";
import { r as dt } from "./rotate-ccw-DfNVU42d.js";
var vt = /* @__PURE__ */ v("<div class=pv-ref role=group>"), ut = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const pt = (g) => (() => {
  var m = vt();
  return o(m, r(X, {
    each: ke,
    children: (c) => (() => {
      var n = ut();
      return n.$$click = () => be(c), h((d) => {
        var z = ie() === c, R = ie() === c, A = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, E = l(`workspace.selection.ref.${c}`), N = `${g.testId ?? "pv-ref"}-${c}`;
        return z !== d.e && n.classList.toggle("is-on", d.e = z), R !== d.t && i(n, "aria-pressed", d.t = R), A !== d.a && i(n, "title", d.a = A), E !== d.o && i(n, "aria-label", d.o = E), N !== d.i && i(n, "data-testid", d.i = N), d;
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
  return r(x, {
    get when() {
      return b(() => !!(S.nodeToolActive && S.selectedTool === "selection"))() && S.nodeSelection.length >= 1;
    },
    get children() {
      var m = gt(), c = m.firstChild;
      return c.$$click = () => Se(), o(c, r(je, {
        size: 14
      })), o(m, r(x, {
        get when() {
          return S.nodeSelection.length === 2;
        },
        get children() {
          return [(() => {
            var n = ht();
            return n.$$click = () => ze(void 0, Ge()), o(n, r(Ue, {
              size: 14
            })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
          })(), r(Je, {
            testId: "pv-node-join-style"
          })];
        }
      }), null), o(m, r(x, {
        get when() {
          return S.nodeSelection.length >= 2;
        },
        get children() {
          return [he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.average")), n;
          })(), b(() => g("average-y", De, "workspace.nodes.averageY")), b(() => g("average-x", He, "workspace.nodes.averageX")), b(() => g("average", Xe, "workspace.nodes.averageBoth")), he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.align")), n;
          })(), b(() => g("left", Ye, "workspace.nodes.left")), b(() => g("center", Ke, "workspace.nodes.center")), b(() => g("right", Ve, "workspace.nodes.right")), b(() => g("top", Qe, "workspace.nodes.top")), b(() => g("middle", Ze, "workspace.nodes.middle")), b(() => g("bottom", et, "workspace.nodes.bottom"))];
        }
      }), null), h(() => i(c, "title", `${l("pathCommands.cutAtAnchors")} (Shift+B)`)), m;
    }
  });
};
Y(["click"]);
var _t = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), wt = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), $t = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), kt = /* @__PURE__ */ v("<option>"), bt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), St = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), yt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), xt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), Pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), Rt = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), Et = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), At = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Bt = /* @__PURE__ */ v("<div class=pv-more-row>");
const me = ["px", "mm", "in"], qt = () => {
  const [g, m] = G(!1), c = L(() => {
    const e = new Set(S.selection);
    return S.elements.filter((t) => e.has(t.id));
  }), n = L(() => ce(c(), {
    stroke: W()
  })), d = L(() => ce(c())), z = L(() => Ce(c())), R = () => g() || z(), A = () => !S.nodeToolActive && S.selectedTool === "selection" && !!n(), E = () => {
    const e = S.globalSettings.measurementUnit;
    return e && me.includes(e) ? e : "px";
  }, N = () => pe(1, E()), F = (e) => Math.round(pe(e, E()) * 100) / 100, K = (e) => e / N(), O = () => {
    const e = n();
    return e ? Fe(e, ue()) : {
      x: 0,
      y: 0
    };
  }, V = (e, t) => {
    if (!n() || !Number.isFinite(t)) return;
    const u = K(t) - O()[e];
    Math.abs(u) < 1e-9 || Oe(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, Q = (e, t) => {
    const s = n(), u = d();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const p = K(t) - (s[e] - u[e]);
    p > 0 && ve(qe(c(), u, {
      [e]: p
    }, g(), ue()));
  }, Z = (e) => {
    Ne(e);
  }, ee = L(() => xe(c())), _e = (e) => {
    const t = n(), s = Le(ee(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ve(We(c(), t, s, O()));
  }, te = () => [...S.selection], q = (e, t, s, u, p) => (() => {
    var f = _t(), w = f.firstChild, $ = w.nextSibling;
    return i(f, "title", t), o(w, e), i($, "data-testid", p), o($, r(fe, {
      get value() {
        return s();
      },
      onCommit: u,
      step: 1,
      title: t,
      live: !1
    })), f;
  })(), C = [() => [(() => {
    var e = wt();
    return e.addEventListener("change", (t) => {
      const s = t.currentTarget.value;
      Be({
        measurementUnit: s
      });
      try {
        localStorage.setItem("measurementUnit", s);
      } catch {
      }
    }), o(e, () => me.map((t) => (() => {
      var s = kt();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = E()), e;
  })(), (() => {
    var e = $t();
    return e.$$click = () => Me(!W()), o(e, r(at, {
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
    var e = bt();
    return e.$$click = () => Z(-1), o(e, r(dt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCcw"))), e;
  })(), (() => {
    var e = St();
    return e.$$click = () => Z(1), o(e, r(ot, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCw"))), e;
  })(), (() => {
    var e = zt();
    return e.$$click = () => de("horizontal"), o(e, r(nt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipH"))), e;
  })(), (() => {
    var e = yt();
    return e.$$click = () => de("vertical"), o(e, r(rt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = Ct();
    return e.$$click = () => Te(te()), o(e, r(lt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = xt();
    return e.$$click = () => Ie(te()), o(e, r(it, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [B, we] = G(C.length), [M, J] = G(!1), [j, $e] = G(!1);
  let se = 0;
  const ae = [];
  let k, T;
  const oe = [], ne = 30, U = 4, D = () => {
    if (!k || !T) return;
    oe.forEach((f, w) => {
      f?.isConnected && f.offsetWidth > 0 && (ae[w] = f.offsetWidth);
    });
    const e = k.parentElement;
    let t = k.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, w = [...e.children].filter(($) => $ !== k && $.offsetWidth > 0);
      t = e.clientWidth - w.reduce(($, a) => $ + a.offsetWidth + f, 0);
    }
    j() || (se = T.offsetWidth);
    const s = se + ne + U > t;
    if (s !== j()) {
      $e(s), queueMicrotask(D);
      return;
    }
    let u = T.offsetWidth, p = 0;
    for (let f = 0; f < C.length; f++) {
      const w = (ae[f] ?? 80) + U, $ = f < C.length - 1 ? ne + U : 0;
      if (u + w + $ <= t)
        u += w, p = f + 1;
      else break;
    }
    p !== B() && we(p), p === C.length && J(!1);
  };
  return Pe(() => {
    const e = new ResizeObserver(() => D()), t = () => {
      k && (e.observe(k), k.parentElement && e.observe(k.parentElement));
    };
    t(), Re(() => {
      A(), queueMicrotask(() => {
        t(), D();
      });
    });
    const s = (u) => {
      if (!M()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && J(!1);
    };
    window.addEventListener("pointerdown", s, !0), Ee(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r(mt, {}), r(x, {
    get when() {
      return A();
    },
    get children() {
      return [(() => {
        var e = Rt(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, w = k;
        typeof w == "function" ? H(w, e) : k = e;
        var $ = T;
        return typeof $ == "function" ? H($, t) : T = t, o(t, r(pt, {}), s), o(t, () => q("X", l("workspace.selection.x"), () => F(O().x), (a) => V("x", a), "pv-x"), s), o(t, () => q("Y", l("workspace.selection.y"), () => F(O().y), (a) => V("y", a), "pv-y"), s), o(t, () => q("W", l("workspace.selection.width"), () => F(n().width), (a) => Q("width", a), "pv-w"), s), s.$$click = () => {
          z() || m(!g());
        }, o(s, r(x, {
          get when() {
            return R();
          },
          get fallback() {
            return r(tt, {
              size: 14
            });
          },
          get children() {
            return r(ct, {
              size: 14
            });
          }
        })), o(t, () => q("H", l("workspace.selection.height"), () => F(n().height), (a) => Q("height", a), "pv-h"), u), o(f, r(fe, {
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
          each: C,
          children: (a, _) => r(x, {
            get when() {
              return _() < B();
            },
            get children() {
              var y = At();
              return y.firstChild, H((P) => {
                oe[_()] = P;
              }, y), o(y, a, null), y;
            }
          })
        }), null), o(e, r(x, {
          get when() {
            return B() < C.length;
          },
          get children() {
            var a = Pt();
            return a.$$click = () => J(!M()), o(a, r(st, {
              size: 14
            })), h((_) => {
              var y = !!M(), P = M(), I = l("workspace.selection.more");
              return y !== _.e && a.classList.toggle("is-on", _.e = y), P !== _.t && i(a, "aria-expanded", _.t = P), I !== _.a && i(a, "title", _.a = I), _;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var _ = !!j(), y = !!R(), P = R(), I = z(), re = z() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), le = l("workspace.selection.angle");
          return _ !== a.e && e.classList.toggle("is-tight", a.e = _), y !== a.t && s.classList.toggle("is-on", a.t = y), P !== a.a && i(s, "aria-pressed", a.a = P), I !== a.o && i(s, "aria-disabled", a.o = I), re !== a.i && i(s, "title", a.i = re), le !== a.n && i(u, "title", a.n = le), a;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0,
          n: void 0
        }), e;
      })(), r(x, {
        get when() {
          return b(() => !!M())() && B() < C.length;
        },
        get children() {
          var e = Et();
          return o(e, r(X, {
            get each() {
              return C.slice(B());
            },
            children: (t) => (() => {
              var s = Bt();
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
Y(["click"]);
export {
  qt as SelectionControls,
  qt as default
};
