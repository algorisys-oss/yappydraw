import { aw as k, aA as w, ax as m, bu as b, aF as x, aG as E, bo as p, aI as $, aQ as F, aO as D, aK as O, aL as A, aN as K } from "./index-9Ko2yRMJ.js";
import { o as L } from "./use-escape-CuNpHyVT.js";
var R = /* @__PURE__ */ A("<div class=save-overlay><div role=dialog aria-modal=true class=save-modal><div class=save-header><h2>Save Drawing</h2><button class=close-btn type=button></button></div><form><div class=save-content><div class=input-group><label>Filename</label><input type=text class=filename-input autofocus></div><div class=save-actions><button class=cancel-btn type=button>Cancel</button><button class=confirm-btn type=submit>Save");
const z = (e) => {
  L(() => e.isOpen, () => e.onClose());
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
  return m(O, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var a = R(), c = a.firstChild, u = c.firstChild, h = u.firstChild, s = h.nextSibling, d = u.nextSibling, C = d.firstChild, f = C.firstChild, _ = f.firstChild, n = _.nextSibling, S = f.nextSibling, y = S.firstChild;
      a.$$click = (t) => {
        t.target === t.currentTarget && !window.getSelection()?.toString() && e.onClose();
      }, c.$$click = (t) => t.stopPropagation(), b(s, "click", e.onClose, !0), x(s, m(E, {
        size: 20
      })), d.addEventListener("submit", (t) => {
        t.preventDefault(), r();
      }), n.$$keydown = g, n.$$input = (t) => o(t.currentTarget.value);
      var v = l;
      return typeof v == "function" ? p(v, n) : l = n, b(y, "click", e.onClose, !0), $(() => F(s, "aria-label", D("common.close"))), $(() => n.value = i()), a;
    }
  });
};
K(["click", "input", "keydown"]);
export {
  z as default
};
