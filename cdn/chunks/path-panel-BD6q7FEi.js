import { aZ as M, s as u, aB as a, aL as n, at as s, aG as l, aE as j, aK as S, aT as E, aH as c, as as H, aS as N, a_ as O, a$ as U, b0 as A, b1 as I, b2 as B, b3 as F, b4 as G, b5 as J, b6 as K, b7 as L, aJ as R } from "./index-CP_YNGrL.js";
import { M as Z } from "./math-number-input-CoSPnev0.js";
var q = /* @__PURE__ */ c("<button class=pv-each-btn>"), d = /* @__PURE__ */ c("<div class=pv-spacing-title>"), z = /* @__PURE__ */ c("<div class=pv-each-row><label class=pv-each-field><span class=pv-field-input data-testid=pv-path-offset></span><span class=pv-spacing-unit>"), g = /* @__PURE__ */ c("<div class=pv-path-grid>"), x = /* @__PURE__ */ c("<div class=pv-spacing-hint>"), D = /* @__PURE__ */ c('<div class="pv-each pv-path"data-testid=pv-path><div class=pv-path-heading>');
const Q = ["px", "mm", "in"], [y, V] = H(10), Y = () => {
  const o = M(() => {
    const e = new Set(u.selection);
    return u.elements.filter((h) => e.has(h.id));
  }), r = () => [...u.selection], v = () => o().filter((e) => e.type === "path"), f = () => o().some((e) => e.type !== "path" && !!O(e)), w = () => f() || v().length > 0, C = () => v().filter((e) => e.pathSubpaths ? e.pathSubpaths.some((h) => !h.closed) : !e.pathClosed).length, k = () => v().some((e) => (e.pathSubpaths?.length ?? 0) > 1), $ = () => o().some((e) => e.type === "text"), _ = () => {
    const e = u.globalSettings.measurementUnit;
    return e && Q.includes(e) ? e : "px";
  }, b = () => N(1, _()), p = (e, h, t) => (() => {
    var i = q();
    return i.$$click = () => {
      t();
    }, S(i, "data-testid", h), a(i, e), i;
  })();
  return (() => {
    var e = D(), h = e.firstChild;
    return a(h, () => n("workspace.path.heading")), a(e, s(l, {
      get when() {
        return o().length;
      },
      get fallback() {
        return (() => {
          var t = x();
          return a(t, () => n("workspace.path.empty")), t;
        })();
      },
      get children() {
        return [s(l, {
          get when() {
            return w();
          },
          get children() {
            return [(() => {
              var t = d();
              return a(t, () => n("workspace.path.offset")), t;
            })(), (() => {
              var t = z(), i = t.firstChild, P = i.firstChild, T = P.nextSibling;
              return a(P, s(Z, {
                get value() {
                  return Math.round(y() * b() * 1e3) / 1e3;
                },
                step: 1,
                live: !1,
                get title() {
                  return n("workspace.path.offsetHint");
                },
                onCommit: (m) => {
                  Number.isFinite(m) && m !== 0 && V(m / b());
                }
              })), a(T, _), a(t, () => p(n("workspace.path.offsetApply"), "pv-path-offset-apply", () => U(r(), y())), null), j(() => S(i, "title", n("workspace.path.offsetHint"))), t;
            })(), (() => {
              var t = d();
              return a(t, () => n("workspace.path.commands")), t;
            })(), (() => {
              var t = g();
              return a(t, () => p(n("workspace.path.outlineStroke"), "pv-path-outline", () => A(r())), null), a(t, () => p(n("workspace.path.simplify"), "pv-path-simplify", () => I(r())), null), a(t, () => p(n("workspace.path.smooth"), "pv-path-smooth", () => B(r())), null), a(t, s(l, {
                get when() {
                  return C() >= 2;
                },
                get children() {
                  return p(n("workspace.path.join"), "pv-path-join", () => F(r()));
                }
              }), null), a(t, s(l, {
                get when() {
                  return f();
                },
                get children() {
                  return p(n("workspace.path.convert"), "pv-path-convert", () => G(r()));
                }
              }), null), t;
            })()];
          }
        }), s(l, {
          get when() {
            return o().length >= 2 || k();
          },
          get children() {
            return [(() => {
              var t = d();
              return a(t, () => n("workspace.path.compound")), t;
            })(), (() => {
              var t = g();
              return a(t, s(l, {
                get when() {
                  return o().length >= 2;
                },
                get children() {
                  return p(n("workspace.path.makeCompound"), "pv-path-compound", () => J(r()));
                }
              }), null), a(t, s(l, {
                get when() {
                  return k();
                },
                get children() {
                  return p(n("workspace.path.releaseCompound"), "pv-path-release", () => K(r()));
                }
              }), null), t;
            })()];
          }
        }), s(l, {
          get when() {
            return $();
          },
          get children() {
            return [(() => {
              var t = d();
              return a(t, () => n("workspace.path.type")), t;
            })(), (() => {
              var t = g();
              return a(t, () => p(n("workspace.path.createOutlines"), "pv-path-outlines", () => L(r()))), t;
            })()];
          }
        }), s(l, {
          get when() {
            return E(() => !w() && !$())() && o().length < 2;
          },
          get children() {
            var t = x();
            return a(t, () => n("workspace.path.nothing")), t;
          }
        })];
      }
    }), null), e;
  })();
};
R(["click"]);
export {
  Y as PathPanel,
  Y as default
};
