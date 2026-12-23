import { aE as o, aw as r, cr as ke, cs as be, aH as h, ct as ie, aN as l, aP as i, aG as K, aK as v, aM as X, cu as Se, aJ as P, cv as ze, s as S, aO as b, cw as ye, av as J, b3 as L, cx as ce, cy as N, cz as Ce, cA as Pe, bt as Re, az as xe, aA as Ae, bF as D, aS as Ee, cB as Me, cC as Te, cD as de, cE as Be, cF as Ie, cG as Le, cH as ve, cI as Ne, cJ as We, cK as Fe, cL as ue, cM as Oe, aQ as pe, cN as Ge } from "./index-BXiGxj8l.js";
import { M as fe } from "./math-number-input-BGjtefTm.js";
import { e as Je } from "./join-style-D6DD4sB9.js";
import { J as je } from "./join-style-picker-DiDhr2IK.js";
import { s as qe } from "./scissors-CxbynBtN.js";
import { l as Ue, m as He, a as De, d as Ke, b as Xe, c as Ye, e as Qe, f as Ve, g as Ze, h as et, i as tt, j as st, s as at, r as ot, k as nt, n as rt, o as lt, p as it } from "./square-square-CCERccMP.js";
import { l as ct } from "./lock-DBc0w859.js";
import { r as dt } from "./rotate-ccw-Cq_QL3Kl.js";
var vt = /* @__PURE__ */ v("<div class=pv-ref role=group>"), ut = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const pt = (g) => (() => {
  var m = vt();
  return o(m, r(K, {
    each: ke,
    children: (c) => (() => {
      var n = ut();
      return n.$$click = () => be(c), h((d) => {
        var z = ie() === c, A = ie() === c, E = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, R = l(`workspace.selection.ref.${c}`), W = `${g.testId ?? "pv-ref"}-${c}`;
        return z !== d.e && n.classList.toggle("is-on", d.e = z), A !== d.t && i(n, "aria-pressed", d.t = A), E !== d.a && i(n, "title", d.a = E), R !== d.o && i(n, "aria-label", d.o = R), W !== d.i && i(n, "data-testid", d.i = W), d;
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
X(["click"]);
var ft = /* @__PURE__ */ v("<button class=pv-icon>"), ht = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-node-join>"), he = /* @__PURE__ */ v("<span class=pv-sep>"), ge = /* @__PURE__ */ v("<span class=pv-field-label>"), gt = /* @__PURE__ */ v("<div class=pv-selection-controls data-testid=pv-node-bar data-keeps-nodes><button class=pv-icon data-testid=pv-node-cut>");
const mt = () => {
  const g = (m, c, n) => (() => {
    var d = ft();
    return d.$$click = () => ye(m), i(d, "data-testid", `pv-node-${m}`), o(d, r(c, {
      size: 14
    })), h(() => i(d, "title", l(n))), d;
  })();
  return r(P, {
    get when() {
      return b(() => !!(S.nodeToolActive && S.selectedTool === "selection"))() && S.nodeSelection.length >= 1;
    },
    get children() {
      var m = gt(), c = m.firstChild;
      return c.$$click = () => Se(), o(c, r(qe, {
        size: 14
      })), o(m, r(P, {
        get when() {
          return S.nodeSelection.length === 2;
        },
        get children() {
          return [(() => {
            var n = ht();
            return n.$$click = () => ze(void 0, Je()), o(n, r(Ue, {
              size: 14
            })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
          })(), r(je, {
            testId: "pv-node-join-style"
          })];
        }
      }), null), o(m, r(P, {
        get when() {
          return S.nodeSelection.length >= 2;
        },
        get children() {
          return [he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.average")), n;
          })(), b(() => g("average-y", He, "workspace.nodes.averageY")), b(() => g("average-x", De, "workspace.nodes.averageX")), b(() => g("average", Ke, "workspace.nodes.averageBoth")), he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.align")), n;
          })(), b(() => g("left", Xe, "workspace.nodes.left")), b(() => g("center", Ye, "workspace.nodes.center")), b(() => g("right", Qe, "workspace.nodes.right")), b(() => g("top", Ve, "workspace.nodes.top")), b(() => g("middle", Ze, "workspace.nodes.middle")), b(() => g("bottom", et, "workspace.nodes.bottom"))];
        }
      }), null), h(() => i(c, "title", `${l("pathCommands.cutAtAnchors")} (Shift+B)`)), m;
    }
  });
};
X(["click"]);
var _t = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), wt = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), $t = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), kt = /* @__PURE__ */ v("<option>"), bt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), St = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), yt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), Pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), Rt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), xt = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), At = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), Et = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Mt = /* @__PURE__ */ v("<div class=pv-more-row>");
const me = ["px", "mm", "in"], Gt = () => {
  const [g, m] = J(!1), c = L(() => {
    const e = new Set(S.selection);
    return S.elements.filter((t) => e.has(t.id));
  }), n = L(() => ce(c(), {
    stroke: N()
  })), d = L(() => ce(c())), z = L(() => Ce(c())), A = () => g() || z(), E = () => !S.nodeToolActive && S.selectedTool === "selection" && !!n(), R = () => {
    const e = S.globalSettings.measurementUnit;
    return e && me.includes(e) ? e : "px";
  }, W = () => pe(1, R()), F = (e) => Math.round(pe(e, R()) * 100) / 100, Y = (e) => e / W(), O = () => {
    const e = n();
    return e ? Fe(e, ue()) : {
      x: 0,
      y: 0
    };
  }, Q = (e, t) => {
    if (!n() || !Number.isFinite(t)) return;
    const u = Y(t) - O()[e];
    Math.abs(u) < 1e-9 || Oe(e === "x" ? u : 0, e === "y" ? u : 0, !0);
  }, V = (e, t) => {
    const s = n(), u = d();
    if (!s || !u || !Number.isFinite(t) || t <= 0) return;
    const p = Y(t) - (s[e] - u[e]);
    p > 0 && ve(Ge(c(), u, {
      [e]: p
    }, g(), ue()));
  }, Z = (e) => {
    We(e);
  }, ee = L(() => Pe(c())), _e = (e) => {
    const t = n(), s = Le(ee(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ve(Ne(c(), t, s, O()));
  }, te = () => [...S.selection], G = (e, t, s, u, p) => (() => {
    var f = _t(), w = f.firstChild, $ = w.nextSibling;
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
  })(), C = [() => [(() => {
    var e = wt();
    return e.addEventListener("change", (t) => {
      const s = t.currentTarget.value;
      Me({
        measurementUnit: s
      });
      try {
        localStorage.setItem("measurementUnit", s);
      } catch {
      }
    }), o(e, () => me.map((t) => (() => {
      var s = kt();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = R()), e;
  })(), (() => {
    var e = $t();
    return e.$$click = () => Te(!N()), o(e, r(at, {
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
    return e.$$click = () => Be(te()), o(e, r(lt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = Pt();
    return e.$$click = () => Ie(te()), o(e, r(it, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [M, we] = J(C.length), [T, j] = J(!1), [q, $e] = J(!1);
  let se = 0;
  const ae = [];
  let k, B;
  const oe = [], ne = 30, U = 4, H = () => {
    if (!k || !B) return;
    oe.forEach((f, w) => {
      f?.isConnected && f.offsetWidth > 0 && (ae[w] = f.offsetWidth);
    });
    const e = k.parentElement;
    let t = k.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, w = [...e.children].filter(($) => $ !== k && $.offsetWidth > 0);
      t = e.clientWidth - w.reduce(($, a) => $ + a.offsetWidth + f, 0);
    }
    q() || (se = B.offsetWidth);
    const s = se + ne + U > t;
    if (s !== q()) {
      $e(s), queueMicrotask(H);
      return;
    }
    let u = B.offsetWidth, p = 0;
    for (let f = 0; f < C.length; f++) {
      const w = (ae[f] ?? 80) + U, $ = f < C.length - 1 ? ne + U : 0;
      if (u + w + $ <= t)
        u += w, p = f + 1;
      else break;
    }
    p !== M() && we(p), p === C.length && j(!1);
  };
  return Re(() => {
    const e = new ResizeObserver(() => H()), t = () => {
      k && (e.observe(k), k.parentElement && e.observe(k.parentElement));
    };
    t(), xe(() => {
      E(), queueMicrotask(() => {
        t(), H();
      });
    });
    const s = (u) => {
      if (!T()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && j(!1);
    };
    window.addEventListener("pointerdown", s, !0), Ae(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r(mt, {}), r(P, {
    get when() {
      return E();
    },
    get children() {
      return [(() => {
        var e = xt(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, w = k;
        typeof w == "function" ? D(w, e) : k = e;
        var $ = B;
        return typeof $ == "function" ? D($, t) : B = t, o(t, r(pt, {}), s), o(t, () => G("X", l("workspace.selection.x"), () => F(O().x), (a) => Q("x", a), "pv-x"), s), o(t, () => G("Y", l("workspace.selection.y"), () => F(O().y), (a) => Q("y", a), "pv-y"), s), o(t, () => G("W", l("workspace.selection.width"), () => F(n().width), (a) => V("width", a), "pv-w"), s), s.$$click = () => {
          z() || m(!g());
        }, o(s, r(P, {
          get when() {
            return A();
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
        })), o(t, () => G("H", l("workspace.selection.height"), () => F(n().height), (a) => V("height", a), "pv-h"), u), o(f, r(fe, {
          get value() {
            return ee() ?? void 0;
          },
          onCommit: _e,
          step: 1,
          get title() {
            return l("workspace.selection.angle");
          },
          live: !1
        })), o(e, r(K, {
          each: C,
          children: (a, _) => r(P, {
            get when() {
              return _() < M();
            },
            get children() {
              var y = Et();
              return y.firstChild, D((x) => {
                oe[_()] = x;
              }, y), o(y, a, null), y;
            }
          })
        }), null), o(e, r(P, {
          get when() {
            return M() < C.length;
          },
          get children() {
            var a = Rt();
            return a.$$click = () => j(!T()), o(a, r(st, {
              size: 14
            })), h((_) => {
              var y = !!T(), x = T(), I = l("workspace.selection.more");
              return y !== _.e && a.classList.toggle("is-on", _.e = y), x !== _.t && i(a, "aria-expanded", _.t = x), I !== _.a && i(a, "title", _.a = I), _;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var _ = !!q(), y = !!A(), x = A(), I = z(), re = z() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), le = l("workspace.selection.angle");
          return _ !== a.e && e.classList.toggle("is-tight", a.e = _), y !== a.t && s.classList.toggle("is-on", a.t = y), x !== a.a && i(s, "aria-pressed", a.a = x), I !== a.o && i(s, "aria-disabled", a.o = I), re !== a.i && i(s, "title", a.i = re), le !== a.n && i(u, "title", a.n = le), a;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0,
          n: void 0
        }), e;
      })(), r(P, {
        get when() {
          return b(() => !!T())() && M() < C.length;
        },
        get children() {
          var e = At();
          return o(e, r(K, {
            get each() {
              return C.slice(M());
            },
            children: (t) => (() => {
              var s = Mt();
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
X(["click"]);
export {
  Gt as SelectionControls,
  Gt as default
};
