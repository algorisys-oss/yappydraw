import { an as k, aR as w, av as m, c7 as $, aw as x, c2 as E, bO as p, aA as b, aB as D, ax as F, aD as O, aL as A, aN as L } from "./index-DWLrgdNT.js";
import { o as R } from "./use-escape-Bmu-IvCp.js";
var K = /* @__PURE__ */ A("<div class=save-overlay><div role=dialog aria-modal=true class=save-modal><div class=save-header><h2>Save Drawing</h2><button class=close-btn type=button></button></div><form><div class=save-content><div class=input-group><label>Filename</label><input type=text class=filename-input autofocus></div><div class=save-actions><button class=cancel-btn type=button>Cancel</button><button class=confirm-btn type=submit>Save");
const z = (e) => {
  R(() => e.isOpen, () => e.onClose());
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
  return m(O, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var a = K(), r = a.firstChild, u = r.firstChild, h = u.firstChild, s = h.nextSibling, d = u.nextSibling, C = d.firstChild, f = C.firstChild, _ = f.firstChild, n = _.nextSibling, S = f.nextSibling, y = S.firstChild;
      a.$$click = (t) => {
        t.target === t.currentTarget && !window.getSelection()?.toString() && e.onClose();
      }, r.$$click = (t) => t.stopPropagation(), $(s, "click", e.onClose, !0), x(s, m(E, {
        size: 20
      })), d.addEventListener("submit", (t) => {
        t.preventDefault(), c();
      }), n.$$keydown = g, n.$$input = (t) => o(t.currentTarget.value);
      var v = l;
      return typeof v == "function" ? p(v, n) : l = n, $(y, "click", e.onClose, !0), b(() => D(s, "aria-label", F("common.close"))), b(() => n.value = i()), a;
    }
  });
};
L(["click", "input", "keydown"]);
export {
  z as default
};
