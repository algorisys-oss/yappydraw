import { b0 as U, s as f, aB as a, aL as n, at as s, aG as o, aE as T, aK as _, aT as H, aH as c, as as E, aS as A, b1 as F, b2 as I, b3 as B, b4 as D, b5 as G, b6 as J, b7 as K, b8 as L, b9 as R, ba as q, bb as z, aJ as Q } from "./index-BsapFLGz.js";
import { M } from "./math-number-input-BuWBmm_B.js";
var V = /* @__PURE__ */ c("<button class=pv-each-btn>"), w = /* @__PURE__ */ c("<div class=pv-spacing-title>"), W = /* @__PURE__ */ c("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), k = /* @__PURE__ */ c("<div class=pv-path-grid>"), X = /* @__PURE__ */ c("<div class=pv-each-row><label class=pv-each-field><span class=pv-spacing-title></span><span class=pv-field-input data-testid=pv-path-simplify-tol></span><span class=pv-spacing-unit>"), N = /* @__PURE__ */ c("<div class=pv-spacing-hint>"), Y = /* @__PURE__ */ c('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const Z = ["px", "mm", "in"], [j, ee] = E(10), [C, te] = E(null), se = () => {
  const i = U(() => {
    const t = new Set(f.selection);
    return f.elements.filter((h) => t.has(h.id));
  }), r = () => [...f.selection], v = () => i().filter((t) => t.type === "path"), P = () => i().some((t) => t.type !== "path" && !!F(t)), x = () => P() || v().length > 0, O = () => v().filter((t) => t.pathSubpaths ? t.pathSubpaths.some((h) => !h.closed) : !t.pathClosed).length, S = () => v().some((t) => (t.pathSubpaths?.length ?? 0) > 1), y = () => i().some((t) => t.type === "text"), b = () => {
    const t = f.globalSettings.measurementUnit;
    return t && Z.includes(t) ? t : "px";
  }, m = () => A(1, b()), l = (t, h, e) => (() => {
    var p = V();
    return p.$$click = () => {
      e();
    }, _(p, "data-testid", h), a(p, t), p;
  })();
  return (() => {
    var t = Y(), h = t.firstChild;
    return a(h, () => n("workspace.path.heading")), a(t, s(o, {
      get when() {
        return i().length;
      },
      get fallback() {
        return (() => {
          var e = N();
          return a(e, () => n("workspace.path.empty")), e;
        })();
      },
      get children() {
        return [s(o, {
          get when() {
            return x();
          },
          get children() {
            return [(() => {
              var e = w();
              return a(e, () => n("workspace.path.offset")), e;
            })(), (() => {
              var e = W(), p = e.firstChild, u = p.firstChild, g = u.nextSibling;
              return a(u, s(M, {
                get value() {
                  return Math.round(j() * m() * 1e3) / 1e3;
                },
                step: 1,
                live: !1,
                get title() {
                  return n("workspace.path.offsetHint");
                },
                onCommit: (d) => {
                  Number.isFinite(d) && d !== 0 && ee(d / m());
                }
              })), a(g, b), a(e, () => l(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => I(r(), j())), null), T(() => _(p, "title", n("workspace.path.offsetHint"))), e;
            })(), (() => {
              var e = w();
              return a(e, () => n("workspace.path.commands")), e;
            })(), (() => {
              var e = k();
              return a(e, () => l(n("workspace.path.outlineStroke"), "pv-path-outline", () => B(r())), null), a(e, () => l(n("workspace.path.simplify"), "pv-path-simplify", () => D(r(), {
                tolerance: C() ?? void 0
              })), null), a(e, () => l(n("workspace.path.smooth"), "pv-path-smooth", () => G(r())), null), a(e, s(o, {
                get when() {
                  return O() >= 2;
                },
                get children() {
                  return l(n("workspace.path.join"), "pv-path-join", () => J(r()));
                }
              }), null), a(e, s(o, {
                get when() {
                  return P();
                },
                get children() {
                  return l(n("workspace.path.convert"), "pv-path-convert", () => K(r()));
                }
              }), null), a(e, s(o, {
                get when() {
                  return v().length > 0;
                },
                get children() {
                  return l(n("pathCommands.reverse"), "pv-path-reverse", () => L(r()));
                }
              }), null), e;
            })(), (() => {
              var e = X(), p = e.firstChild, u = p.firstChild, g = u.nextSibling, d = g.nextSibling;
              return a(u, () => n("pathCommands.tolerance")), a(g, s(M, {
                get value() {
                  return H(() => C() === null)() ? void 0 : Math.round(C() * m() * 1e3) / 1e3;
                },
                step: 0.5,
                live: !1,
                get title() {
                  return n("pathCommands.toleranceHint");
                },
                onCommit: ($) => te(Number.isFinite($) && $ > 0 ? $ / m() : null)
              })), a(d, b), T(() => _(p, "title", n("pathCommands.toleranceHint"))), e;
            })()];
          }
        }), s(o, {
          get when() {
            return i().length >= 2 || S();
          },
          get children() {
            return [(() => {
              var e = w();
              return a(e, () => n("workspace.path.compound")), e;
            })(), (() => {
              var e = k();
              return a(e, s(o, {
                get when() {
                  return i().length >= 2;
                },
                get children() {
                  return l(n("workspace.path.makeCompound"), "pv-path-compound", () => R(r()));
                }
              }), null), a(e, s(o, {
                get when() {
                  return S();
                },
                get children() {
                  return l(n("workspace.path.releaseCompound"), "pv-path-release", () => q(r()));
                }
              }), null), e;
            })()];
          }
        }), s(o, {
          get when() {
            return y();
          },
          get children() {
            return [(() => {
              var e = w();
              return a(e, () => n("workspace.path.type")), e;
            })(), (() => {
              var e = k();
              return a(e, () => l(n("workspace.path.createOutlines"), "pv-path-outlines", () => z(r()))), e;
            })()];
          }
        }), s(o, {
          get when() {
            return H(() => !x() && !y())() && i().length < 2;
          },
          get children() {
            var e = N();
            return a(e, () => n("workspace.path.nothing")), e;
          }
        })];
      }
    }), null), t;
  })();
};
Q(["click"]);
export {
  se as PathPanel,
  se as default
};
