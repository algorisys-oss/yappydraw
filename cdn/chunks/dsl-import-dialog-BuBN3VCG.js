import { s as B, ah as q, al as A, am as Q, cj as Z, ck as ee, ai as r, aq as l, bg as P, ar as te, av as $, aA as w, at as x, bh as le, as as O, ba as ae, aB as N, az as re, aw as c, bG as se, aV as ne, b as Y, cl as ie, ay as oe } from "./index-Ce46d0IM.js";
import { isMarkdownSlideContent as de, parseMarkdownToSlides as ce } from "./markdown-to-slides-CZ06YM1I.js";
import { f as ue } from "./file-text-DyI7gwWH.js";
import { c as j } from "./check-DlmeT6M7.js";
import { t as me } from "./triangle-alert-O28raJGF.js";
function ge() {
  const { scale: s, panX: _, panY: f } = B.viewState, h = typeof window < "u" ? window.innerWidth : 1200, S = typeof window < "u" ? window.innerHeight : 800;
  return { x: (h / 2 - _) / s, y: (S / 2 - f) / s };
}
var ve = /* @__PURE__ */ c("<span>"), fe = /* @__PURE__ */ c("<div class=dsl-status-success><span>Markdown detected — will create slides from headings and content"), he = /* @__PURE__ */ c("<div class=dsl-status-success><span>Valid — <!> nodes, <!> edges"), $e = /* @__PURE__ */ c("<div class=dsl-status-errors><div class=dsl-error-list>"), we = /* @__PURE__ */ c("<div class=dsl-status-warnings>"), _e = /* @__PURE__ */ c(`<div class=dsl-import-overlay><div role=dialog aria-modal=true class=dsl-import-modal><div class=dsl-import-header><div class=dsl-import-title><h3>Import Diagram from Text</h3></div><button class=close-btn></button></div><div class=dsl-import-toolbar><div class=dsl-import-format></div><div class=dsl-import-layout-select><label>Layout:</label><select></select></div></div><div class=dsl-import-body><textarea class=dsl-import-textarea placeholder="Paste your diagram here...

JSON format:
{&quot;layout&quot;:{&quot;strategy&quot;:&quot;tree-down&quot;}, &quot;nodes&quot;:[...], &quot;edges&quot;:[...]}

Text format:
---
layout: tree-down
---
start [circle] &quot;Start&quot;
process [rect] &quot;Process&quot;
start -> process"></textarea></div><div class=dsl-import-status></div><div class=dsl-import-footer><button class=dsl-import-cancel-btn>Cancel</button><button class=dsl-import-btn>`), pe = /* @__PURE__ */ c("<option>"), be = /* @__PURE__ */ c("<div class=dsl-error-item>"), xe = /* @__PURE__ */ c("<div class=dsl-warning-item>");
const Se = [{
  value: "",
  label: "Auto (from DSL)"
}, {
  value: "tree-down",
  label: "Tree - Top Down"
}, {
  value: "tree-right",
  label: "Tree - Left to Right"
}, {
  value: "tree-left",
  label: "Tree - Right to Left"
}, {
  value: "tree-up",
  label: "Tree - Bottom Up"
}, {
  value: "grid",
  label: "Grid"
}, {
  value: "sequence",
  label: "Sequence"
}, {
  value: "radial",
  label: "Radial"
}, {
  value: "manual",
  label: "Manual (x/y positions)"
}], Le = (s) => {
  let _;
  const [f, h] = q(""), [S, G] = q(""), [o, y] = q(null), [d, C] = q("");
  A(() => {
    if (s.isOpen) {
      const a = (n) => {
        n.key === "Escape" && (n.preventDefault(), s.onClose());
      };
      window.addEventListener("keydown", a), Q(() => window.removeEventListener("keydown", a)), s.initialText && h(s.initialText), requestAnimationFrame(() => _?.focus());
    }
  }), A(() => {
    const a = f();
    if (!a.trim()) {
      y(null), C("");
      return;
    }
    const n = a.trim(), u = Z(n);
    if (u)
      C(u);
    else if (de(n)) {
      C("markdown"), y(null);
      return;
    } else
      C("text");
    const m = ee(a);
    y(m);
  });
  const J = async () => {
    if (d() === "markdown") {
      try {
        const g = ce(f());
        if (!await se()) return;
        ne(g);
        const T = g.slides?.length || 0;
        Y(`Markdown imported — ${T} slides`, "success");
      } catch (g) {
        Y(`Import failed: ${g.message}`, "error");
      }
      s.onClose(), h("");
      return;
    }
    const a = o();
    if (!a?.success || !a.diagram) return;
    const n = {
      ...a.diagram
    }, u = S();
    u && (n.layout = {
      ...n.layout,
      strategy: u
    });
    const m = B.elements.length > 0, k = m ? ge() : {
      x: 0,
      y: 0
    };
    ie(n, {
      clearCanvas: !1,
      offsetX: k.x,
      offsetY: k.y,
      zoomToFit: !m
    }), s.onClose(), h(""), y(null);
  }, U = () => d() === "markdown" ? f().trim().length > 0 : o()?.success === !0, V = () => o()?.diagram?.nodes?.length ?? 0, X = () => o()?.diagram?.edges?.length ?? 0;
  return r($, {
    get when() {
      return s.isOpen;
    },
    get children() {
      var a = _e(), n = a.firstChild, u = n.firstChild, m = u.firstChild, k = m.firstChild, g = m.nextSibling, T = u.nextSibling, E = T.firstChild, H = E.nextSibling, K = H.firstChild, L = K.nextSibling, R = T.nextSibling, p = R.firstChild, b = R.nextSibling, W = b.nextSibling, z = W.firstChild, D = z.nextSibling;
      a.$$click = (e) => {
        e.target === e.currentTarget && !window.getSelection()?.toString() && s.onClose();
      }, n.$$click = (e) => e.stopPropagation(), l(m, r(ue, {
        size: 18
      }), k), P(g, "click", s.onClose, !0), l(g, r(te, {
        size: 20
      })), l(E, r($, {
        get when() {
          return d();
        },
        get children() {
          var e = ve();
          return l(e, (() => {
            var t = w(() => d() === "json");
            return () => t() ? "JSON" : w(() => d() === "mermaid")() ? "Mermaid" : d() === "markdown" ? "Markdown → Slides" : "Text DSL";
          })()), x(() => le(e, `format-badge ${d() === "markdown" ? "format-badge-markdown" : ""}`)), e;
        }
      })), L.addEventListener("change", (e) => G(e.currentTarget.value)), l(L, r(O, {
        each: Se,
        children: (e) => (() => {
          var t = pe();
          return l(t, () => e.label), x(() => t.value = e.value), t;
        })()
      })), p.$$input = (e) => h(e.currentTarget.value);
      var F = _;
      return typeof F == "function" ? ae(F, p) : _ = p, N(p, "spellcheck", !1), l(b, r($, {
        get when() {
          return d() === "markdown";
        },
        get children() {
          var e = fe(), t = e.firstChild;
          return l(e, r(j, {
            size: 14
          }), t), e;
        }
      }), null), l(b, r($, {
        get when() {
          return o()?.success;
        },
        get children() {
          var e = he(), t = e.firstChild, i = t.firstChild, v = i.nextSibling, I = v.nextSibling, M = I.nextSibling;
          return M.nextSibling, l(e, r(j, {
            size: 14
          }), t), l(t, V, v), l(t, X, M), e;
        }
      }), null), l(b, r($, {
        get when() {
          return w(() => !!o())() && !o().success;
        },
        get children() {
          var e = $e(), t = e.firstChild;
          return l(e, r(me, {
            size: 14
          }), t), l(t, r(O, {
            get each() {
              return o().errors;
            },
            children: (i) => (() => {
              var v = be();
              return l(v, (() => {
                var I = w(() => i.line > 0);
                return () => I() ? `Line ${i.line}: ` : "";
              })(), null), l(v, () => i.message, null), v;
            })()
          })), e;
        }
      }), null), l(b, r($, {
        get when() {
          return w(() => !!o()?.warnings)() && o().warnings.length > 0;
        },
        get children() {
          var e = we();
          return l(e, r(O, {
            get each() {
              return o().warnings;
            },
            children: (t) => (() => {
              var i = xe();
              return l(i, (() => {
                var v = w(() => t.line > 0);
                return () => v() ? `Line ${t.line}: ` : "";
              })(), null), l(i, () => t.message, null), i;
            })()
          })), e;
        }
      }), null), P(z, "click", s.onClose, !0), D.$$click = J, l(D, () => d() === "markdown" ? "Import Slides" : "Import Diagram"), x((e) => {
        var t = re("common.close"), i = !U();
        return t !== e.e && N(g, "aria-label", e.e = t), i !== e.t && (D.disabled = e.t = i), e;
      }, {
        e: void 0,
        t: void 0
      }), x(() => L.value = S()), x(() => p.value = f()), a;
    }
  });
};
oe(["click", "input"]);
export {
  Le as default
};
