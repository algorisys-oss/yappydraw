import { av as u, az as Me, aA as Ue, c2 as Ge, c3 as ue, aw as n, aE as i, bA as ge, aF as he, aJ as h, aH as f, aP as D, bF as me, aO as C, c4 as Fe, aN as Ke, bB as Be, aK as m, l as qe, c5 as He, c6 as je, c7 as Ne, aM as We } from "./index-fCPTOz0l.js";
import { generateDiagramFromSketch as Je, generateDiagram as Ve } from "./drawing-engine-Cdq5uglX.js";
import { s as ve } from "./sparkles-Dk45pEdh.js";
import { i as Qe, b as Xe, a as Ye } from "./image-plus-h873hbq_.js";
import { c as Ze } from "./check-CPamrpDq.js";
import { l as et } from "./loader-circle-BN4fDufX.js";
import { s as tt } from "./settings-DvGNXzcz.js";
import { t as at } from "./triangle-alert-Bgg2jW3L.js";
var st = /* @__PURE__ */ m('<div class=ai-prompt-sketch-preview><img alt="Sketch preview"><div class=ai-prompt-sketch-info><span class=ai-prompt-sketch-name></span><span class=ai-prompt-sketch-label>Sketch uploaded — add optional description below</span></div><button class=ai-prompt-sketch-remove title="Remove sketch">'), it = /* @__PURE__ */ m("<label class=ai-prompt-checkbox><input type=checkbox><span>Generate for Rocket Backend"), nt = /* @__PURE__ */ m("<button class=ai-prompt-settings-link><span>Rocket Settings"), lt = /* @__PURE__ */ m('<div class=ai-prompt-overlay><div><div class=ai-prompt-header><div class=ai-prompt-title><h3>AI Drawing</h3><span class=ai-prompt-provider-badge></span></div><button class=close-btn></button></div><div class=ai-prompt-sketch-area></div><div class=ai-prompt-body><textarea class=ai-prompt-textarea></textarea></div><div class=ai-prompt-options><div class=ai-prompt-checkboxes><label class=ai-prompt-checkbox><input type=checkbox><span>Clear canvas before generating</span></label><label class=ai-prompt-checkbox><input type=checkbox><span>Deep Mode</span></label><label class=ai-prompt-checkbox title="Render in 3D concept-diagram style: solidBlock / perspectiveBlock containers, isometric cubes, openBox queues, pastel palette. Disabled when Rocket mode is on."><input type=checkbox><span>3D Style</span></label></div><div class=ai-prompt-settings-links><button class=ai-prompt-settings-link><span>AI Settings</span></button></div></div><div class=ai-prompt-footer><span class=ai-prompt-hint>Ctrl+Enter to generate</span><div class=ai-prompt-footer-buttons><button class=ai-prompt-cancel-btn>Cancel</button><button class=ai-prompt-generate-btn>'), rt = /* @__PURE__ */ m("<div class=ai-prompt-upload-row><input type=file accept=image/* style=display:none><button class=ai-prompt-upload-btn><span>Upload Sketch</span></button><span class=ai-prompt-upload-hint>or paste / drop an image"), ot = /* @__PURE__ */ m("<div class=ai-prompt-success><span>Diagram generated"), ct = /* @__PURE__ */ m("<div class=ai-prompt-usage> tokens<span class=ai-prompt-usage-detail>(<!> in / <!> out)"), dt = /* @__PURE__ */ m("<div class=ai-prompt-error><span>"), pt = /* @__PURE__ */ m("<button class=ai-prompt-configure-btn>Configure API Keys"), ut = /* @__PURE__ */ m("<div class=ai-prompt-status>");
const gt = `Describe the diagram you want...

Examples:
  A flowchart for user login with start, credentials, validation, 2FA, success/failure
  Microservice architecture with API gateway, auth, users, orders, and databases
  Mind map of React concepts: components, hooks, state, context, effects
  CI/CD pipeline: code push, build, test, deploy to staging, deploy to production`, ht = `Add optional description to guide the conversion...

Examples:
  This is a flowchart for user authentication
  Architecture diagram — label the services clearly
  UML class diagram with inheritance`, Ct = (v) => {
  let I, x;
  const [P, fe] = u(""), [d, W] = u(!1), [be, S] = u(null), [T, ke] = u(!0), [y, $e] = u(!1), [z, J] = u(null), [O, V] = u(null), [_e, M] = u(!1), [U, Se] = u(!1), [G, Ce] = u(!1), [xe, F] = u(null), k = () => z() !== null, Q = () => (P().trim() || k()) && !d();
  Me(() => {
    if (v.isOpen) {
      const t = (a) => {
        a.key === "Escape" && !d() && (a.preventDefault(), v.onClose()), (a.ctrlKey || a.metaKey) && a.key === "Enter" && Q() && (a.preventDefault(), Y());
      };
      window.addEventListener("keydown", t), Ue(() => window.removeEventListener("keydown", t)), requestAnimationFrame(() => I?.focus()), S(null), Ge(() => X());
    }
  });
  const K = (t) => {
    if (!t || !t.type.startsWith("image/")) return;
    J(t), S(null);
    const a = URL.createObjectURL(t), c = O();
    c && URL.revokeObjectURL(c), V(a);
  }, X = () => {
    J(null);
    const t = O();
    t && URL.revokeObjectURL(t), V(null), x && (x.value = "");
  }, ye = (t) => {
    const a = t.clipboardData?.items;
    if (a) {
      for (const c of a)
        if (c.type.startsWith("image/")) {
          const g = c.getAsFile();
          g && (K(g), t.preventDefault());
          return;
        }
    }
  }, we = (t) => {
    t.preventDefault(), M(!0);
  }, De = (t) => {
    t.preventDefault(), M(!1);
  }, Le = (t) => {
    t.preventDefault(), M(!1);
    const a = t.dataTransfer?.files?.[0];
    a?.type.startsWith("image/") && K(a);
  }, Y = async () => {
    const t = P().trim(), a = z();
    if (!(!t && !a || d())) {
      if (!ue()) {
        S({
          success: !1,
          error: "No API key configured. Please open AI Settings to add one."
        });
        return;
      }
      W(!0), S(null), F(null);
      try {
        let c;
        a ? c = await Je(a, {
          clearCanvas: T(),
          additionalPrompt: t || void 0,
          mode: U() ? "deep" : "quick",
          style3D: G()
        }, (g) => F(g)) : c = await Ve(t, {
          clearCanvas: T(),
          rocketMode: y(),
          mode: U() ? "deep" : "quick",
          style3D: G() && !y()
        }, (g) => F(g)), S(c), c.success && setTimeout(() => {
          v.onClose();
        }, 600);
      } catch (c) {
        S({
          success: !1,
          error: c.message
        });
      } finally {
        W(!1);
      }
    }
  }, Z = () => {
    v.onClose(), je(!0);
  }, Ee = () => {
    v.onClose(), Ne(!0);
  }, Ae = () => {
    const t = qe();
    return He[t.activeProvider];
  };
  return n(h, {
    get when() {
      return v.isOpen;
    },
    get children() {
      var t = lt(), a = t.firstChild, c = a.firstChild, g = c.firstChild, ee = g.firstChild, Re = ee.nextSibling, L = g.nextSibling, te = c.nextSibling, ae = te.nextSibling, $ = ae.firstChild, se = ae.nextSibling, B = se.firstChild, ie = B.firstChild, q = ie.firstChild, E = ie.nextSibling, A = E.firstChild, Ie = A.nextSibling, ne = E.nextSibling, R = ne.firstChild, Pe = R.nextSibling, le = B.nextSibling, H = le.firstChild, Te = H.firstChild, re = se.nextSibling, ze = re.firstChild, Oe = ze.nextSibling, j = Oe.firstChild, N = j.nextSibling;
      t.$$click = (e) => {
        e.target === e.currentTarget && !d() && !window.getSelection()?.toString() && v.onClose();
      }, a.addEventListener("drop", Le), a.addEventListener("dragleave", De), a.addEventListener("dragover", we), a.addEventListener("paste", ye), a.$$click = (e) => e.stopPropagation(), i(g, n(ve, {
        size: 18
      }), ee), i(Re, Ae), ge(L, "click", v.onClose, !0), i(L, n(he, {
        size: 20
      })), i(te, n(h, {
        get when() {
          return k();
        },
        get fallback() {
          return (() => {
            var e = rt(), l = e.firstChild, s = l.nextSibling, r = s.firstChild;
            l.addEventListener("change", (p) => K(p.currentTarget.files?.[0]));
            var o = x;
            return typeof o == "function" ? me(o, l) : x = l, s.$$click = () => x?.click(), i(s, n(Qe, {
              size: 14
            }), r), f(() => s.disabled = d()), e;
          })();
        },
        get children() {
          var e = st(), l = e.firstChild, s = l.nextSibling, r = s.firstChild, o = s.nextSibling;
          return i(r, () => z().name), o.$$click = X, i(o, n(he, {
            size: 14
          })), f((p) => {
            var b = O(), _ = d();
            return b !== p.e && D(l, "src", p.e = b), _ !== p.t && (o.disabled = p.t = _), p;
          }, {
            e: void 0,
            t: void 0
          }), e;
        }
      })), $.$$input = (e) => fe(e.currentTarget.value);
      var oe = I;
      return typeof oe == "function" ? me(oe, $) : I = $, D($, "spellcheck", !1), q.addEventListener("change", (e) => ke(e.currentTarget.checked)), A.addEventListener("change", (e) => Se(e.currentTarget.checked)), i(E, n(Xe, {
        size: 13
      }), Ie), R.addEventListener("change", (e) => Ce(e.currentTarget.checked)), i(ne, n(Ye, {
        size: 13
      }), Pe), i(B, n(h, {
        get when() {
          return C(() => !1)() && !k();
        },
        get children() {
          var e = it(), l = e.firstChild;
          return l.addEventListener("change", (s) => $e(s.currentTarget.checked)), f(() => l.disabled = d()), f(() => l.checked = y()), e;
        }
      }), null), H.$$click = Z, i(H, n(tt, {
        size: 13
      }), Te), i(le, n(h, {
        get when() {
          return C(() => !1)() && !k();
        },
        get children() {
          var e = nt(), l = e.firstChild;
          return e.$$click = Ee, i(e, n(Fe, {
            size: 13
          }), l), e;
        }
      }), null), i(a, n(h, {
        get when() {
          return be();
        },
        children: (e) => (() => {
          var l = ut();
          return i(l, n(h, {
            get when() {
              return e().success;
            },
            get children() {
              return [(() => {
                var s = ot(), r = s.firstChild;
                return r.firstChild, i(s, n(Ze, {
                  size: 14
                }), r), i(r, (() => {
                  var o = C(() => !!e().renderResult?.elementCount);
                  return () => o() ? ` (${e().renderResult.elementCount} elements)` : "";
                })(), null), i(r, (() => {
                  var o = C(() => !!e().duration);
                  return () => o() ? ` in ${(e().duration / 1e3).toFixed(1)}s` : "";
                })(), null), s;
              })(), n(h, {
                get when() {
                  return e().usage;
                },
                get children() {
                  var s = ct(), r = s.firstChild, o = r.nextSibling, p = o.firstChild, b = p.nextSibling, _ = b.nextSibling, w = _.nextSibling;
                  return w.nextSibling, i(s, () => (e().usage.promptTokens + e().usage.completionTokens).toLocaleString(), r), i(o, () => e().usage.promptTokens.toLocaleString(), b), i(o, () => e().usage.completionTokens.toLocaleString(), w), s;
                }
              })];
            }
          }), null), i(l, n(h, {
            get when() {
              return !e().success;
            },
            get children() {
              return [(() => {
                var s = dt(), r = s.firstChild;
                return i(s, n(at, {
                  size: 14
                }), r), i(r, () => e().error), s;
              })(), n(h, {
                get when() {
                  return !ue();
                },
                get children() {
                  var s = pt();
                  return s.$$click = Z, s;
                }
              })];
            }
          }), null), l;
        })()
      }), re), ge(j, "click", v.onClose, !0), N.$$click = Y, i(N, n(h, {
        get when() {
          return d();
        },
        get fallback() {
          return [n(ve, {
            size: 14
          }), C(() => k() ? "Generate from Sketch" : "Generate")];
        },
        get children() {
          return [n(et, {
            size: 14,
            class: "ai-prompt-spinner"
          }), " ", C(() => xe() || "Generating...")];
        }
      })), f((e) => {
        var l = `ai-prompt-modal ${_e() ? "drag-over" : ""}`, s = Ke("common.close"), r = d(), o = k() ? ht : gt, p = d(), b = d(), _ = k() ? "2-stage AI pipeline: analyzes the image deeply to extract all nodes and connections, then composes a detailed diagram" : "2-stage AI pipeline: researches the topic deeply, then composes a detailed diagram with more components and connections", w = d(), ce = d() || y(), de = d(), pe = !Q();
        return l !== e.e && Be(a, e.e = l), s !== e.t && D(L, "aria-label", e.t = s), r !== e.a && (L.disabled = e.a = r), o !== e.o && D($, "placeholder", e.o = o), p !== e.i && ($.disabled = e.i = p), b !== e.n && (q.disabled = e.n = b), _ !== e.s && D(E, "title", e.s = _), w !== e.h && (A.disabled = e.h = w), ce !== e.r && (R.disabled = e.r = ce), de !== e.d && (j.disabled = e.d = de), pe !== e.l && (N.disabled = e.l = pe), e;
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
      }), f(() => $.value = P()), f(() => q.checked = T()), f(() => A.checked = U()), f(() => R.checked = G() && !y()), t;
    }
  });
};
We(["click", "input"]);
export {
  Ct as default
};
