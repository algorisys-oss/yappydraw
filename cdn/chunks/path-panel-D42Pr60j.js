import { ag as O, s as w, am as e, an as n, al as s, at as l, aq as j, ar as _, aK as M, aB as o, ad as J, b0 as U, b1 as A, b2 as D, b3 as E, b4 as F, b5 as q, b6 as B, b7 as K, b8 as R, b9 as z, ba as G, bb as L, aD as Q } from "./index-PnkwBRZZ.js";
import { M as H } from "./math-number-input-C2dTRWqF.js";
import { J as V, c as W } from "./join-style-picker-2XiGVotK.js";
var X = /* @__PURE__ */ o("<button class=pv-each-btn>"), $ = /* @__PURE__ */ o("<div class=pv-spacing-title>"), Y = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), k = /* @__PURE__ */ o("<div class=pv-path-grid>"), Z = /* @__PURE__ */ o("<div class=pv-each-row><span class=pv-spacing-title>"), tt = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), N = /* @__PURE__ */ o("<div class=pv-spacing-hint>"), et = /* @__PURE__ */ o('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const at = ["px", "mm", "in"], [I, nt] = J(10), [C, st] = J(null), it = () => {
  const h = O(() => {
    const a = new Set(w.selection);
    return w.elements.filter((c) => a.has(c.id));
  }), p = () => [...w.selection], v = () => h().filter((a) => a.type === "path"), P = () => h().some((a) => a.type !== "path" && !!A(a)), y = () => P() || v().length > 0, S = () => v().filter((a) => a.pathSubpaths ? a.pathSubpaths.some((c) => !c.closed) : !a.pathClosed).length, x = () => v().some((a) => (a.pathSubpaths?.length ?? 0) > 1), T = () => h().some((a) => a.type === "text"), u = () => {
    const a = w.globalSettings.measurementUnit;
    return a && at.includes(a) ? a : "px";
  }, g = () => U(1, u()), i = (a, c, t) => (() => {
    var r = X();
    return r.$$click = () => {
      t();
    }, _(r, "data-testid", c), e(r, a), r;
  })();
  return (() => {
    var a = et(), c = a.firstChild;
    return e(c, () => n("workspace.path.heading")), e(a, s(l, {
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
        return [s(l, {
          get when() {
            return y();
          },
          get children() {
            return [(() => {
              var t = $();
              return e(t, () => n("workspace.path.offset")), t;
            })(), (() => {
              var t = Y(), r = t.firstChild, d = r.firstChild, f = d.nextSibling;
              return e(d, s(H, {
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
              })), e(f, u), e(t, () => i(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => D(p(), I())), null), j(() => _(r, "title", n("workspace.path.offsetHint"))), t;
            })(), (() => {
              var t = $();
              return e(t, () => n("workspace.path.commands")), t;
            })(), (() => {
              var t = k();
              return e(t, () => i(n("workspace.path.outlineStroke"), "pv-path-outline", () => E(p())), null), e(t, () => i(n("workspace.path.simplify"), "pv-path-simplify", () => F(p(), {
                tolerance: C() ?? void 0
              })), null), e(t, () => i(n("workspace.path.smooth"), "pv-path-smooth", () => q(p())), null), e(t, s(l, {
                get when() {
                  return S() >= 2;
                },
                get children() {
                  return i(n("workspace.path.join"), "pv-path-join", () => B(p(), W()));
                }
              }), null), e(t, s(l, {
                get when() {
                  return P();
                },
                get children() {
                  return i(n("workspace.path.convert"), "pv-path-convert", () => K(p()));
                }
              }), null), e(t, s(l, {
                get when() {
                  return v().length > 0;
                },
                get children() {
                  return i(n("pathCommands.reverse"), "pv-path-reverse", () => R(p()));
                }
              }), null), t;
            })(), s(l, {
              get when() {
                return S() >= 2;
              },
              get children() {
                var t = Z(), r = t.firstChild;
                return e(r, () => n("pathCommands.joinStyle")), e(t, s(V, {
                  testId: "pv-path-join-style"
                }), null), t;
              }
            }), (() => {
              var t = tt(), r = t.firstChild, d = r.firstChild, f = d.nextSibling, m = f.nextSibling;
              return e(d, () => n("pathCommands.tolerance")), e(f, s(H, {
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
                onCommit: (b) => st(Number.isFinite(b) && b > 0 ? b / g() : null)
              })), e(m, u), j(() => _(r, "title", n("pathCommands.toleranceHint"))), t;
            })()];
          }
        }), s(l, {
          get when() {
            return h().length >= 2 || x();
          },
          get children() {
            return [(() => {
              var t = $();
              return e(t, () => n("workspace.path.compound")), t;
            })(), (() => {
              var t = k();
              return e(t, s(l, {
                get when() {
                  return h().length >= 2;
                },
                get children() {
                  return i(n("workspace.path.makeCompound"), "pv-path-compound", () => z(p()));
                }
              }), null), e(t, s(l, {
                get when() {
                  return x();
                },
                get children() {
                  return i(n("workspace.path.releaseCompound"), "pv-path-release", () => G(p()));
                }
              }), null), t;
            })()];
          }
        }), s(l, {
          get when() {
            return T();
          },
          get children() {
            return [(() => {
              var t = $();
              return e(t, () => n("workspace.path.type")), t;
            })(), (() => {
              var t = k();
              return e(t, () => i(n("workspace.path.createOutlines"), "pv-path-outlines", () => L(p()))), t;
            })()];
          }
        }), s(l, {
          get when() {
            return M(() => !y() && !T())() && h().length < 2;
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
Q(["click"]);
export {
  it as PathPanel,
  it as default
};
