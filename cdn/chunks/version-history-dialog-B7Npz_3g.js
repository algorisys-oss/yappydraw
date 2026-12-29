import { aw as E, aA as U, ax as a, aD as q, aF as t, bu as W, aG as X, aK as d, aH as Y, aI as T, aQ as O, aO as Z, bH as ee, aL as c, ak as te, bI as ne, s as v, aj as ae, b as H, bJ as se, bK as ie, aN as le } from "./index-9Ko2yRMJ.js";
import { o as re } from "./use-escape-CuNpHyVT.js";
import { h as oe, c as ce } from "./history-DVB0y5jw.js";
import { r as de } from "./rotate-ccw-C2CONhkp.js";
import { t as he } from "./trash-2-CRqgM7Lc.js";
var ue = /* @__PURE__ */ c('<div class=vh-overlay><div role=dialog aria-modal=true class=vh-modal><div class=vh-header><div class=vh-title><h2>Version History</h2></div><div class=vh-header-actions><button class=vh-snapshot type=button title="Save a snapshot of the current document now"> Snapshot now</button><button class=vh-close type=button></button></div></div><div class=vh-body></div><div class=vh-footer>Snapshots: every ~3 min while editing, newest 15 kept, stored locally (IndexedDB).'), me = /* @__PURE__ */ c("<div class=vh-empty>Loading…"), ge = /* @__PURE__ */ c('<div class=vh-empty>No versions yet. Snapshots are recorded automatically every few minutes while you edit — or take one now with "Snapshot now".'), $e = /* @__PURE__ */ c("<img class=vh-thumb alt loading=lazy>", !0, !1, !1), fe = /* @__PURE__ */ c("<span class=vh-badge>"), be = /* @__PURE__ */ c('<div class=vh-item title="Click to restore this version"><div class=vh-item-main><span class=vh-item-name></span><span class=vh-item-meta> · <!> page<!> · <!> element<!> · <!> KB</span></div><div class=vh-item-actions><button class=vh-icon-btn title=Restore></button><button class="vh-icon-btn vh-danger"title="Delete version">');
const I = (s) => {
  const i = Math.max(0, (Date.now() - new Date(s).getTime()) / 1e3);
  return i < 60 ? "just now" : i < 3600 ? `${Math.floor(i / 60)} min ago` : i < 86400 ? `${Math.floor(i / 3600)} h ago` : `${Math.floor(i / 86400)} d ago`;
}, Se = (s) => {
  re(() => s.isOpen, () => s.onClose());
  const [i, K] = E([]), [L, p] = E(!1), m = async () => {
    p(!0);
    try {
      K(await ee());
    } finally {
      p(!1);
    }
  };
  U(() => {
    s.isOpen && m();
  });
  const M = async () => {
    const n = te();
    await ne(JSON.stringify(n), {
      name: ae(),
      docType: v.docType,
      elementCount: v.elements.length,
      pageCount: v.slides.length
    }, "manual"), H("Snapshot saved", "success"), m();
  }, w = async (n) => {
    if (!confirm(`Restore "${n.name}" from ${I(n.timestamp)}? The current document is replaced (undo works).`)) return;
    const r = await se(n.id);
    H(r ? "Version restored" : "Could not restore that version", r ? "success" : "error"), r && s.onClose();
  }, N = async (n, r) => {
    r.stopPropagation(), await ie(n.id), m();
  };
  return a(d, {
    get when() {
      return s.isOpen;
    },
    get children() {
      return a(q, {
        get children() {
          var n = ue(), r = n.firstChild, y = r.firstChild, g = y.firstChild, P = g.firstChild, R = g.nextSibling, h = R.firstChild, A = h.firstChild, $ = h.nextSibling, B = y.nextSibling;
          return n.$$keydown = (e) => {
            e.key === "Escape" && s.onClose();
          }, n.$$click = (e) => {
            e.target === e.currentTarget && s.onClose();
          }, r.$$click = (e) => e.stopPropagation(), t(g, a(oe, {
            size: 16
          }), P), h.$$click = M, t(h, a(ce, {
            size: 14
          }), A), W($, "click", s.onClose, !0), t($, a(X, {
            size: 18
          })), t(B, a(d, {
            get when() {
              return !L();
            },
            get fallback() {
              return me();
            },
            get children() {
              return a(d, {
                get when() {
                  return i().length > 0;
                },
                get fallback() {
                  return ge();
                },
                get children() {
                  return a(Y, {
                    get each() {
                      return i();
                    },
                    children: (e) => (() => {
                      var u = be(), f = u.firstChild, b = f.firstChild, o = b.nextSibling, S = o.firstChild, C = S.nextSibling, F = C.nextSibling, x = F.nextSibling, j = x.nextSibling, k = j.nextSibling, J = k.nextSibling, D = J.nextSibling, G = D.nextSibling, V = G.nextSibling;
                      V.nextSibling;
                      var Q = f.nextSibling, _ = Q.firstChild, z = _.nextSibling;
                      return u.$$click = () => w(e), t(u, a(d, {
                        get when() {
                          return e.thumb;
                        },
                        get children() {
                          var l = $e();
                          return T(() => O(l, "src", e.thumb)), l;
                        }
                      }), f), t(b, () => e.name || "Untitled", null), t(b, a(d, {
                        get when() {
                          return e.label;
                        },
                        get children() {
                          var l = fe();
                          return t(l, () => e.label), l;
                        }
                      }), null), t(o, () => I(e.timestamp), S), t(o, () => e.pageCount, C), t(o, () => e.pageCount === 1 ? "" : "s", x), t(o, () => e.elementCount, k), t(o, () => e.elementCount === 1 ? "" : "s", D), t(o, () => (e.sizeBytes / 1024).toFixed(0), V), _.$$click = (l) => {
                        l.stopPropagation(), w(e);
                      }, t(_, a(de, {
                        size: 14
                      })), z.$$click = (l) => N(e, l), t(z, a(he, {
                        size: 14
                      })), u;
                    })()
                  });
                }
              });
            }
          })), T(() => O($, "aria-label", Z("common.close"))), n;
        }
      });
    }
  });
};
le(["click", "keydown"]);
export {
  Se as default
};
