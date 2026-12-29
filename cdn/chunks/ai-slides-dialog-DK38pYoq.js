import { aw as b, aA as Se, aB as Ce, bY as ee, ax as s, aF as l, bu as le, aG as ke, bo as xe, aQ as te, aI as $, aK as v, aP as G, aO as ye, bv as ie, aL as g, l as we, b_ as Ee, b$ as Ae, aN as Le } from "./index-9Ko2yRMJ.js";
import { generatePresentation as Pe } from "./slide-generator-BCMjGLmz.js";
import { p as Ie } from "./presentation-DIVDXPCu.js";
import { c as Te } from "./check-CNXSaHlJ.js";
import { l as ae } from "./loader-circle-B6NXBmWv.js";
import { s as De } from "./settings-CUzKOEs7.js";
import { s as ze } from "./sparkles-CqpzWv3I.js";
import { t as Ge } from "./triangle-alert-CrT_6nSY.js";
var Ke = /* @__PURE__ */ g("<div class=ai-slides-generating><span>"), Ne = /* @__PURE__ */ g(`<div class=ai-slides-overlay><div role=dialog aria-modal=true class=ai-slides-modal><div class=ai-slides-header><div class=ai-slides-title><h3>AI Presentation</h3><span class=ai-slides-provider-badge></span></div><button class=close-btn></button></div><div class=ai-slides-body><textarea class=ai-slides-textarea placeholder="Describe the presentation you want...

Examples:
  Startup pitch deck for a food delivery app targeting college students
  Quarterly business review for Q4 2025 with revenue, KPIs, and goals
  Technical architecture overview of a microservices-based e-commerce platform
  Educational lecture on machine learning fundamentals"></textarea></div><div class=ai-slides-options><div class=ai-slides-option-group><label class=ai-slides-label>Style</label><select class=ai-slides-select></select></div><div class=ai-slides-option-group><label class=ai-slides-label>Slides</label><select class=ai-slides-select></select></div><div class=ai-slides-option-group><label class=ai-slides-label>Mode</label><div class=ai-slides-mode-toggle><button title="Single LLM call — fast">Quick</button><button title="2-stage agentic — richer content">Deep</button></div></div><div style=flex:1></div><button class=ai-slides-settings-link><span>AI Settings</span></button></div><div class=ai-slides-footer><span class=ai-slides-hint>Ctrl+Enter to generate</span><div class=ai-slides-footer-buttons><button class=ai-slides-cancel-btn>Cancel</button><button class=ai-slides-generate-btn>`), se = /* @__PURE__ */ g("<option>"), Oe = /* @__PURE__ */ g("<div class=ai-slides-success><span> generated"), Re = /* @__PURE__ */ g("<div class=ai-slides-usage> tokens<span class=ai-slides-usage-detail>(<!> in / <!> out)"), qe = /* @__PURE__ */ g("<div class=ai-slides-error><span>"), Me = /* @__PURE__ */ g("<button class=ai-slides-configure-btn>Configure API Keys"), Qe = /* @__PURE__ */ g("<div class=ai-slides-status>");
