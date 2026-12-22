import { b0 as I, s as f, aB as e, aK as n, at as s, aG as l, aE as M, aM as _, aL as j, aH as o, as as E, aN as O, b1 as U, b2 as A, b3 as F, b4 as B, b5 as D, b6 as G, b7 as K, b8 as L, b9 as R, ba as q, bb as z, aJ as Q } from "./index-D6jHPQov.js";
import { M as H } from "./math-number-input-D98dE-NU.js";
import { e as V } from "./join-style-DzX9Vxf8.js";
import { J as W } from "./join-style-picker-C0YPnp57.js";
var X = /* @__PURE__ */ o("<button class=pv-each-btn>"), w = /* @__PURE__ */ o("<div class=pv-spacing-title>"), Y = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), k = /* @__PURE__ */ o("<div class=pv-path-grid>"), Z = /* @__PURE__ */ o("<div class=pv-each-row><span class=pv-spacing-title>"), tt = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), N = /* @__PURE__ */ o("<div class=pv-spacing-hint>"), et = /* @__PURE__ */ o('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const at = ["px", "mm", "in"], [J, nt] = E(10), [C, st] = E(null), ot = () => {
  const h = I(() => {
    const a = new Set(f.selection);
    return f.elements.filter((c) => a.has(c.id));
  }), p = () => [...f.selection], m = () => h().filter((a) => a.type === "path"), P = () => h().some((a) => a.type !== "path" && !!U(a)), y = () => P() || m().length > 0, S = () => m().filter((a) => a.pathSubpaths ? a.pathSubpaths.some((c) => !c.closed) : !a.pathClosed).length, x = () => m().some((a) => (a.pathSubpaths?.length ?? 0) > 1), T = () => h().some((a) => a.type === "text"), $ = () => {
    const a = f.globalSettings.measurementUnit;
    return a && at.includes(a) ? a : "px";
  }, v = () => O(1, $()), i = (a, c, t) => (() => {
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
              var t = w();
              return e(t, () => n("workspace.path.offset")), t;
            })(), (() => {
              var t = Y(), r = t.firstChild, u = r.firstChild, g = u.nextSibling;
              return e(u, s(H, {
                get value() {
                  return Math.round(J() * v() * 1e3) / 1e3;
                },
                step: 1,
                live: !1,
                get title() {
                  return n("workspace.path.offsetHint");
                },
                onCommit: (d) => {
                  Number.isFinite(d) && d !== 0 && nt(d / v());
                }
              })), e(g, $), e(t, () => i(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => A(p(), J())), null), M(() => _(r, "title", n("workspace.path.offsetHint"))), t;
            })(), (() => {
              var t = w();
              return e(t, () => n("workspace.path.commands")), t;
            })(), (() => {
              var t = k();
              return e(t, () => i(n("workspace.path.outlineStroke"), "pv-path-outline", () => F(p())), null), e(t, () => i(n("workspace.path.simplify"), "pv-path-simplify", () => B(p(), {
                tolerance: C() ?? void 0
              })), null), e(t, () => i(n("workspace.path.smooth"), "pv-path-smooth", () => D(p())), null), e(t, s(l, {
                get when() {
                  return S() >= 2;
                },
                get children() {
                  return i(n("workspace.path.join"), "pv-path-join", () => G(p(), V()));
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
                  return m().length > 0;
                },
                get children() {
                  return i(n("pathCommands.reverse"), "pv-path-reverse", () => L(p()));
                }
              }), null), t;
            })(), s(l, {
              get when() {
                return S() >= 2;
              },
              get children() {
                var t = Z(), r = t.firstChild;
                return e(r, () => n("pathCommands.joinStyle")), e(t, s(W, {
                  testId: "pv-path-join-style"
                }), null), t;
              }
            }), (() => {
              var t = tt(), r = t.firstChild, u = r.firstChild, g = u.nextSibling, d = g.nextSibling;
              return e(u, () => n("pathCommands.tolerance")), e(g, s(H, {
                get value() {
                  return j(() => C() === null)() ? void 0 : Math.round(C() * v() * 1e3) / 1e3;
                },
                step: 0.5,
                live: !1,
                get title() {
                  return n("pathCommands.toleranceHint");
                },
                onCommit: (b) => st(Number.isFinite(b) && b > 0 ? b / v() : null)
              })), e(d, $), M(() => _(r, "title", n("pathCommands.toleranceHint"))), t;
            })()];
          }
        }), s(l, {
          get when() {
            return h().length >= 2 || x();
          },
          get children() {
            return [(() => {
              var t = w();
              return e(t, () => n("workspace.path.compound")), t;
            })(), (() => {
              var t = k();
              return e(t, s(l, {
                get when() {
                  return h().length >= 2;
                },
                get children() {
                  return i(n("workspace.path.makeCompound"), "pv-path-compound", () => R(p()));
                }
              }), null), e(t, s(l, {
                get when() {
                  return x();
                },
                get children() {
                  return i(n("workspace.path.releaseCompound"), "pv-path-release", () => q(p()));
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
              var t = w();
              return e(t, () => n("workspace.path.type")), t;
            })(), (() => {
              var t = k();
              return e(t, () => i(n("workspace.path.createOutlines"), "pv-path-outlines", () => z(p()))), t;
            })()];
          }
        }), s(l, {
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
Q(["click"]);
export {
  ot as PathPanel,
  ot as default
};
