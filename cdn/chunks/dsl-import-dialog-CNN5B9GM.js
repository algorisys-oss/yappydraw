import { s as G, av as q, az as P, aA as Q, cg as Z, ch as ee, aw as r, aE as l, bs as A, aF as te, aJ as $, aO as w, aH as x, bt as le, aG as E, bx as ae, aP as N, aN as re, aK as c, ae as se, b as J, ci as ne, aM as ie } from "./index-Bzs4Tldy.js";
import { isMarkdownSlideContent as oe, parseMarkdownToSlides as de } from "./markdown-to-slides-CL8eVMOV.js";
import { f as ce } from "./file-text-dY2beZzM.js";
import { c as Y } from "./check-DV--Wuxo.js";
import { t as ue } from "./triangle-alert-BUJXtiAv.js";
function me() {
  const { scale: s, panX: _, panY: f } = G.viewState, h = typeof window < "u" ? window.innerWidth : 1200, S = typeof window < "u" ? window.innerHeight : 800;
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
  const [f, h] = q(""), [S, H] = q(""), [o, C] = q(null), [d, y] = q("");
  P(() => {
    if (s.isOpen) {
      const a = (n) => {
        n.key === "Escape" && (n.preventDefault(), s.onClose());
      };
      window.addEventListener("keydown", a), Q(() => window.removeEventListener("keydown", a)), s.initialText && h(s.initialText), requestAnimationFrame(() => _?.focus());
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
  const K = () => {
    if (d() === "markdown") {
      try {
        const g = de(f());
        se(g);
        const T = g.slides?.length || 0;
        J(`Markdown imported — ${T} slides`, "success");
      } catch (g) {
        J(`Import failed: ${g.message}`, "error");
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
    const m = G.elements.length > 0, k = m ? me() : {
      x: 0,
      y: 0
    };
    ne(n, {
      clearCanvas: !1,
      offsetX: k.x,
      offsetY: k.y,
      zoomToFit: !m
    }), s.onClose(), h(""), C(null);
  }, U = () => d() === "markdown" ? f().trim().length > 0 : o()?.success === !0, X = () => o()?.diagram?.nodes?.length ?? 0, j = () => o()?.diagram?.edges?.length ?? 0;
  return r($, {
    get when() {
      return s.isOpen;
    },
    get children() {
      var a = we(), n = a.firstChild, u = n.firstChild, m = u.firstChild, k = m.firstChild, g = m.nextSibling, T = u.nextSibling, I = T.firstChild, B = I.nextSibling, V = B.firstChild, L = V.nextSibling, F = T.nextSibling, p = F.firstChild, b = F.nextSibling, W = b.nextSibling, M = W.firstChild, D = M.nextSibling;
      a.$$click = (e) => {
        e.target === e.currentTarget && !window.getSelection()?.toString() && s.onClose();
      }, n.$$click = (e) => e.stopPropagation(), l(m, r(ce, {
        size: 18
      }), k), A(g, "click", s.onClose, !0), l(g, r(te, {
        size: 20
      })), l(I, r($, {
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
      })), L.addEventListener("change", (e) => H(e.currentTarget.value)), l(L, r(E, {
        each: xe,
        children: (e) => (() => {
          var t = _e();
          return l(t, () => e.label), x(() => t.value = e.value), t;
        })()
      })), p.$$input = (e) => h(e.currentTarget.value);
      var z = _;
      return typeof z == "function" ? ae(z, p) : _ = p, N(p, "spellcheck", !1), l(b, r($, {
        get when() {
          return d() === "markdown";
        },
        get children() {
          var e = ve(), t = e.firstChild;
          return l(e, r(Y, {
            size: 14
          }), t), e;
        }
      }), null), l(b, r($, {
        get when() {
          return o()?.success;
        },
        get children() {
          var e = fe(), t = e.firstChild, i = t.firstChild, v = i.nextSibling, O = v.nextSibling, R = O.nextSibling;
          return R.nextSibling, l(e, r(Y, {
            size: 14
          }), t), l(t, X, v), l(t, j, R), e;
        }
      }), null), l(b, r($, {
        get when() {
          return w(() => !!o())() && !o().success;
        },
        get children() {
          var e = he(), t = e.firstChild;
          return l(e, r(ue, {
            size: 14
          }), t), l(t, r(E, {
            get each() {
              return o().errors;
            },
            children: (i) => (() => {
              var v = pe();
              return l(v, (() => {
                var O = w(() => i.line > 0);
                return () => O() ? `Line ${i.line}: ` : "";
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
          return l(e, r(E, {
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
      }), null), A(M, "click", s.onClose, !0), D.$$click = K, l(D, () => d() === "markdown" ? "Import Slides" : "Import Diagram"), x((e) => {
        var t = re("common.close"), i = !U();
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
