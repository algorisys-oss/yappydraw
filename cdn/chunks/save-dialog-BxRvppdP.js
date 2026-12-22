import { as as w, aw as k, at as m, bw as b, aB as E, aC as x, bB as p, aE as $, aM as D, aK as F, aG as K, aH as O, aJ as A } from "./index-D6jHPQov.js";
import { o as B } from "./use-escape-CAcllbUb.js";
var L = /* @__PURE__ */ O("<div class=save-overlay><div role=dialog aria-modal=true class=save-modal><div class=save-header><h2>Save Drawing</h2><button class=close-btn type=button></button></div><form><div class=save-content><div class=input-group><label>Filename</label><input type=text class=filename-input autofocus></div><div class=save-actions><button class=cancel-btn type=button>Cancel</button><button class=confirm-btn type=submit>Save");
const q = (e) => {
  B(() => e.isOpen, () => e.onClose());
  const [i, o] = w("");
  let l;
  k(() => {
    e.isOpen && (o(e.initialFilename || "untitled"), requestAnimationFrame(() => l?.select()));
  });
  const r = () => {
    i().trim() && (e.onSave(i().trim()), e.onClose());
  }, g = (a) => {
    a.key === "Enter" ? r() : a.key === "Escape" && e.onClose();
  };
  return m(K, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var a = L(), c = a.firstChild, u = c.firstChild, C = u.firstChild, s = C.nextSibling, d = u.nextSibling, h = d.firstChild, f = h.firstChild, _ = f.firstChild, n = _.nextSibling, S = f.nextSibling, y = S.firstChild;
      a.$$click = (t) => {
        t.target === t.currentTarget && !window.getSelection()?.toString() && e.onClose();
      }, c.$$click = (t) => t.stopPropagation(), b(s, "click", e.onClose, !0), E(s, m(x, {
        size: 20
      })), d.addEventListener("submit", (t) => {
        t.preventDefault(), r();
      }), n.$$keydown = g, n.$$input = (t) => o(t.currentTarget.value);
      var v = l;
      return typeof v == "function" ? p(v, n) : l = n, b(y, "click", e.onClose, !0), $(() => D(s, "aria-label", F("common.close"))), $(() => n.value = i()), a;
    }
  });
};
A(["click", "input", "keydown"]);
export {
  q as default
};
