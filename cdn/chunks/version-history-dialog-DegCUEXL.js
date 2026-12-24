import { av as E, az as q, aw as a, aC as Q, aE as t, bs as W, aF as X, aJ as d, aG as Y, aH as T, aP as M, aN as Z, bG as ee, aK as c, ai as te, bH as ne, s as _, aj as ae, b as P, bI as se, bJ as ie, aM as le } from "./index-DJy3oY9v.js";
import { o as re } from "./use-escape-C9h-1DsH.js";
import { h as oe, c as ce } from "./history-D-G7Mz-Y.js";
import { r as de } from "./rotate-ccw-BCwchOTl.js";
import { t as he } from "./trash-2-D1TnqPiu.js";
var ue = /* @__PURE__ */ c('<div class=vh-overlay><div role=dialog aria-modal=true class=vh-modal><div class=vh-header><div class=vh-title><h2>Version History</h2></div><div class=vh-header-actions><button class=vh-snapshot type=button title="Save a snapshot of the current document now"> Snapshot now</button><button class=vh-close type=button></button></div></div><div class=vh-body></div><div class=vh-footer>Snapshots: every ~3 min while editing, newest 15 kept, stored locally (IndexedDB).'), me = /* @__PURE__ */ c("<div class=vh-empty>Loading…"), ge = /* @__PURE__ */ c('<div class=vh-empty>No versions yet. Snapshots are recorded automatically every few minutes while you edit — or take one now with "Snapshot now".'), $e = /* @__PURE__ */ c("<img class=vh-thumb alt loading=lazy>", !0, !1, !1), fe = /* @__PURE__ */ c("<span class=vh-badge>"), be = /* @__PURE__ */ c('<div class=vh-item title="Click to restore this version"><div class=vh-item-main><span class=vh-item-name></span><span class=vh-item-meta> · <!> page<!> · <!> element<!> · <!> KB</span></div><div class=vh-item-actions><button class=vh-icon-btn title=Restore></button><button class="vh-icon-btn vh-danger"title="Delete version">');
const H = (s) => {
  const i = Math.max(0, (Date.now() - new Date(s).getTime()) / 1e3);
  return i < 60 ? "just now" : i < 3600 ? `${Math.floor(i / 60)} min ago` : i < 86400 ? `${Math.floor(i / 3600)} h ago` : `${Math.floor(i / 86400)} d ago`;
}, Ce = (s) => {
  re(() => s.isOpen, () => s.onClose());
  const [i, N] = E([]), [O, p] = E(!1), m = async () => {
    p(!0);
    try {
      N(await ee());
    } finally {
      p(!1);
    }
  };
  q(() => {
    s.isOpen && m();
  });
  const R = async () => {
    const n = te();
    await ne(JSON.stringify(n), {
      name: ae(),
      docType: _.docType,
      elementCount: _.elements.length,
      pageCount: _.slides.length
    }, "manual"), P("Snapshot saved", "success"), m();
  }, w = async (n) => {
    if (!confirm(`Restore "${n.name}" from ${H(n.timestamp)}? The current document is replaced (undo works).`)) return;
    const r = await se(n.id);
    P(r ? "Version restored" : "Could not restore that version", r ? "success" : "error"), r && s.onClose();
  }, B = async (n, r) => {
    r.stopPropagation(), await ie(n.id), m();
  };
  return a(d, {
    get when() {
      return s.isOpen;
    },
    get children() {
      return a(Q, {
        get children() {
          var n = ue(), r = n.firstChild, y = r.firstChild, g = y.firstChild, F = g.firstChild, I = g.nextSibling, h = I.firstChild, J = h.firstChild, $ = h.nextSibling, K = y.nextSibling;
          return n.$$keydown = (e) => {
            e.key === "Escape" && s.onClose();
          }, n.$$click = (e) => {
            e.target === e.currentTarget && s.onClose();
          }, r.$$click = (e) => e.stopPropagation(), t(g, a(oe, {
            size: 16
          }), F), h.$$click = R, t(h, a(ce, {
            size: 14
          }), J), W($, "click", s.onClose, !0), t($, a(X, {
            size: 18
          })), t(K, a(d, {
            get when() {
              return !O();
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
                      var u = be(), f = u.firstChild, b = f.firstChild, o = b.nextSibling, C = o.firstChild, S = C.nextSibling, L = S.nextSibling, x = L.nextSibling, j = x.nextSibling, k = j.nextSibling, A = k.nextSibling, z = A.nextSibling, G = z.nextSibling, V = G.nextSibling;
                      V.nextSibling;
                      var U = f.nextSibling, v = U.firstChild, D = v.nextSibling;
                      return u.$$click = () => w(e), t(u, a(d, {
                        get when() {
                          return e.thumb;
                        },
                        get children() {
                          var l = $e();
                          return T(() => M(l, "src", e.thumb)), l;
                        }
                      }), f), t(b, () => e.name || "Untitled", null), t(b, a(d, {
                        get when() {
                          return e.label;
                        },
                        get children() {
                          var l = fe();
                          return t(l, () => e.label), l;
                        }
                      }), null), t(o, () => H(e.timestamp), C), t(o, () => e.pageCount, S), t(o, () => e.pageCount === 1 ? "" : "s", x), t(o, () => e.elementCount, k), t(o, () => e.elementCount === 1 ? "" : "s", z), t(o, () => (e.sizeBytes / 1024).toFixed(0), V), v.$$click = (l) => {
                        l.stopPropagation(), w(e);
                      }, t(v, a(de, {
                        size: 14
                      })), D.$$click = (l) => B(e, l), t(D, a(he, {
                        size: 14
                      })), u;
                    })()
                  });
                }
              });
            }
          })), T(() => M($, "aria-label", Z("common.close"))), n;
        }
      });
    }
  });
};
le(["click", "keydown"]);
export {
  Ce as default
};
