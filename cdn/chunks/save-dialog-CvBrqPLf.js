import { al as k, aP as w, at as m, c5 as $, au as E, c0 as x, bM as p, ay as b, az as D, av as F, aB as L, aJ as O, aL as z } from "./index-Bx14QkhY.js";
import { o as A } from "./use-escape-D9xhz9ZU.js";
var K = /* @__PURE__ */ O("<div class=save-overlay><div role=dialog aria-modal=true class=save-modal><div class=save-header><h2>Save Drawing</h2><button class=close-btn type=button></button></div><form><div class=save-content><div class=input-group><label>Filename</label><input type=text class=filename-input autofocus></div><div class=save-actions><button class=cancel-btn type=button>Cancel</button><button class=confirm-btn type=submit>Save");
const T = (e) => {
  A(() => e.isOpen, () => e.onClose());
  const [i, o] = k("");
  let l;
  w(() => {
    e.isOpen && (o(e.initialFilename || "untitled"), requestAnimationFrame(() => l?.select()));
  });
  const c = () => {
    i().trim() && (e.onSave(i().trim()), e.onClose());
  }, g = (a) => {
    a.key === "Enter" ? c() : a.key === "Escape" && e.onClose();
  };
  return m(L, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var a = K(), r = a.firstChild, u = r.firstChild, h = u.firstChild, s = h.nextSibling, d = u.nextSibling, C = d.firstChild, f = C.firstChild, _ = f.firstChild, n = _.nextSibling, y = f.nextSibling, S = y.firstChild;
      a.$$click = (t) => {
        t.target === t.currentTarget && !window.getSelection()?.toString() && e.onClose();
      }, r.$$click = (t) => t.stopPropagation(), $(s, "click", e.onClose, !0), E(s, m(x, {
        size: 20
      })), d.addEventListener("submit", (t) => {
        t.preventDefault(), c();
      }), n.$$keydown = g, n.$$input = (t) => o(t.currentTarget.value);
      var v = l;
      return typeof v == "function" ? p(v, n) : l = n, $(S, "click", e.onClose, !0), b(() => D(s, "aria-label", F("common.close"))), b(() => n.value = i()), a;
    }
  });
};
z(["click", "input", "keydown"]);
export {
  T as default
};
