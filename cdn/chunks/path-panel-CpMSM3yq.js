import { aq as O, s as _, aw as t, ax as a, av as r, aD as l, b9 as D, aA as j, aB as b, aU as M, aL as o, an as J, bc as E, bd as F, be as I, bf as U, bg as q, bh as B, bi as L, bj as R, bk as z, bl as G, bm as K, bn as Q, aN as V } from "./index-DWLrgdNT.js";
import { M as H } from "./math-number-input-Dfputmy6.js";
import { J as W, c as X } from "./join-style-picker-CYkRKrVz.js";
var Y = /* @__PURE__ */ o("<button class=pv-each-btn>"), w = /* @__PURE__ */ o("<div class=pv-spacing-title>"), Z = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), k = /* @__PURE__ */ o("<div class=pv-path-grid>"), ee = /* @__PURE__ */ o("<div class=pv-each-row><span class=pv-spacing-title>"), te = /* @__PURE__ */ o("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), N = /* @__PURE__ */ o("<div class=pv-spacing-hint>"), ae = /* @__PURE__ */ o('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const [A, ne] = J(10), [P, re] = J(null), ie = () => {
  const h = O(() => {
    const n = new Set(_.selection);
    return _.elements.filter((c) => n.has(c.id));
  }), p = () => [..._.selection], v = () => h().filter((n) => n.type === "path"), C = () => h().some((n) => n.type !== "path" && !!F(n)), y = () => C() || v().length > 0, S = () => v().filter((n) => n.pathSubpaths ? n.pathSubpaths.some((c) => !c.closed) : !n.pathClosed).length, x = () => v().some((n) => (n.pathSubpaths?.length ?? 0) > 1), T = () => h().some((n) => n.type === "text"), m = D, g = E, i = (n, c, e) => (() => {
    var s = Y();
    return s.$$click = () => {
      e();
    }, b(s, "data-testid", c), t(s, n), s;
  })();
  return (() => {
    var n = ae(), c = n.firstChild;
    return t(c, () => a("workspace.path.heading")), t(n, r(l, {
      get when() {
        return h().length;
      },
      get fallback() {
        return (() => {
          var e = N();
          return t(e, () => a("workspace.path.empty")), e;
        })();
      },
      get children() {
        return [r(l, {
          get when() {
            return y();
          },
          get children() {
            return [(() => {
              var e = w();
              return t(e, () => a("workspace.path.offset")), e;
            })(), (() => {
              var e = Z(), s = e.firstChild, u = s.firstChild, f = u.nextSibling;
              return t(u, r(H, {
                get value() {
                  return Math.round(A() * g() * 1e3) / 1e3;
                },
                step: 1,
                live: !1,
                get unit() {
                  return m();
                },
                get title() {
                  return a("workspace.path.offsetHint");
                },
                onCommit: (d) => {
                  Number.isFinite(d) && d !== 0 && ne(d / g());
                }
              })), t(f, m), t(e, () => i(a("workspace.path.offsetApply"), "pv-path-offset-apply", () => I(p(), A())), null), j(() => b(s, "title", a("workspace.path.offsetHint"))), e;
            })(), (() => {
              var e = w();
              return t(e, () => a("workspace.path.commands")), e;
            })(), (() => {
              var e = k();
              return t(e, () => i(a("workspace.path.outlineStroke"), "pv-path-outline", () => U(p())), null), t(e, () => i(a("workspace.path.simplify"), "pv-path-simplify", () => q(p(), {
                tolerance: P() ?? void 0
              })), null), t(e, () => i(a("workspace.path.smooth"), "pv-path-smooth", () => B(p())), null), t(e, r(l, {
                get when() {
                  return S() >= 2;
                },
                get children() {
                  return i(a("workspace.path.join"), "pv-path-join", () => L(p(), X()));
                }
              }), null), t(e, r(l, {
                get when() {
                  return C();
                },
                get children() {
                  return i(a("workspace.path.convert"), "pv-path-convert", () => R(p()));
                }
              }), null), t(e, r(l, {
                get when() {
                  return v().length > 0;
                },
                get children() {
                  return i(a("pathCommands.reverse"), "pv-path-reverse", () => z(p()));
                }
              }), null), e;
            })(), r(l, {
              get when() {
                return S() >= 2;
              },
              get children() {
                var e = ee(), s = e.firstChild;
                return t(s, () => a("pathCommands.joinStyle")), t(e, r(W, {
                  testId: "pv-path-join-style"
                }), null), e;
              }
            }), (() => {
              var e = te(), s = e.firstChild, u = s.firstChild, f = u.nextSibling, d = f.nextSibling;
              return t(u, () => a("pathCommands.tolerance")), t(f, r(H, {
                get value() {
                  return M(() => P() === null)() ? void 0 : Math.round(P() * g() * 1e3) / 1e3;
                },
                step: 0.5,
                live: !1,
                get unit() {
                  return m();
                },
                get title() {
                  return a("pathCommands.toleranceHint");
                },
                onCommit: ($) => re(Number.isFinite($) && $ > 0 ? $ / g() : null)
              })), t(d, m), j(() => b(s, "title", a("pathCommands.toleranceHint"))), e;
            })()];
          }
        }), r(l, {
          get when() {
            return h().length >= 2 || x();
          },
          get children() {
            return [(() => {
              var e = w();
              return t(e, () => a("workspace.path.compound")), e;
            })(), (() => {
              var e = k();
              return t(e, r(l, {
                get when() {
                  return h().length >= 2;
                },
                get children() {
                  return i(a("workspace.path.makeCompound"), "pv-path-compound", () => G(p()));
                }
              }), null), t(e, r(l, {
                get when() {
                  return x();
                },
                get children() {
                  return i(a("workspace.path.releaseCompound"), "pv-path-release", () => K(p()));
                }
              }), null), e;
            })()];
          }
        }), r(l, {
          get when() {
            return T();
          },
          get children() {
            return [(() => {
              var e = w();
              return t(e, () => a("workspace.path.type")), e;
            })(), (() => {
              var e = k();
              return t(e, () => i(a("workspace.path.createOutlines"), "pv-path-outlines", () => Q(p()))), e;
            })()];
          }
        }), r(l, {
          get when() {
            return M(() => !y() && !T())() && h().length < 2;
          },
          get children() {
            var e = N();
            return t(e, () => a("workspace.path.nothing")), e;
          }
        })];
      }
    }), null), n;
  })();
};
V(["click"]);
export {
  ie as PathPanel,
  ie as default
};
