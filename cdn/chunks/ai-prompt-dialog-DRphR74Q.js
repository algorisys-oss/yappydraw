import { ah as u, al as Me, am as Ue, bZ as Ge, b_ as ue, ai as n, aq as i, bg as ge, ar as he, av as h, at as f, aB as D, ba as me, aA as C, b$ as Be, az as Ke, bh as qe, aw as m, l as Fe, c0 as je, c1 as He, c2 as We, ay as Ne } from "./index-B248R4jZ.js";
import { generateDiagramFromSketch as Ve, generateDiagram as Ze } from "./drawing-engine-rb0L5sGE.js";
import { s as ve } from "./sparkles-CbzHKUhE.js";
import { i as Je, b as Qe, a as Xe } from "./image-plus-A30Exsn7.js";
import { c as Ye } from "./check-D7OpPbRQ.js";
import { l as et } from "./loader-circle-CzPOZTaU.js";
import { s as tt } from "./settings-BcF8nk6t.js";
import { t as at } from "./triangle-alert-BuYytJPx.js";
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
  const [P, fe] = u(""), [d, N] = u(!1), [be, S] = u(null), [T, ke] = u(!0), [y, $e] = u(!1), [z, V] = u(null), [O, Z] = u(null), [_e, M] = u(!1), [U, Se] = u(!1), [G, Ce] = u(!1), [xe, B] = u(null), k = () => z() !== null, J = () => (P().trim() || k()) && !d();
  Me(() => {
    if (v.isOpen) {
      const t = (a) => {
        a.key === "Escape" && !d() && (a.preventDefault(), v.onClose()), (a.ctrlKey || a.metaKey) && a.key === "Enter" && J() && (a.preventDefault(), X());
      };
      window.addEventListener("keydown", t), Ue(() => window.removeEventListener("keydown", t)), requestAnimationFrame(() => I?.focus()), S(null), Ge(() => Q());
    }
  });
  const K = (t) => {
    if (!t || !t.type.startsWith("image/")) return;
    V(t), S(null);
    const a = URL.createObjectURL(t), c = O();
    c && URL.revokeObjectURL(c), Z(a);
  }, Q = () => {
    V(null);
    const t = O();
    t && URL.revokeObjectURL(t), Z(null), x && (x.value = "");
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
  }, X = async () => {
    const t = P().trim(), a = z();
    if (!(!t && !a || d())) {
      if (!ue()) {
        S({
          success: !1,
          error: "No API key configured. Please open AI Settings to add one."
        });
        return;
      }
      N(!0), S(null), B(null);
      try {
        let c;
        a ? c = await Ve(a, {
          clearCanvas: T(),
          additionalPrompt: t || void 0,
          mode: U() ? "deep" : "quick",
          style3D: G()
        }, (g) => B(g)) : c = await Ze(t, {
          clearCanvas: T(),
          rocketMode: y(),
          mode: U() ? "deep" : "quick",
          style3D: G() && !y()
        }, (g) => B(g)), S(c), c.success && setTimeout(() => {
          v.onClose();
        }, 600);
      } catch (c) {
        S({
          success: !1,
          error: c.message
        });
      } finally {
        N(!1);
      }
    }
  }, Y = () => {
    v.onClose(), He(!0);
  }, Ee = () => {
    v.onClose(), We(!0);
  }, Re = () => {
    const t = Fe();
    return je[t.activeProvider];
  };
  return n(h, {
    get when() {
      return v.isOpen;
    },
    get children() {
      var t = lt(), a = t.firstChild, c = a.firstChild, g = c.firstChild, ee = g.firstChild, Ae = ee.nextSibling, L = g.nextSibling, te = c.nextSibling, ae = te.nextSibling, $ = ae.firstChild, se = ae.nextSibling, q = se.firstChild, ie = q.firstChild, F = ie.firstChild, E = ie.nextSibling, R = E.firstChild, Ie = R.nextSibling, ne = E.nextSibling, A = ne.firstChild, Pe = A.nextSibling, le = q.nextSibling, j = le.firstChild, Te = j.firstChild, re = se.nextSibling, ze = re.firstChild, Oe = ze.nextSibling, H = Oe.firstChild, W = H.nextSibling;
      t.$$click = (e) => {
        e.target === e.currentTarget && !d() && !window.getSelection()?.toString() && v.onClose();
      }, a.addEventListener("drop", Le), a.addEventListener("dragleave", De), a.addEventListener("dragover", we), a.addEventListener("paste", ye), a.$$click = (e) => e.stopPropagation(), i(g, n(ve, {
        size: 18
      }), ee), i(Ae, Re), ge(L, "click", v.onClose, !0), i(L, n(he, {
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
            return typeof o == "function" ? me(o, l) : x = l, s.$$click = () => x?.click(), i(s, n(Je, {
              size: 14
            }), r), f(() => s.disabled = d()), e;
          })();
        },
        get children() {
          var e = st(), l = e.firstChild, s = l.nextSibling, r = s.firstChild, o = s.nextSibling;
          return i(r, () => z().name), o.$$click = Q, i(o, n(he, {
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
      return typeof oe == "function" ? me(oe, $) : I = $, D($, "spellcheck", !1), F.addEventListener("change", (e) => ke(e.currentTarget.checked)), R.addEventListener("change", (e) => Se(e.currentTarget.checked)), i(E, n(Qe, {
        size: 13
      }), Ie), A.addEventListener("change", (e) => Ce(e.currentTarget.checked)), i(ne, n(Xe, {
        size: 13
      }), Pe), i(q, n(h, {
        get when() {
          return C(() => !1)() && !k();
        },
        get children() {
          var e = it(), l = e.firstChild;
          return l.addEventListener("change", (s) => $e(s.currentTarget.checked)), f(() => l.disabled = d()), f(() => l.checked = y()), e;
        }
      }), null), j.$$click = Y, i(j, n(tt, {
        size: 13
      }), Te), i(le, n(h, {
        get when() {
          return C(() => !1)() && !k();
        },
        get children() {
          var e = nt(), l = e.firstChild;
          return e.$$click = Ee, i(e, n(Be, {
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
                return r.firstChild, i(s, n(Ye, {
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
                  return s.$$click = Y, s;
                }
              })];
            }
          }), null), l;
        })()
      }), re), ge(H, "click", v.onClose, !0), W.$$click = X, i(W, n(h, {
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
        var l = `ai-prompt-modal ${_e() ? "drag-over" : ""}`, s = Ke("common.close"), r = d(), o = k() ? ht : gt, p = d(), b = d(), _ = k() ? "2-stage AI pipeline: analyzes the image deeply to extract all nodes and connections, then composes a detailed diagram" : "2-stage AI pipeline: researches the topic deeply, then composes a detailed diagram with more components and connections", w = d(), ce = d() || y(), de = d(), pe = !J();
        return l !== e.e && qe(a, e.e = l), s !== e.t && D(L, "aria-label", e.t = s), r !== e.a && (L.disabled = e.a = r), o !== e.o && D($, "placeholder", e.o = o), p !== e.i && ($.disabled = e.i = p), b !== e.n && (F.disabled = e.n = b), _ !== e.s && D(E, "title", e.s = _), w !== e.h && (R.disabled = e.h = w), ce !== e.r && (A.disabled = e.r = ce), de !== e.d && (H.disabled = e.d = de), pe !== e.l && (W.disabled = e.l = pe), e;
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
      }), f(() => $.value = P()), f(() => F.checked = T()), f(() => R.checked = U()), f(() => A.checked = G() && !y()), t;
    }
  });
};
Ne(["click", "input"]);
export {
  Ct as default
};
