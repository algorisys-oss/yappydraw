import { ah as b, al as Se, am as Ce, b_ as ee, bG as ke, ai as s, aq as l, bg as le, ar as xe, ba as ye, aB as te, at as $, av as v, aA as G, az as we, bh as ae, aw as g, l as Ee, c0 as Ae, c1 as Le, ay as Pe } from "./index-B248R4jZ.js";
import { generatePresentation as Te } from "./slide-generator-BfrDmHfW.js";
import { p as Ie } from "./presentation-A-TqbeyB.js";
import { c as De } from "./check-D7OpPbRQ.js";
import { l as ie } from "./loader-circle-CzPOZTaU.js";
import { s as ze } from "./settings-BcF8nk6t.js";
import { s as Ge } from "./sparkles-CbzHKUhE.js";
import { t as Ke } from "./triangle-alert-BuYytJPx.js";
var Re = /* @__PURE__ */ g("<div class=ai-slides-generating><span>"), qe = /* @__PURE__ */ g(`<div class=ai-slides-overlay><div role=dialog aria-modal=true class=ai-slides-modal><div class=ai-slides-header><div class=ai-slides-title><h3>AI Presentation</h3><span class=ai-slides-provider-badge></span></div><button class=close-btn></button></div><div class=ai-slides-body><textarea class=ai-slides-textarea placeholder="Describe the presentation you want...

Examples:
  Startup pitch deck for a food delivery app targeting college students
  Quarterly business review for Q4 2025 with revenue, KPIs, and goals
  Technical architecture overview of a microservices-based e-commerce platform
  Educational lecture on machine learning fundamentals"></textarea></div><div class=ai-slides-options><div class=ai-slides-option-group><label class=ai-slides-label>Style</label><select class=ai-slides-select></select></div><div class=ai-slides-option-group><label class=ai-slides-label>Slides</label><select class=ai-slides-select></select></div><div class=ai-slides-option-group><label class=ai-slides-label>Mode</label><div class=ai-slides-mode-toggle><button title="Single LLM call — fast">Quick</button><button title="2-stage agentic — richer content">Deep</button></div></div><div style=flex:1></div><button class=ai-slides-settings-link><span>AI Settings</span></button></div><div class=ai-slides-footer><span class=ai-slides-hint>Ctrl+Enter to generate</span><div class=ai-slides-footer-buttons><button class=ai-slides-cancel-btn>Cancel</button><button class=ai-slides-generate-btn>`), se = /* @__PURE__ */ g("<option>"), Ne = /* @__PURE__ */ g("<div class=ai-slides-success><span> generated"), Me = /* @__PURE__ */ g("<div class=ai-slides-usage> tokens<span class=ai-slides-usage-detail>(<!> in / <!> out)"), Oe = /* @__PURE__ */ g("<div class=ai-slides-error><span>"), Qe = /* @__PURE__ */ g("<button class=ai-slides-configure-btn>Configure API Keys"), Be = /* @__PURE__ */ g("<div class=ai-slides-status>");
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
}], Ue = [{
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
}], el = (c) => {
  let w;
  const [E, ne] = b(""), [K, re] = b("auto"), [R, oe] = b(0), [A, q] = b("quick"), [r, N] = b(!1), [de, M] = b(""), [ce, m] = b(null), O = () => E().trim() && !r();
  Se(() => {
    if (c.isOpen) {
      const o = (i) => {
        i.key === "Escape" && !r() && (i.preventDefault(), c.onClose()), (i.ctrlKey || i.metaKey) && i.key === "Enter" && O() && (i.preventDefault(), Q());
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
      if (await ke()) {
        N(!0), m(null), M("");
        try {
          const i = await Te(o, {
            style: K(),
            slideCount: R() || void 0,
            clearCanvas: !0,
            mode: A()
          }, (p) => M(p));
          m(i), i.success && setTimeout(() => c.onClose(), 800);
        } catch (i) {
          m({
            success: !1,
            error: i.message
          });
        } finally {
          N(!1);
        }
      }
    }
  }, B = () => {
    c.onClose(), Le(!0);
  }, ue = () => {
    const o = Ee();
    return Ae[o.activeProvider];
  };
  return s(v, {
    get when() {
      return c.isOpen;
    },
    get children() {
      var o = qe(), i = o.firstChild, p = i.firstChild, L = p.firstChild, F = L.firstChild, ve = F.nextSibling, S = L.nextSibling, U = p.nextSibling, f = U.firstChild, V = U.nextSibling, W = V.firstChild, ge = W.firstChild, C = ge.nextSibling, Y = W.nextSibling, be = Y.firstChild, k = be.nextSibling, j = Y.nextSibling, fe = j.firstChild, $e = fe.nextSibling, x = $e.firstChild, P = x.nextSibling, me = j.nextSibling, T = me.nextSibling, he = T.firstChild, I = V.nextSibling, _e = I.firstChild, pe = _e.nextSibling, D = pe.firstChild, z = D.nextSibling;
      o.$$click = (e) => {
        e.target === e.currentTarget && !r() && !window.getSelection()?.toString() && c.onClose();
      }, i.$$click = (e) => e.stopPropagation(), l(L, s(Ie, {
        size: 18
      }), F), l(ve, ue), le(S, "click", c.onClose, !0), l(S, s(xe, {
        size: 20
      })), f.$$input = (e) => ne(e.currentTarget.value);
      var H = w;
      return typeof H == "function" ? ye(H, f) : w = f, te(f, "spellcheck", !1), C.addEventListener("change", (e) => re(e.currentTarget.value)), l(C, () => Fe.map((e) => (() => {
        var t = se();
        return l(t, () => e.label), $(() => t.value = e.value), t;
      })())), k.addEventListener("change", (e) => oe(Number(e.currentTarget.value))), l(k, () => Ue.map((e) => (() => {
        var t = se();
        return l(t, () => e.label), $(() => t.value = e.value), t;
      })())), x.$$click = () => q("quick"), P.$$click = () => q("deep"), T.$$click = B, l(T, s(ze, {
        size: 13
      }), he), l(i, s(v, {
        get when() {
          return ce();
        },
        children: (e) => (() => {
          var t = Be();
          return l(t, s(v, {
            get when() {
              return e().success;
            },
            get children() {
              return [(() => {
                var a = Ne(), n = a.firstChild, u = n.firstChild;
                return l(a, s(De, {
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
                })(), null), a;
              })(), s(v, {
                get when() {
                  return e().usage;
                },
                get children() {
                  var a = Me(), n = a.firstChild, u = n.nextSibling, d = u.firstChild, h = d.nextSibling, y = h.nextSibling, _ = y.nextSibling;
                  return _.nextSibling, l(a, () => (e().usage.promptTokens + e().usage.completionTokens).toLocaleString(), n), l(u, () => e().usage.promptTokens.toLocaleString(), h), l(u, () => e().usage.completionTokens.toLocaleString(), _), a;
                }
              })];
            }
          }), null), l(t, s(v, {
            get when() {
              return !e().success;
            },
            get children() {
              return [(() => {
                var a = Oe(), n = a.firstChild;
                return l(a, s(Ke, {
                  size: 14
                }), n), l(n, () => e().error), a;
              })(), s(v, {
                get when() {
                  return !ee();
                },
                get children() {
                  var a = Qe();
                  return a.$$click = B, a;
                }
              })];
            }
          }), null), t;
        })()
      }), I), l(i, s(v, {
        get when() {
          return r();
        },
        get children() {
          var e = Re(), t = e.firstChild;
          return l(e, s(ie, {
            size: 16,
            class: "ai-slides-spinner"
          }), t), l(t, () => de() || "Generating slides..."), e;
        }
      }), I), le(D, "click", c.onClose, !0), z.$$click = Q, l(z, s(v, {
        get when() {
          return r();
        },
        get fallback() {
          return [s(Ge, {
            size: 14
          }), "Generate Deck"];
        },
        get children() {
          return [s(ie, {
            size: 14,
            class: "ai-slides-spinner"
          }), " Generating..."];
        }
      })), $((e) => {
        var t = we("common.close"), a = r(), n = r(), u = r(), d = r(), h = `ai-slides-mode-btn ${A() === "quick" ? "active" : ""}`, y = r(), _ = `ai-slides-mode-btn ${A() === "deep" ? "active" : ""}`, J = r(), X = r(), Z = !O();
        return t !== e.e && te(S, "aria-label", e.e = t), a !== e.t && (S.disabled = e.t = a), n !== e.a && (f.disabled = e.a = n), u !== e.o && (C.disabled = e.o = u), d !== e.i && (k.disabled = e.i = d), h !== e.n && ae(x, e.n = h), y !== e.s && (x.disabled = e.s = y), _ !== e.h && ae(P, e.h = _), J !== e.r && (P.disabled = e.r = J), X !== e.d && (D.disabled = e.d = X), Z !== e.l && (z.disabled = e.l = Z), e;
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
      }), $(() => f.value = E()), $(() => C.value = K()), $(() => k.value = R()), o;
    }
  });
};
Pe(["click", "input"]);
export {
  el as default
};
