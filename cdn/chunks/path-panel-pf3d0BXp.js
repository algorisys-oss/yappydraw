import { b3 as E, s as f, aE as t, aN as n, aw as s, aJ as l, aH as M, aP as _, aO as j, aK as o, av as O, aQ as I, b4 as U, b5 as A, b6 as F, b7 as D, b8 as K, b9 as Q, ba as R, bb as q, bc as z, bd as B, be as G, aM as L } from "./index-CrkNdHd4.js";
import { M as H } from "./math-number-input-BD9KSRlG.js";
import { e as V } from "./join-style-BDXOjbuh.js";
import { J as W } from "./join-style-picker-zwwGLMLx.js";
var X = /* @__PURE__ */ o("<button class=pv-each-btn>"), w = /* @__PURE__ */ o("<div class=pv-spacing-title>"), Y = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), k = /* @__PURE__ */ o("<div class=pv-path-grid>"), Z = /* @__PURE__ */ o("<div class=pv-each-row><span class=pv-spacing-title>"), ee = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), N = /* @__PURE__ */ o("<div class=pv-spacing-hint>"), te = /* @__PURE__ */ o('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const ae = ["px", "mm", "in"], [J, ne] = O(10), [C, se] = O(null), oe = () => {
  const h = E(() => {
    const a = new Set(f.selection);
    return f.elements.filter((c) => a.has(c.id));
  }), p = () => [...f.selection], m = () => h().filter((a) => a.type === "path"), P = () => h().some((a) => a.type !== "path" && !!U(a)), y = () => P() || m().length > 0, S = () => m().filter((a) => a.pathSubpaths ? a.pathSubpaths.some((c) => !c.closed) : !a.pathClosed).length, x = () => m().some((a) => (a.pathSubpaths?.length ?? 0) > 1), T = () => h().some((a) => a.type === "text"), $ = () => {
    const a = f.globalSettings.measurementUnit;
    return a && ae.includes(a) ? a : "px";
  }, v = () => I(1, $()), i = (a, c, e) => (() => {
    var r = X();
    return r.$$click = () => {
      e();
    }, _(r, "data-testid", c), t(r, a), r;
  })();
  return (() => {
    var a = te(), c = a.firstChild;
    return t(c, () => n("workspace.path.heading")), t(a, s(l, {
      get when() {
        return h().length;
      },
      get fallback() {
        return (() => {
          var e = N();
          return t(e, () => n("workspace.path.empty")), e;
        })();
      },
      get children() {
        return [s(l, {
          get when() {
            return y();
          },
          get children() {
            return [(() => {
              var e = w();
              return t(e, () => n("workspace.path.offset")), e;
            })(), (() => {
              var e = Y(), r = e.firstChild, u = r.firstChild, g = u.nextSibling;
              return t(u, s(H, {
                get value() {
                  return Math.round(J() * v() * 1e3) / 1e3;
                },
                step: 1,
                live: !1,
                get title() {
                  return n("workspace.path.offsetHint");
                },
                onCommit: (d) => {
                  Number.isFinite(d) && d !== 0 && ne(d / v());
                }
              })), t(g, $), t(e, () => i(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => A(p(), J())), null), M(() => _(r, "title", n("workspace.path.offsetHint"))), e;
            })(), (() => {
              var e = w();
              return t(e, () => n("workspace.path.commands")), e;
            })(), (() => {
              var e = k();
              return t(e, () => i(n("workspace.path.outlineStroke"), "pv-path-outline", () => F(p())), null), t(e, () => i(n("workspace.path.simplify"), "pv-path-simplify", () => D(p(), {
                tolerance: C() ?? void 0
              })), null), t(e, () => i(n("workspace.path.smooth"), "pv-path-smooth", () => K(p())), null), t(e, s(l, {
                get when() {
                  return S() >= 2;
                },
                get children() {
                  return i(n("workspace.path.join"), "pv-path-join", () => Q(p(), V()));
                }
              }), null), t(e, s(l, {
                get when() {
                  return P();
                },
                get children() {
                  return i(n("workspace.path.convert"), "pv-path-convert", () => R(p()));
                }
              }), null), t(e, s(l, {
                get when() {
                  return m().length > 0;
                },
                get children() {
                  return i(n("pathCommands.reverse"), "pv-path-reverse", () => q(p()));
                }
              }), null), e;
            })(), s(l, {
              get when() {
                return S() >= 2;
              },
              get children() {
                var e = Z(), r = e.firstChild;
                return t(r, () => n("pathCommands.joinStyle")), t(e, s(W, {
                  testId: "pv-path-join-style"
                }), null), e;
              }
            }), (() => {
              var e = ee(), r = e.firstChild, u = r.firstChild, g = u.nextSibling, d = g.nextSibling;
              return t(u, () => n("pathCommands.tolerance")), t(g, s(H, {
                get value() {
                  return j(() => C() === null)() ? void 0 : Math.round(C() * v() * 1e3) / 1e3;
                },
                step: 0.5,
                live: !1,
                get title() {
                  return n("pathCommands.toleranceHint");
                },
                onCommit: (b) => se(Number.isFinite(b) && b > 0 ? b / v() : null)
              })), t(d, $), M(() => _(r, "title", n("pathCommands.toleranceHint"))), e;
            })()];
          }
        }), s(l, {
          get when() {
            return h().length >= 2 || x();
          },
          get children() {
            return [(() => {
              var e = w();
              return t(e, () => n("workspace.path.compound")), e;
            })(), (() => {
              var e = k();
              return t(e, s(l, {
                get when() {
                  return h().length >= 2;
                },
                get children() {
                  return i(n("workspace.path.makeCompound"), "pv-path-compound", () => z(p()));
                }
              }), null), t(e, s(l, {
                get when() {
                  return x();
                },
                get children() {
                  return i(n("workspace.path.releaseCompound"), "pv-path-release", () => B(p()));
                }
              }), null), e;
            })()];
          }
        }), s(l, {
          get when() {
            return T();
          },
          get children() {
            return [(() => {
              var e = w();
              return t(e, () => n("workspace.path.type")), e;
            })(), (() => {
              var e = k();
              return t(e, () => i(n("workspace.path.createOutlines"), "pv-path-outlines", () => G(p()))), e;
            })()];
          }
        }), s(l, {
          get when() {
            return j(() => !y() && !T())() && h().length < 2;
          },
          get children() {
            var e = N();
            return t(e, () => n("workspace.path.nothing")), e;
          }
        })];
      }
    }), null), a;
  })();
};
L(["click"]);
export {
  oe as PathPanel,
  oe as default
};
