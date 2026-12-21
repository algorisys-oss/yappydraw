import { aB as o, at as r, cn as ke, co as be, aE as h, cp as ie, aL as l, aK as i, aD as X, aH as v, aJ as Y, cq as Se, aG as y, cr as ze, s as S, aT as b, cs as Ce, as as G, b0 as W, ct as ce, cu as I, cv as xe, cw as ye, bq as Re, aw as Pe, ax as Ee, bB as J, aN as Ae, cx as Be, cy as Te, cz as de, cA as Me, cB as Le, cC as We, cD as ve, cE as Ie, cF as Ne, cG as Fe, cH as ue, cI as Oe, aS as pe, cJ as qe } from "./index-B5fBJpVD.js";
import { M as fe } from "./math-number-input-CWDKm6b6.js";
import { s as Ge } from "./scissors-z48SjUoX.js";
import { l as Ue, m as je, a as De, d as He, b as Je, c as Xe, e as Ye, f as Ke, g as Ve, h as Qe, i as Ze, j as et, s as tt, r as st, k as at, n as ot, o as nt, p as rt } from "./square-square-7154if89.js";
import { l as lt } from "./lock-C2vaOXY2.js";
import { r as it } from "./rotate-ccw-B9NOGyPI.js";
var ct = /* @__PURE__ */ v("<div class=pv-ref role=group>"), dt = /* @__PURE__ */ v("<button type=button class=pv-ref-dot>");
const vt = (g) => (() => {
  var m = ct();
  return o(m, r(X, {
    each: ke,
    children: (c) => (() => {
      var n = dt();
      return n.$$click = () => be(c), h((d) => {
        var z = ie() === c, P = ie() === c, A = `${l("workspace.selection.ref.title")}: ${l(`workspace.selection.ref.${c}`)}`, E = l(`workspace.selection.ref.${c}`), N = `${g.testId ?? "pv-ref"}-${c}`;
        return z !== d.e && n.classList.toggle("is-on", d.e = z), P !== d.t && i(n, "aria-pressed", d.t = P), A !== d.a && i(n, "title", d.a = A), E !== d.o && i(n, "aria-label", d.o = E), N !== d.i && i(n, "data-testid", d.i = N), d;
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
var ut = /* @__PURE__ */ v("<button class=pv-icon>"), pt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-node-join>"), he = /* @__PURE__ */ v("<span class=pv-sep>"), ge = /* @__PURE__ */ v("<span class=pv-field-label>"), ft = /* @__PURE__ */ v("<div class=pv-selection-controls data-testid=pv-node-bar data-keeps-nodes><button class=pv-icon data-testid=pv-node-cut>");
const ht = () => {
  const g = (m, c, n) => (() => {
    var d = ut();
    return d.$$click = () => Ce(m), i(d, "data-testid", `pv-node-${m}`), o(d, r(c, {
      size: 14
    })), h(() => i(d, "title", l(n))), d;
  })();
  return r(y, {
    get when() {
      return b(() => !!(S.nodeToolActive && S.selectedTool === "selection"))() && S.nodeSelection.length >= 1;
    },
    get children() {
      var m = ft(), c = m.firstChild;
      return c.$$click = () => Se(), o(c, r(Ge, {
        size: 14
      })), o(m, r(y, {
        get when() {
          return S.nodeSelection.length === 2;
        },
        get children() {
          var n = pt();
          return n.$$click = () => ze(), o(n, r(Ue, {
            size: 14
          })), h(() => i(n, "title", `${l("pathCommands.joinAnchors")} (Shift+J)`)), n;
        }
      }), null), o(m, r(y, {
        get when() {
          return S.nodeSelection.length >= 2;
        },
        get children() {
          return [he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.average")), n;
          })(), b(() => g("average-y", je, "workspace.nodes.averageY")), b(() => g("average-x", De, "workspace.nodes.averageX")), b(() => g("average", He, "workspace.nodes.averageBoth")), he(), (() => {
            var n = ge();
            return o(n, () => l("workspace.nodes.align")), n;
          })(), b(() => g("left", Je, "workspace.nodes.left")), b(() => g("center", Xe, "workspace.nodes.center")), b(() => g("right", Ye, "workspace.nodes.right")), b(() => g("top", Ke, "workspace.nodes.top")), b(() => g("middle", Ve, "workspace.nodes.middle")), b(() => g("bottom", Qe, "workspace.nodes.bottom"))];
        }
      }), null), h(() => i(c, "title", `${l("pathCommands.cutAtAnchors")} (Shift+B)`)), m;
    }
  });
};
Y(["click"]);
var gt = /* @__PURE__ */ v("<label class=pv-field><span class=pv-field-label></span><span class=pv-field-input>"), mt = /* @__PURE__ */ v("<select class=pv-unit data-testid=pv-unit>"), _t = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-preview-bounds>"), wt = /* @__PURE__ */ v("<option>"), $t = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-ccw>"), kt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-rotate-cw>"), bt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-h>"), St = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-flip-v>"), zt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-raise>"), Ct = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-lower>"), xt = /* @__PURE__ */ v("<button class=pv-icon data-testid=pv-more>"), yt = /* @__PURE__ */ v('<div class=pv-selection-controls data-testid=pv-selection-controls><div class=pv-core><button class=pv-icon data-testid=pv-lock-ratio></button><label class=pv-field><span class=pv-field-label>∠</span><span class="pv-field-input pv-angle"data-testid=pv-angle>'), Rt = /* @__PURE__ */ v("<div class=pv-more-menu data-testid=pv-more-menu>"), Pt = /* @__PURE__ */ v("<span class=pv-group><span class=pv-sep>"), Et = /* @__PURE__ */ v("<div class=pv-more-row>");
const me = ["px", "mm", "in"], It = () => {
  const [g, m] = G(!1), c = W(() => {
    const e = new Set(S.selection);
    return S.elements.filter((t) => e.has(t.id));
  }), n = W(() => ce(c(), {
    stroke: I()
  })), d = W(() => ce(c())), z = W(() => xe(c())), P = () => g() || z(), A = () => !S.nodeToolActive && S.selectedTool === "selection" && !!n(), E = () => {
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
  }, ee = W(() => ye(c())), _e = (e) => {
    const t = n(), s = We(ee(), e);
    !t || s === null || Math.abs(s) < 1e-12 || ve(Ie(c(), t, s, O()));
  }, te = () => [...S.selection], q = (e, t, s, u, p) => (() => {
    var f = gt(), w = f.firstChild, $ = w.nextSibling;
    return i(f, "title", t), o(w, e), i($, "data-testid", p), o($, r(fe, {
      get value() {
        return s();
      },
      onCommit: u,
      step: 1,
      title: t,
      live: !1
    })), f;
  })(), x = [() => [(() => {
    var e = mt();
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
      var s = wt();
      return s.value = t, o(s, t), s;
    })())), h(() => i(e, "title", l("workspace.selection.unit"))), h(() => e.value = E()), e;
  })(), (() => {
    var e = _t();
    return e.$$click = () => Te(!I()), o(e, r(tt, {
      size: 14
    })), h((t) => {
      var s = !!I(), u = I(), p = I() ? l("workspace.selection.previewBoundsOn") : l("workspace.selection.previewBoundsOff");
      return s !== t.e && e.classList.toggle("is-on", t.e = s), u !== t.t && i(e, "aria-pressed", t.t = u), p !== t.a && i(e, "title", t.a = p), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    }), e;
  })()], () => [(() => {
    var e = $t();
    return e.$$click = () => Z(-1), o(e, r(it, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCcw"))), e;
  })(), (() => {
    var e = kt();
    return e.$$click = () => Z(1), o(e, r(st, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.rotateCw"))), e;
  })(), (() => {
    var e = bt();
    return e.$$click = () => de("horizontal"), o(e, r(at, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipH"))), e;
  })(), (() => {
    var e = St();
    return e.$$click = () => de("vertical"), o(e, r(ot, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.flipV"))), e;
  })()], () => [(() => {
    var e = zt();
    return e.$$click = () => Me(te()), o(e, r(nt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.raise"))), e;
  })(), (() => {
    var e = Ct();
    return e.$$click = () => Le(te()), o(e, r(rt, {
      size: 14
    })), h(() => i(e, "title", l("workspace.selection.lower"))), e;
  })()]], [B, we] = G(x.length), [T, U] = G(!1), [j, $e] = G(!1);
  let se = 0;
  const ae = [];
  let k, M;
  const oe = [], ne = 30, D = 4, H = () => {
    if (!k || !M) return;
    oe.forEach((f, w) => {
      f?.isConnected && f.offsetWidth > 0 && (ae[w] = f.offsetWidth);
    });
    const e = k.parentElement;
    let t = k.clientWidth;
    if (e) {
      const f = parseFloat(getComputedStyle(e).columnGap || "0") || 0, w = [...e.children].filter(($) => $ !== k && $.offsetWidth > 0);
      t = e.clientWidth - w.reduce(($, a) => $ + a.offsetWidth + f, 0);
    }
    j() || (se = M.offsetWidth);
    const s = se + ne + D > t;
    if (s !== j()) {
      $e(s), queueMicrotask(H);
      return;
    }
    let u = M.offsetWidth, p = 0;
    for (let f = 0; f < x.length; f++) {
      const w = (ae[f] ?? 80) + D, $ = f < x.length - 1 ? ne + D : 0;
      if (u + w + $ <= t)
        u += w, p = f + 1;
      else break;
    }
    p !== B() && we(p), p === x.length && U(!1);
  };
  return Re(() => {
    const e = new ResizeObserver(() => H()), t = () => {
      k && (e.observe(k), k.parentElement && e.observe(k.parentElement));
    };
    t(), Pe(() => {
      A(), queueMicrotask(() => {
        t(), H();
      });
    });
    const s = (u) => {
      if (!T()) return;
      const p = u.target;
      !p.closest(".pv-more-menu") && !p.closest('[data-testid="pv-more"]') && U(!1);
    };
    window.addEventListener("pointerdown", s, !0), Ee(() => {
      e.disconnect(), window.removeEventListener("pointerdown", s, !0);
    });
  }), [r(ht, {}), r(y, {
    get when() {
      return A();
    },
    get children() {
      return [(() => {
        var e = yt(), t = e.firstChild, s = t.firstChild, u = s.nextSibling, p = u.firstChild, f = p.nextSibling, w = k;
        typeof w == "function" ? J(w, e) : k = e;
        var $ = M;
        return typeof $ == "function" ? J($, t) : M = t, o(t, r(vt, {}), s), o(t, () => q("X", l("workspace.selection.x"), () => F(O().x), (a) => V("x", a), "pv-x"), s), o(t, () => q("Y", l("workspace.selection.y"), () => F(O().y), (a) => V("y", a), "pv-y"), s), o(t, () => q("W", l("workspace.selection.width"), () => F(n().width), (a) => Q("width", a), "pv-w"), s), s.$$click = () => {
          z() || m(!g());
        }, o(s, r(y, {
          get when() {
            return P();
          },
          get fallback() {
            return r(Ze, {
              size: 14
            });
          },
          get children() {
            return r(lt, {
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
          each: x,
          children: (a, _) => r(y, {
            get when() {
              return _() < B();
            },
            get children() {
              var C = Pt();
              return C.firstChild, J((R) => {
                oe[_()] = R;
              }, C), o(C, a, null), C;
            }
          })
        }), null), o(e, r(y, {
          get when() {
            return B() < x.length;
          },
          get children() {
            var a = xt();
            return a.$$click = () => U(!T()), o(a, r(et, {
              size: 14
            })), h((_) => {
              var C = !!T(), R = T(), L = l("workspace.selection.more");
              return C !== _.e && a.classList.toggle("is-on", _.e = C), R !== _.t && i(a, "aria-expanded", _.t = R), L !== _.a && i(a, "title", _.a = L), _;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), a;
          }
        }), null), h((a) => {
          var _ = !!j(), C = !!P(), R = P(), L = z(), re = z() ? l("workspace.selection.lockRatioRotated") : l("workspace.selection.lockRatio"), le = l("workspace.selection.angle");
          return _ !== a.e && e.classList.toggle("is-tight", a.e = _), C !== a.t && s.classList.toggle("is-on", a.t = C), R !== a.a && i(s, "aria-pressed", a.a = R), L !== a.o && i(s, "aria-disabled", a.o = L), re !== a.i && i(s, "title", a.i = re), le !== a.n && i(u, "title", a.n = le), a;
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
          return b(() => !!T())() && B() < x.length;
        },
        get children() {
          var e = Rt();
          return o(e, r(X, {
            get each() {
              return x.slice(B());
            },
            children: (t) => (() => {
              var s = Et();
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
  It as SelectionControls,
  It as default
};