const Fe = [{
  value: "auto",
  label: "Auto"
}, {
  value: "corporate",
  label: "Corporate"
}, {
  value: "forest",
  label: "Nature"
}, {
  value: "royal",
  label: "Creative"
}, {
  value: "dark",
  label: "Dark"
}, {
  value: "minimalist",
  label: "Minimal"
}, {
  value: "sunset",
  label: "Warm"
}], Be = [{
  value: 0,
  label: "Auto"
}, {
  value: 6,
  label: "6"
}, {
  value: 8,
  label: "8"
}, {
  value: 10,
  label: "10"
}, {
  value: 12,
  label: "12"
}, {
  value: 15,
  label: "15"
}, {
  value: 20,
  label: "20"
}, {
  value: 30,
  label: "30"
}, {
  value: 50,
  label: "50"
}], Ze = (c) => {
  let w;
  const [E, ne] = b(""), [K, re] = b("auto"), [N, oe] = b(0), [A, O] = b("quick"), [r, R] = b(!1), [de, q] = b(""), [ce, m] = b(null), M = () => E().trim() && !r();
  Se(() => {
    if (c.isOpen) {
      const o = (a) => {
        a.key === "Escape" && !r() && (a.preventDefault(), c.onClose()), (a.ctrlKey || a.metaKey) && a.key === "Enter" && M() && (a.preventDefault(), Q());
      };
      window.addEventListener("keydown", o), Ce(() => window.removeEventListener("keydown", o)), requestAnimationFrame(() => w?.focus()), m(null);
    }
  });
  const Q = async () => {
    const o = E().trim();
    if (!(!o || r())) {
      if (!ee()) {
        m({
          success: !1,
          error: "No API key configured. Please open AI Settings to add one."
        });
        return;
      }
      R(!0), m(null), q("");
      try {
        const a = await Pe(o, {
          style: K(),
          slideCount: N() || void 0,
          clearCanvas: !0,
          mode: A()
        }, (p) => q(p));
        m(a), a.success && setTimeout(() => c.onClose(), 800);
      } catch (a) {
        m({
          success: !1,
          error: a.message
        });
      } finally {
        R(!1);
      }
    }
  }, F = () => {
    c.onClose(), Ae(!0);
  }, ue = () => {
    const o = we();
    return Ee[o.activeProvider];
  };
  return s(v, {
    get when() {
      return c.isOpen;
    },
    get children() {
      var o = Ne(), a = o.firstChild, p = a.firstChild, L = p.firstChild, B = L.firstChild, ve = B.nextSibling, S = L.nextSibling, Y = p.nextSibling, f = Y.firstChild, U = Y.nextSibling, V = U.firstChild, ge = V.firstChild, C = ge.nextSibling, W = V.nextSibling, be = W.firstChild, k = be.nextSibling, j = W.nextSibling, fe = j.firstChild, $e = fe.nextSibling, x = $e.firstChild, P = x.nextSibling, me = j.nextSibling, I = me.nextSibling, he = I.firstChild, T = U.nextSibling, _e = T.firstChild, pe = _e.nextSibling, D = pe.firstChild, z = D.nextSibling;
      o.$$click = (e) => {
        e.target === e.currentTarget && !r() && !window.getSelection()?.toString() && c.onClose();
      }, a.$$click = (e) => e.stopPropagation(), l(L, s(Ie, {
        size: 18
      }), B), l(ve, ue), le(S, "click", c.onClose, !0), l(S, s(ke, {
        size: 20
      })), f.$$input = (e) => ne(e.currentTarget.value);
      var H = w;
      return typeof H == "function" ? xe(H, f) : w = f, te(f, "spellcheck", !1), C.addEventListener("change", (e) => re(e.currentTarget.value)), l(C, () => Fe.map((e) => (() => {
        var t = se();
        return l(t, () => e.label), $(() => t.value = e.value), t;
      })())), k.addEventListener("change", (e) => oe(Number(e.currentTarget.value))), l(k, () => Be.map((e) => (() => {
        var t = se();
        return l(t, () => e.label), $(() => t.value = e.value), t;
      })())), x.$$click = () => O("quick"), P.$$click = () => O("deep"), I.$$click = F, l(I, s(De, {
        size: 13
      }), he), l(a, s(v, {
        get when() {
          return ce();
        },
        children: (e) => (() => {
          var t = Qe();
          return l(t, s(v, {
            get when() {
              return e().success;
            },
            get children() {
              return [(() => {
                var i = Oe(), n = i.firstChild, u = n.firstChild;
                return l(i, s(Te, {
                  size: 14
                }), n), l(n, (() => {
                  var d = G(() => !!e().title);
                  return () => d() ? `"${e().title}"` : "Presentation";
                })(), u), l(n, (() => {
                  var d = G(() => !!e().slideCount);
                  return () => d() ? ` — ${e().slideCount} slides` : "";
                })(), null), l(n, (() => {
                  var d = G(() => !!e().duration);
                  return () => d() ? ` in ${(e().duration / 1e3).toFixed(1)}s` : "";
                })(), null), i;
              })(), s(v, {
                get when() {
                  return e().usage;
                },
                get children() {
                  var i = Re(), n = i.firstChild, u = n.nextSibling, d = u.firstChild, h = d.nextSibling, y = h.nextSibling, _ = y.nextSibling;
                  return _.nextSibling, l(i, () => (e().usage.promptTokens + e().usage.completionTokens).toLocaleString(), n), l(u, () => e().usage.promptTokens.toLocaleString(), h), l(u, () => e().usage.completionTokens.toLocaleString(), _), i;
                }
              })];
            }
          }), null), l(t, s(v, {
            get when() {
              return !e().success;
            },
            get children() {
              return [(() => {
                var i = qe(), n = i.firstChild;
                return l(i, s(Ge, {
                  size: 14
                }), n), l(n, () => e().error), i;
              })(), s(v, {
                get when() {
                  return !ee();
                },
                get children() {
                  var i = Me();
                  return i.$$click = F, i;
                }
              })];
            }
          }), null), t;
        })()
      }), T), l(a, s(v, {
        get when() {
          return r();
        },
        get children() {
          var e = Ke(), t = e.firstChild;
          return l(e, s(ae, {
            size: 16,
            class: "ai-slides-spinner"
          }), t), l(t, () => de() || "Generating slides..."), e;
        }
      }), T), le(D, "click", c.onClose, !0), z.$$click = Q, l(z, s(v, {
        get when() {
          return r();
        },
        get fallback() {
          return [s(ze, {
            size: 14
          }), "Generate Deck"];
        },
        get children() {
          return [s(ae, {
            size: 14,
            class: "ai-slides-spinner"
          }), " Generating..."];
        }
      })), $((e) => {
        var t = ye("common.close"), i = r(), n = r(), u = r(), d = r(), h = `ai-slides-mode-btn ${A() === "quick" ? "active" : ""}`, y = r(), _ = `ai-slides-mode-btn ${A() === "deep" ? "active" : ""}`, J = r(), X = r(), Z = !M();
        return t !== e.e && te(S, "aria-label", e.e = t), i !== e.t && (S.disabled = e.t = i), n !== e.a && (f.disabled = e.a = n), u !== e.o && (C.disabled = e.o = u), d !== e.i && (k.disabled = e.i = d), h !== e.n && ie(x, e.n = h), y !== e.s && (x.disabled = e.s = y), _ !== e.h && ie(P, e.h = _), J !== e.r && (P.disabled = e.r = J), X !== e.d && (D.disabled = e.d = X), Z !== e.l && (z.disabled = e.l = Z), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0,
        n: void 0,
        s: void 0,
        h: void 0,
        r: void 0,
        d: void 0,
        l: void 0
      }), $(() => f.value = E()), $(() => C.value = K()), $(() => k.value = N()), o;
    }
  });
};
Le(["click", "input"]);
export {
  Ze as default
};
