import { aY as F, s as w, aF as e, aO as n, ax as r, aK as l, aI as j, aQ as b, aP as M, aL as o, aw as O, aR as J, aZ as U, a_ as A, a$ as E, b0 as R, b1 as D, b2 as K, b3 as L, b4 as Q, b5 as Y, b6 as Z, b7 as q, aN as z } from "./index-9Ko2yRMJ.js";
import { M as N } from "./math-number-input-BJ15k6-Y.js";
import { e as B } from "./join-style-BGqqPWYp.js";
import { J as G } from "./join-style-picker-D8fJc_Pa.js";
var V = /* @__PURE__ */ o("<button class=pv-each-btn>"), $ = /* @__PURE__ */ o("<div class=pv-spacing-title>"), W = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), k = /* @__PURE__ */ o("<div class=pv-path-grid>"), X = /* @__PURE__ */ o("<div class=pv-each-row><span class=pv-spacing-title>"), tt = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), H = /* @__PURE__ */ o("<div class=pv-spacing-hint>"), et = /* @__PURE__ */ o('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const at = ["px", "mm", "in"], [I, nt] = O(10), [C, rt] = O(null), ot = () => {
  const h = F(() => {
    const a = new Set(w.selection);
    return w.elements.filter((c) => a.has(c.id));
  }), p = () => [...w.selection], v = () => h().filter((a) => a.type === "path"), P = () => h().some((a) => a.type !== "path" && !!U(a)), y = () => P() || v().length > 0, S = () => v().filter((a) => a.pathSubpaths ? a.pathSubpaths.some((c) => !c.closed) : !a.pathClosed).length, x = () => v().some((a) => (a.pathSubpaths?.length ?? 0) > 1), T = () => h().some((a) => a.type === "text"), u = () => {
    const a = w.globalSettings.measurementUnit;
    return a && at.includes(a) ? a : "px";
  }, g = () => J(1, u()), i = (a, c, t) => (() => {
    var s = V();
    return s.$$click = () => {
      t();
    }, b(s, "data-testid", c), e(s, a), s;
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
              var t = W(), s = t.firstChild, d = s.firstChild, f = d.nextSibling;
              return e(d, r(N, {
                get value() {
                  return Math.round(I() * g() * 1e3) / 1e3;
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
              })), e(f, u), e(t, () => i(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => A(p(), I())), null), j(() => b(s, "title", n("workspace.path.offsetHint"))), t;
            })(), (() => {
              var t = $();
              return e(t, () => n("workspace.path.commands")), t;
            })(), (() => {
              var t = k();
              return e(t, () => i(n("workspace.path.outlineStroke"), "pv-path-outline", () => E(p())), null), e(t, () => i(n("workspace.path.simplify"), "pv-path-simplify", () => R(p(), {
                tolerance: C() ?? void 0
              })), null), e(t, () => i(n("workspace.path.smooth"), "pv-path-smooth", () => D(p())), null), e(t, r(l, {
                get when() {
                  return S() >= 2;
                },
                get children() {
                  return i(n("workspace.path.join"), "pv-path-join", () => K(p(), B()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return P();
                },
                get children() {
                  return i(n("workspace.path.convert"), "pv-path-convert", () => L(p()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return v().length > 0;
                },
                get children() {
                  return i(n("pathCommands.reverse"), "pv-path-reverse", () => Q(p()));
                }
              }), null), t;
            })(), r(l, {
              get when() {
                return S() >= 2;
              },
              get children() {
                var t = X(), s = t.firstChild;
                return e(s, () => n("pathCommands.joinStyle")), e(t, r(G, {
                  testId: "pv-path-join-style"
                }), null), t;
              }
            }), (() => {
              var t = tt(), s = t.firstChild, d = s.firstChild, f = d.nextSibling, m = f.nextSibling;
              return e(d, () => n("pathCommands.tolerance")), e(f, r(N, {
                get value() {
                  return M(() => C() === null)() ? void 0 : Math.round(C() * g() * 1e3) / 1e3;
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
              })), e(m, u), j(() => b(s, "title", n("pathCommands.toleranceHint"))), t;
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
              var t = k();
              return e(t, r(l, {
                get when() {
                  return h().length >= 2;
                },
                get children() {
                  return i(n("workspace.path.makeCompound"), "pv-path-compound", () => Y(p()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return x();
                },
                get children() {
                  return i(n("workspace.path.releaseCompound"), "pv-path-release", () => Z(p()));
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
              var t = k();
              return e(t, () => i(n("workspace.path.createOutlines"), "pv-path-outlines", () => q(p()))), t;
            })()];
          }
        }), r(l, {
          get when() {
            return M(() => !y() && !T())() && h().length < 2;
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
z(["click"]);
export {
  ot as PathPanel,
  ot as default
};
