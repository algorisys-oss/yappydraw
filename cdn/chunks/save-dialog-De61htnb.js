import { ah as k, al as w, ai as m, bg as b, aq as E, ar as x, ba as p, at as $, aB as D, az as F, av as O, aw as q, ay as z } from "./index-Ce46d0IM.js";
import { o as A } from "./use-escape-084lAlKX.js";
var K = /* @__PURE__ */ q("<div class=save-overlay><div role=dialog aria-modal=true class=save-modal><div class=save-header><h2>Save Drawing</h2><button class=close-btn type=button></button></div><form><div class=save-content><div class=input-group><label>Filename</label><input type=text class=filename-input autofocus></div><div class=save-actions><button class=cancel-btn type=button>Cancel</button><button class=confirm-btn type=submit>Save");
const T = (e) => {
  A(() => e.isOpen, () => e.onClose());
  const [n, o] = k("");
  let l;
  w(() => {
    e.isOpen && (o(e.initialFilename || "untitled"), requestAnimationFrame(() => l?.select()));
  });
  const r = () => {
    n().trim() && (e.onSave(n().trim()), e.onClose());
  }, g = (a) => {
    a.key === "Enter" ? r() : a.key === "Escape" && e.onClose();
  };
  return m(O, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var a = K(), c = a.firstChild, u = c.firstChild, h = u.firstChild, s = h.nextSibling, d = u.nextSibling, C = d.firstChild, f = C.firstChild, _ = f.firstChild, i = _.nextSibling, y = f.nextSibling, S = y.firstChild;
      a.$$click = (t) => {
        t.target === t.currentTarget && !window.getSelection()?.toString() && e.onClose();
      }, c.$$click = (t) => t.stopPropagation(), b(s, "click", e.onClose, !0), E(s, m(x, {
        size: 20
      })), d.addEventListener("submit", (t) => {
        t.preventDefault(), r();
      }), i.$$keydown = g, i.$$input = (t) => o(t.currentTarget.value);
      var v = l;
      return typeof v == "function" ? p(v, i) : l = i, b(S, "click", e.onClose, !0), $(() => D(s, "aria-label", F("common.close"))), $(() => i.value = n()), a;
    }
  });
};
z(["click", "input", "keydown"]);
export {
  T as default
};
