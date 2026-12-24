import { aX as E, s as w, aE as e, aN as n, aw as r, aJ as l, aH as M, aP as k, aO as j, aK as o, av as O, aQ as I, aY as U, aZ as A, a_ as F, a$ as D, b0 as K, b1 as Q, b2 as R, b3 as X, b4 as Y, b5 as Z, b6 as q, aM as z } from "./index-boOrwe7h.js";
import { M as H } from "./math-number-input-DqV8-7Ye.js";
import { e as B } from "./join-style-C6f1Wx4i.js";
import { J as G } from "./join-style-picker-DVCYV7On.js";
var L = /* @__PURE__ */ o("<button class=pv-each-btn>"), $ = /* @__PURE__ */ o("<div class=pv-spacing-title>"), V = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), b = /* @__PURE__ */ o("<div class=pv-path-grid>"), W = /* @__PURE__ */ o("<div class=pv-each-row><span class=pv-spacing-title>"), tt = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), N = /* @__PURE__ */ o("<div class=pv-spacing-hint>"), et = /* @__PURE__ */ o('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const at = ["px", "mm", "in"], [J, nt] = O(10), [C, rt] = O(null), ot = () => {
  const h = E(() => {
    const a = new Set(w.selection);
    return w.elements.filter((c) => a.has(c.id));
  }), p = () => [...w.selection], v = () => h().filter((a) => a.type === "path"), P = () => h().some((a) => a.type !== "path" && !!U(a)), y = () => P() || v().length > 0, S = () => v().filter((a) => a.pathSubpaths ? a.pathSubpaths.some((c) => !c.closed) : !a.pathClosed).length, x = () => v().some((a) => (a.pathSubpaths?.length ?? 0) > 1), T = () => h().some((a) => a.type === "text"), u = () => {
    const a = w.globalSettings.measurementUnit;
    return a && at.includes(a) ? a : "px";
  }, g = () => I(1, u()), i = (a, c, t) => (() => {
    var s = L();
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
          var t = N();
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
              var t = V(), s = t.firstChild, d = s.firstChild, f = d.nextSibling;
              return e(d, r(H, {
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
              })), e(f, u), e(t, () => i(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => A(p(), J())), null), M(() => k(s, "title", n("workspace.path.offsetHint"))), t;
            })(), (() => {
              var t = $();
              return e(t, () => n("workspace.path.commands")), t;
            })(), (() => {
              var t = b();
              return e(t, () => i(n("workspace.path.outlineStroke"), "pv-path-outline", () => F(p())), null), e(t, () => i(n("workspace.path.simplify"), "pv-path-simplify", () => D(p(), {
                tolerance: C() ?? void 0
              })), null), e(t, () => i(n("workspace.path.smooth"), "pv-path-smooth", () => K(p())), null), e(t, r(l, {
                get when() {
                  return S() >= 2;
                },
                get children() {
                  return i(n("workspace.path.join"), "pv-path-join", () => Q(p(), B()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return P();
                },
                get children() {
                  return i(n("workspace.path.convert"), "pv-path-convert", () => R(p()));
                }
              }), null), e(t, r(l, {
                get when() {
                  return v().length > 0;
                },
                get children() {
                  return i(n("pathCommands.reverse"), "pv-path-reverse", () => X(p()));
                }
              }), null), t;
            })(), r(l, {
              get when() {
                return S() >= 2;
              },
              get children() {
                var t = W(), s = t.firstChild;
                return e(s, () => n("pathCommands.joinStyle")), e(t, r(G, {
                  testId: "pv-path-join-style"
                }), null), t;
              }
            }), (() => {
              var t = tt(), s = t.firstChild, d = s.firstChild, f = d.nextSibling, m = f.nextSibling;
              return e(d, () => n("pathCommands.tolerance")), e(f, r(H, {
                get value() {
                  return j(() => C() === null)() ? void 0 : Math.round(C() * g() * 1e3) / 1e3;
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
              var t = b();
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
              var t = b();
              return e(t, () => i(n("workspace.path.createOutlines"), "pv-path-outlines", () => q(p()))), t;
            })()];
          }
        }), r(l, {
          get when() {
            return j(() => !y() && !T())() && h().length < 2;
          },
          get children() {
            var t = N();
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
