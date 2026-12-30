import { aJ as U, s as w, aq as e, az as n, ai as r, av as l, at as M, aB as k, aA as j, aw as o, ah as O, aC as A, aK as I, aL as E, aM as F, aN as R, aO as q, aP as z, aQ as B, aR as D, aS as K, aT as L, aU as Q, ay as G } from "./index-BfaWHEdm.js";
import { M as N } from "./math-number-input-Dw-ZaRKT.js";
import { e as V } from "./join-style-a9w5kaGh.js";
import { J as W } from "./join-style-picker-DGTLthlH.js";
var X = /* @__PURE__ */ o("<button class=pv-each-btn>"), $ = /* @__PURE__ */ o("<div class=pv-spacing-title>"), Y = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), C = /* @__PURE__ */ o("<div class=pv-path-grid>"), Z = /* @__PURE__ */ o("<div class=pv-each-row><span class=pv-spacing-title>"), tt = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), H = /* @__PURE__ */ o("<div class=pv-spacing-hint>"), et = /* @__PURE__ */ o('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const at = ["px", "mm", "in"], [J, nt] = O(10), [P, rt] = O(null), ot = () => {
  const h = U(() => {
    const a = new Set(w.selection);
    return w.elements.filter((c) => a.has(c.id));
  }), p = () => [...w.selection], v = () => h().filter((a) => a.type === "path"), b = () => h().some((a) => a.type !== "path" && !!I(a)), y = () => b() || v().length > 0, S = () => v().filter((a) => a.pathSubpaths ? a.pathSubpaths.some((c) => !c.closed) : !a.pathClosed).length, x = () => v().some((a) => (a.pathSubpaths?.length ?? 0) > 1), T = () => h().some((a) => a.type === "text"), u = () => {
    const a = w.globalSettings.measurementUnit;
    return a && at.includes(a) ? a : "px";
  }, g = () => A(1, u()), i = (a, c, t) => (() => {
    var s = X();
    return s.$$click = () => {
      t();
    }, k(s, "data-testid", c), e(s, a), s;
  })();
  return (() => {
    var a = et(), c = a.firstChild;
    return e(c, () => n("workspace.path.heading")), e(a, r(l, {
      get when() {
        return h().length;
      },
      get fallback() {
        return (() => {
          var t = H();
          return e(t, () => n("workspace.path.empty")), t;
        })();
      },
      get children() {
        return [r(l, {
          get when() {
            return y();
          },
          get children() {
            return [(() => {
              var t = $();
              return e(t, () => n("workspace.path.offset")), t;
            })(), (() => {
              var t = Y(), s = t.firstChild, d = s.firstChild, f = d.nextSibling;
              return e(d, r(N, {
                get value() {
                  return Math.round(J() * g() * 1e3) / 1e3;
                },
                step: 1,
                live: !1,
                get unit() {
                  return u();
                },
                get title() {
                  return n("workspace.path.offsetHint");
                },
                onCommit: (m) => {
                  Number.isFinite(m) && m !== 0 && nt(m / g());
                }
              })), e(f, u), e(t, () => i(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => E(p(), J())), null), M(() => k(s, "title", n("workspace.path.offsetHint"))), t;
            })(), (() => {
              var t = $();
              return e(t, () => n("workspace.path.commands")), t;
            })(), (() => {
              var t = C();
              return e(t, () => i(n("workspace.path.outlineStroke"), "pv-path-outline", () => F(p())), null), e(t, () => i(n("workspace.path.simplify"), "pv-path-simplify", () => R(p(), {
                tolerance: P() ?? void 0
              })), null), e(t, () => i(n("workspace.path.smooth"), "pv-path-smooth", () => q(p())), null), e(t, r(l, {
                get when() {
                  return S() >= 2;
                },
                get children() {
                  return i(n("workspace.path.join"), "pv-path-join", () => z(p(), V()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return b();
                },
                get children() {
                  return i(n("workspace.path.convert"), "pv-path-convert", () => B(p()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return v().length > 0;
                },
                get children() {
                  return i(n("pathCommands.reverse"), "pv-path-reverse", () => D(p()));
                }
              }), null), t;
            })(), r(l, {
              get when() {
                return S() >= 2;
              },
              get children() {
                var t = Z(), s = t.firstChild;
                return e(s, () => n("pathCommands.joinStyle")), e(t, r(W, {
                  testId: "pv-path-join-style"
                }), null), t;
              }
            }), (() => {
              var t = tt(), s = t.firstChild, d = s.firstChild, f = d.nextSibling, m = f.nextSibling;
              return e(d, () => n("pathCommands.tolerance")), e(f, r(N, {
                get value() {
                  return j(() => P() === null)() ? void 0 : Math.round(P() * g() * 1e3) / 1e3;
                },
                step: 0.5,
                live: !1,
                get unit() {
                  return u();
                },
                get title() {
                  return n("pathCommands.toleranceHint");
                },
                onCommit: (_) => rt(Number.isFinite(_) && _ > 0 ? _ / g() : null)
              })), e(m, u), M(() => k(s, "title", n("pathCommands.toleranceHint"))), t;
            })()];
          }
        }), r(l, {
          get when() {
            return h().length >= 2 || x();
          },
          get children() {
            return [(() => {
              var t = $();
              return e(t, () => n("workspace.path.compound")), t;
            })(), (() => {
              var t = C();
              return e(t, r(l, {
                get when() {
                  return h().length >= 2;
                },
                get children() {
                  return i(n("workspace.path.makeCompound"), "pv-path-compound", () => K(p()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return x();
                },
                get children() {
                  return i(n("workspace.path.releaseCompound"), "pv-path-release", () => L(p()));
                }
              }), null), t;
            })()];
          }
        }), r(l, {
          get when() {
            return T();
          },
          get children() {
            return [(() => {
              var t = $();
              return e(t, () => n("workspace.path.type")), t;
            })(), (() => {
              var t = C();
              return e(t, () => i(n("workspace.path.createOutlines"), "pv-path-outlines", () => Q(p()))), t;
            })()];
          }
        }), r(l, {
          get when() {
            return j(() => !y() && !T())() && h().length < 2;
          },
          get children() {
            var t = H();
            return e(t, () => n("workspace.path.nothing")), t;
          }
        })];
      }
    }), null), a;
  })();
};
G(["click"]);
export {
  ot as PathPanel,
  ot as default
};
