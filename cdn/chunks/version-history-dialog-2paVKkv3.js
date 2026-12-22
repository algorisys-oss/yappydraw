import { as as E, aw as q, at as a, az as Q, aB as t, bw as W, aC as X, aG as d, aD as Y, aE as M, aM as T, aK as Z, bK as ee, aH as c, af as te, bL as ne, s as v, ag as ae, b as B, bM as se, bN as ie, aJ as le } from "./index-D6jHPQov.js";
import { o as re } from "./use-escape-CAcllbUb.js";
import { h as oe, c as ce } from "./history-CkffPjUA.js";
import { r as de } from "./rotate-ccw-DfNVU42d.js";
import { t as he } from "./trash-2-ChBqqzYy.js";
var ue = /* @__PURE__ */ c('<div class=vh-overlay><div role=dialog aria-modal=true class=vh-modal><div class=vh-header><div class=vh-title><h2>Version History</h2></div><div class=vh-header-actions><button class=vh-snapshot type=button title="Save a snapshot of the current document now"> Snapshot now</button><button class=vh-close type=button></button></div></div><div class=vh-body></div><div class=vh-footer>Snapshots: every ~3 min while editing, newest 15 kept, stored locally (IndexedDB).'), ge = /* @__PURE__ */ c("<div class=vh-empty>Loading…"), me = /* @__PURE__ */ c('<div class=vh-empty>No versions yet. Snapshots are recorded automatically every few minutes while you edit — or take one now with "Snapshot now".'), $e = /* @__PURE__ */ c("<img class=vh-thumb alt loading=lazy>", !0, !1, !1), fe = /* @__PURE__ */ c("<span class=vh-badge>"), be = /* @__PURE__ */ c('<div class=vh-item title="Click to restore this version"><div class=vh-item-main><span class=vh-item-name></span><span class=vh-item-meta> · <!> page<!> · <!> element<!> · <!> KB</span></div><div class=vh-item-actions><button class=vh-icon-btn title=Restore></button><button class="vh-icon-btn vh-danger"title="Delete version">');
const K = (s) => {
  const i = Math.max(0, (Date.now() - new Date(s).getTime()) / 1e3);
  return i < 60 ? "just now" : i < 3600 ? `${Math.floor(i / 60)} min ago` : i < 86400 ? `${Math.floor(i / 3600)} h ago` : `${Math.floor(i / 86400)} d ago`;
}, Ce = (s) => {
  re(() => s.isOpen, () => s.onClose());
  const [i, L] = E([]), [N, p] = E(!1), g = async () => {
    p(!0);
    try {
      L(await ee());
    } finally {
      p(!1);
    }
  };
  q(() => {
    s.isOpen && g();
  });
  const O = async () => {
    const n = te();
    await ne(JSON.stringify(n), {
      name: ae(),
      docType: v.docType,
      elementCount: v.elements.length,
      pageCount: v.slides.length
    }, "manual"), B("Snapshot saved", "success"), g();
  }, w = async (n) => {
    if (!confirm(`Restore "${n.name}" from ${K(n.timestamp)}? The current document is replaced (undo works).`)) return;
    const r = await se(n.id);
    B(r ? "Version restored" : "Could not restore that version", r ? "success" : "error"), r && s.onClose();
  }, P = async (n, r) => {
    r.stopPropagation(), await ie(n.id), g();
  };
  return a(d, {
    get when() {
      return s.isOpen;
    },
    get children() {
      return a(Q, {
        get children() {
          var n = ue(), r = n.firstChild, y = r.firstChild, m = y.firstChild, R = m.firstChild, H = m.nextSibling, h = H.firstChild, A = h.firstChild, $ = h.nextSibling, F = y.nextSibling;
          return n.$$keydown = (e) => {
            e.key === "Escape" && s.onClose();
          }, n.$$click = (e) => {
            e.target === e.currentTarget && s.onClose();
          }, r.$$click = (e) => e.stopPropagation(), t(m, a(oe, {
            size: 16
          }), R), h.$$click = O, t(h, a(ce, {
            size: 14
          }), A), W($, "click", s.onClose, !0), t($, a(X, {
            size: 18
          })), t(F, a(d, {
            get when() {
              return !N();
            },
            get fallback() {
              return ge();
            },
            get children() {
              return a(d, {
                get when() {
                  return i().length > 0;
                },
                get fallback() {
                  return me();
                },
                get children() {
                  return a(Y, {
                    get each() {
                      return i();
                    },
                    children: (e) => (() => {
                      var u = be(), f = u.firstChild, b = f.firstChild, o = b.nextSibling, C = o.firstChild, S = C.nextSibling, I = S.nextSibling, x = I.nextSibling, J = x.nextSibling, k = J.nextSibling, j = k.nextSibling, z = j.nextSibling, G = z.nextSibling, D = G.nextSibling;
                      D.nextSibling;
                      var U = f.nextSibling, _ = U.firstChild, V = _.nextSibling;
                      return u.$$click = () => w(e), t(u, a(d, {
                        get when() {
                          return e.thumb;
                        },
                        get children() {
                          var l = $e();
                          return M(() => T(l, "src", e.thumb)), l;
                        }
                      }), f), t(b, () => e.name || "Untitled", null), t(b, a(d, {
                        get when() {
                          return e.label;
                        },
                        get children() {
                          var l = fe();
                          return t(l, () => e.label), l;
                        }
                      }), null), t(o, () => K(e.timestamp), C), t(o, () => e.pageCount, S), t(o, () => e.pageCount === 1 ? "" : "s", x), t(o, () => e.elementCount, k), t(o, () => e.elementCount === 1 ? "" : "s", z), t(o, () => (e.sizeBytes / 1024).toFixed(0), D), _.$$click = (l) => {
                        l.stopPropagation(), w(e);
                      }, t(_, a(de, {
                        size: 14
                      })), V.$$click = (l) => P(e, l), t(V, a(he, {
                        size: 14
                      })), u;
                    })()
                  });
                }
              });
            }
          })), M(() => T($, "aria-label", Z("common.close"))), n;
        }
      });
    }
  });
};
le(["click", "keydown"]);
export {
  Ce as default
};
