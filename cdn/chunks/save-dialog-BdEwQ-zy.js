import { ad as k, aH as w, al as m, b_ as b, am as E, bV as x, bF as p, aq as $, ar as D, an as F, at as O, aB as q, aD as A } from "./index-MMqeJ76g.js";
import { o as K } from "./use-escape-qLEm5L0G.js";
var L = /* @__PURE__ */ q("<div class=save-overlay><div role=dialog aria-modal=true class=save-modal><div class=save-header><h2>Save Drawing</h2><button class=close-btn type=button></button></div><form><div class=save-content><div class=input-group><label>Filename</label><input type=text class=filename-input autofocus></div><div class=save-actions><button class=cancel-btn type=button>Cancel</button><button class=confirm-btn type=submit>Save");
const z = (e) => {
  K(() => e.isOpen, () => e.onClose());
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
      var a = L(), c = a.firstChild, u = c.firstChild, _ = u.firstChild, s = _.nextSibling, d = u.nextSibling, h = d.firstChild, f = h.firstChild, C = f.firstChild, n = C.nextSibling, S = f.nextSibling, y = S.firstChild;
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
  z as default
};
