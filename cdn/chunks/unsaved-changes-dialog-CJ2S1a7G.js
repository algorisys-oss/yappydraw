import { al as d, b_ as t, am as $, bV as h, aq as C, ar as f, an as _, at as m, aB as y, aD as k } from "./index-MMqeJ76g.js";
import { o as S } from "./use-escape-qLEm5L0G.js";
var x = /* @__PURE__ */ y('<div class=unsaved-overlay><div role=dialog aria-modal=true class=unsaved-modal><div class=unsaved-header><h2>Unsaved Changes</h2><button class=close-btn type=button></button></div><p class=unsaved-body>You have unsaved changes. Would you like to save before continuing?</p><div class=unsaved-actions><button class="unsaved-btn unsaved-btn-cancel"type=button>Cancel</button><button class="unsaved-btn unsaved-btn-discard"type=button>Discard</button><button class="unsaved-btn unsaved-btn-save"type=button>Save & Continue');
const E = (e) => {
  S(() => e.isOpen, () => e.onCancel());
  const u = (n) => {
    n.key === "Escape" && e.onCancel();
  };
  return d(m, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var n = x(), l = n.firstChild, i = l.firstChild, r = i.firstChild, s = r.nextSibling, b = i.nextSibling, v = b.nextSibling, c = v.firstChild, o = c.nextSibling, g = o.nextSibling;
      return n.$$keydown = u, n.$$click = (a) => {
        a.target === a.currentTarget && e.onCancel();
      }, l.$$click = (a) => a.stopPropagation(), t(s, "click", e.onCancel, !0), $(s, d(h, {
        size: 20
      })), t(c, "click", e.onCancel, !0), t(o, "click", e.onDiscard, !0), t(g, "click", e.onSave, !0), C(() => f(s, "aria-label", _("common.close"))), n;
    }
  });
};
k(["click", "keydown"]);
export {
  E as default
};
