import { aw as d, bA as t, aE as $, aF as h, aH as C, aP as f, aN as y, aJ as _, aK as k, aM as m } from "./index-CxoPk_iD.js";
import { o as S } from "./use-escape-2Jy7iUxE.js";
var x = /* @__PURE__ */ k('<div class=unsaved-overlay><div role=dialog aria-modal=true class=unsaved-modal><div class=unsaved-header><h2>Unsaved Changes</h2><button class=close-btn type=button></button></div><p class=unsaved-body>You have unsaved changes. Would you like to save before continuing?</p><div class=unsaved-actions><button class="unsaved-btn unsaved-btn-cancel"type=button>Cancel</button><button class="unsaved-btn unsaved-btn-discard"type=button>Discard</button><button class="unsaved-btn unsaved-btn-save"type=button>Save & Continue');
const D = (e) => {
  S(() => e.isOpen, () => e.onCancel());
  const u = (a) => {
    a.key === "Escape" && e.onCancel();
  };
  return d(_, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var a = x(), l = a.firstChild, i = l.firstChild, r = i.firstChild, s = r.nextSibling, v = i.nextSibling, b = v.nextSibling, c = b.firstChild, o = c.nextSibling, g = o.nextSibling;
      return a.$$keydown = u, a.$$click = (n) => {
        n.target === n.currentTarget && e.onCancel();
      }, l.$$click = (n) => n.stopPropagation(), t(s, "click", e.onCancel, !0), $(s, d(h, {
        size: 20
      })), t(c, "click", e.onCancel, !0), t(o, "click", e.onDiscard, !0), t(g, "click", e.onSave, !0), C(() => f(s, "aria-label", y("common.close"))), a;
    }
  });
};
m(["click", "keydown"]);
export {
  D as default
};
