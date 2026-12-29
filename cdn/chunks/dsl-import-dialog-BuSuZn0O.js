import { s as B, aw as q, aA as P, aB as W, ch as Z, ci as ee, ax as r, aF as l, bu as A, aG as te, aK as $, aP as w, aI as x, bv as le, aH as O, bo as ae, aQ as N, aO as re, aL as c, af as se, b as Y, cj as ne, aN as ie } from "./index-9Ko2yRMJ.js";
import { isMarkdownSlideContent as oe, parseMarkdownToSlides as de } from "./markdown-to-slides-D6VlF3Sj.js";
import { f as ce } from "./file-text-CU1A2Esv.js";
import { c as j } from "./check-CNXSaHlJ.js";
import { t as ue } from "./triangle-alert-CrT_6nSY.js";
function me() {
  const { scale: s, panX: _, panY: f } = B.viewState, h = typeof window < "u" ? window.innerWidth : 1200, S = typeof window < "u" ? window.innerHeight : 800;
  return { x: (h / 2 - _) / s, y: (S / 2 - f) / s };
}
var ge = /* @__PURE__ */ c("<span>"), ve = /* @__PURE__ */ c("<div class=dsl-status-success><span>Markdown detected — will create slides from headings and content"), fe = /* @__PURE__ */ c("<div class=dsl-status-success><span>Valid — <!> nodes, <!> edges"), he = /* @__PURE__ */ c("<div class=dsl-status-errors><div class=dsl-error-list>"), $e = /* @__PURE__ */ c("<div class=dsl-status-warnings>"), we = /* @__PURE__ */ c(`<div class=dsl-import-overlay><div role=dialog aria-modal=true class=dsl-import-modal><div class=dsl-import-header><div class=dsl-import-title><h3>Import Diagram from Text</h3></div><button class=close-btn></button></div><div class=dsl-import-toolbar><div class=dsl-import-format></div><div class=dsl-import-layout-select><label>Layout:</label><select></select></div></div><div class=dsl-import-body><textarea class=dsl-import-textarea placeholder="Paste your diagram here...

JSON format:
{&quot;layout&quot;:{&quot;strategy&quot;:&quot;tree-down&quot;}, &quot;nodes&quot;:[...], &quot;edges&quot;:[...]}

Text format:
---
layout: tree-down
---
start [circle] &quot;Start&quot;
process [rect] &quot;Process&quot;
start -> process"></textarea></div><div class=dsl-import-status></div><div class=dsl-import-footer><button class=dsl-import-cancel-btn>Cancel</button><button class=dsl-import-btn>`), _e = /* @__PURE__ */ c("<option>"), pe = /* @__PURE__ */ c("<div class=dsl-error-item>"), be = /* @__PURE__ */ c("<div class=dsl-warning-item>");
const xe = [{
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
}], qe = (s) => {
  let _;
  const [f, h] = q(""), [S, G] = q(""), [o, C] = q(null), [d, y] = q("");
  P(() => {
    if (s.isOpen) {
      const a = (n) => {
        n.key === "Escape" && (n.preventDefault(), s.onClose());
      };
      window.addEventListener("keydown", a), W(() => window.removeEventListener("keydown", a)), s.initialText && h(s.initialText), requestAnimationFrame(() => _?.focus());
    }
  }), P(() => {
    const a = f();
    if (!a.trim()) {
      C(null), y("");
      return;
    }
    const n = a.trim(), u = Z(n);
    if (u)
      y(u);
    else if (oe(n)) {
      y("markdown"), C(null);
      return;
    } else
      y("text");
    const m = ee(a);
    C(m);
  });
  const H = () => {
    if (d() === "markdown") {
      try {
        const g = de(f());
        se(g);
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
    const m = B.elements.length > 0, k = m ? me() : {
      x: 0,
      y: 0
    };
    ne(n, {
      clearCanvas: !1,
      offsetX: k.x,
      offsetY: k.y,
      zoomToFit: !m
    }), s.onClose(), h(""), C(null);
  }, J = () => d() === "markdown" ? f().trim().length > 0 : o()?.success === !0, K = () => o()?.diagram?.nodes?.length ?? 0, U = () => o()?.diagram?.edges?.length ?? 0;
  return r($, {
    get when() {
      return s.isOpen;
    },
    get children() {
      var a = we(), n = a.firstChild, u = n.firstChild, m = u.firstChild, k = m.firstChild, g = m.nextSibling, T = u.nextSibling, E = T.firstChild, X = E.nextSibling, Q = X.firstChild, L = Q.nextSibling, F = T.nextSibling, p = F.firstChild, b = F.nextSibling, V = b.nextSibling, M = V.firstChild, D = M.nextSibling;
      a.$$click = (e) => {
        e.target === e.currentTarget && !window.getSelection()?.toString() && s.onClose();
      }, n.$$click = (e) => e.stopPropagation(), l(m, r(ce, {
        size: 18
      }), k), A(g, "click", s.onClose, !0), l(g, r(te, {
        size: 20
      })), l(E, r($, {
        get when() {
          return d();
        },
        get children() {
          var e = ge();
          return l(e, (() => {
            var t = w(() => d() === "json");
            return () => t() ? "JSON" : w(() => d() === "mermaid")() ? "Mermaid" : d() === "markdown" ? "Markdown → Slides" : "Text DSL";
          })()), x(() => le(e, `format-badge ${d() === "markdown" ? "format-badge-markdown" : ""}`)), e;
        }
      })), L.addEventListener("change", (e) => G(e.currentTarget.value)), l(L, r(O, {
        each: xe,
        children: (e) => (() => {
          var t = _e();
          return l(t, () => e.label), x(() => t.value = e.value), t;
        })()
      })), p.$$input = (e) => h(e.currentTarget.value);
      var R = _;
      return typeof R == "function" ? ae(R, p) : _ = p, N(p, "spellcheck", !1), l(b, r($, {
        get when() {
          return d() === "markdown";
        },
        get children() {
          var e = ve(), t = e.firstChild;
          return l(e, r(j, {
            size: 14
          }), t), e;
        }
      }), null), l(b, r($, {
        get when() {
          return o()?.success;
        },
        get children() {
          var e = fe(), t = e.firstChild, i = t.firstChild, v = i.nextSibling, I = v.nextSibling, z = I.nextSibling;
          return z.nextSibling, l(e, r(j, {
            size: 14
          }), t), l(t, K, v), l(t, U, z), e;
        }
      }), null), l(b, r($, {
        get when() {
          return w(() => !!o())() && !o().success;
        },
        get children() {
          var e = he(), t = e.firstChild;
          return l(e, r(ue, {
            size: 14
          }), t), l(t, r(O, {
            get each() {
              return o().errors;
            },
            children: (i) => (() => {
              var v = pe();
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
          var e = $e();
          return l(e, r(O, {
            get each() {
              return o().warnings;
            },
            children: (t) => (() => {
              var i = be();
              return l(i, (() => {
                var v = w(() => t.line > 0);
                return () => v() ? `Line ${t.line}: ` : "";
              })(), null), l(i, () => t.message, null), i;
            })()
          })), e;
        }
      }), null), A(M, "click", s.onClose, !0), D.$$click = H, l(D, () => d() === "markdown" ? "Import Slides" : "Import Diagram"), x((e) => {
        var t = re("common.close"), i = !J();
        return t !== e.e && N(g, "aria-label", e.e = t), i !== e.t && (D.disabled = e.t = i), e;
      }, {
        e: void 0,
        t: void 0
      }), x(() => L.value = S()), x(() => p.value = f()), a;
    }
  });
};
ie(["click", "input"]);
export {
  qe as default
};
