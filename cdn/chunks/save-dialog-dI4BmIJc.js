import { as as k, aw as w, at as m, bs as b, aB as E, aC as x, bx as p, aE as $, aK as D, aL as F, aG as K, aH as L, aJ as O } from "./index-CP_YNGrL.js";
import { o as A } from "./use-escape-V8p8ej_4.js";
var R = /* @__PURE__ */ L("<div class=save-overlay><div role=dialog aria-modal=true class=save-modal><div class=save-header><h2>Save Drawing</h2><button class=close-btn type=button></button></div><form><div class=save-content><div class=input-group><label>Filename</label><input type=text class=filename-input autofocus></div><div class=save-actions><button class=cancel-btn type=button>Cancel</button><button class=confirm-btn type=submit>Save");
const z = (e) => {
  A(() => e.isOpen, () => e.onClose());
  const [i, o] = k("");
  let l;
  w(() => {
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
      var a = R(), c = a.firstChild, u = c.firstChild, C = u.firstChild, s = C.nextSibling, d = u.nextSibling, h = d.firstChild, f = h.firstChild, _ = f.firstChild, n = _.nextSibling, S = f.nextSibling, y = S.firstChild;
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
O(["click", "input", "keydown"]);
export {
  z as default
};
