import { ah as E, al as W, ai as s, ao as G, aq as t, bg as Q, ar as X, av as h, as as Y, at as T, aB as B, az as Z, bt as ee, aw as c, bu as te, bv as ne, s as _, bw as se, b as M, bx as ae, by as ie, ay as le } from "./index-Ce46d0IM.js";
import { o as re } from "./use-escape-084lAlKX.js";
import { h as oe, c as ce } from "./history-DgqSQbL7.js";
import { r as he } from "./rotate-ccw-D6eGrGO6.js";
import { t as de } from "./trash-2-B_wpDspA.js";
var ue = /* @__PURE__ */ c('<div class=vh-overlay><div role=dialog aria-modal=true class=vh-modal><div class=vh-header><div class=vh-title><h2>Version History</h2></div><div class=vh-header-actions><button class=vh-snapshot type=button title="Save a snapshot of the current document now"> Snapshot now</button><button class=vh-close type=button></button></div></div><div class=vh-body></div><div class=vh-footer>Snapshots: every ~3 min while editing, newest 15 kept, stored locally (IndexedDB).'), ge = /* @__PURE__ */ c("<div class=vh-empty>Loading…"), me = /* @__PURE__ */ c('<div class=vh-empty>No versions yet. Snapshots are recorded automatically every few minutes while you edit — or take one now with "Snapshot now".'), $e = /* @__PURE__ */ c("<img class=vh-thumb alt loading=lazy>", !0, !1, !1), fe = /* @__PURE__ */ c("<span class=vh-badge>"), be = /* @__PURE__ */ c('<div class=vh-item title="Click to restore this version"><div class=vh-item-main><span class=vh-item-name></span><span class=vh-item-meta> · <!> page<!> · <!> element<!> · <!> KB</span></div><div class=vh-item-actions><button class=vh-icon-btn title=Restore></button><button class="vh-icon-btn vh-danger"title="Delete version">');
const O = (a) => {
  const i = Math.max(0, (Date.now() - new Date(a).getTime()) / 1e3);
  return i < 60 ? "just now" : i < 3600 ? `${Math.floor(i / 60)} min ago` : i < 86400 ? `${Math.floor(i / 3600)} h ago` : `${Math.floor(i / 86400)} d ago`;
}, Se = (a) => {
  re(() => a.isOpen, () => a.onClose());
  const [i, P] = E([]), [R, p] = E(!1), g = async () => {
    p(!0);
    try {
      P(await ee());
    } finally {
      p(!1);
    }
  };
  W(() => {
    a.isOpen && g();
  });
  const L = async () => {
    const n = te();
    await ne(JSON.stringify(n), {
      name: se(),
      docType: _.docType,
      elementCount: _.elements.length,
      pageCount: _.slides.length
    }, "manual"), M("Snapshot saved", "success"), g();
  }, y = async (n) => {
    if (!confirm(`Restore "${n.name}" from ${O(n.timestamp)}? What is on the canvas is kept as a version first.`)) return;
    const r = await ae(n.id);
    M(r ? "Version restored" : "Could not restore that version", r ? "success" : "error"), r && a.onClose();
  }, N = async (n, r) => {
    r.stopPropagation(), await ie(n.id), g();
  };
  return s(h, {
    get when() {
      return a.isOpen;
    },
    get children() {
      return s(G, {
        get children() {
          var n = ue(), r = n.firstChild, w = r.firstChild, m = w.firstChild, A = m.firstChild, F = m.nextSibling, d = F.firstChild, H = d.firstChild, $ = d.nextSibling, I = w.nextSibling;
          return n.$$keydown = (e) => {
            e.key === "Escape" && a.onClose();
          }, n.$$click = (e) => {
            e.target === e.currentTarget && a.onClose();
          }, r.$$click = (e) => e.stopPropagation(), t(m, s(oe, {
            size: 16
          }), A), d.$$click = L, t(d, s(ce, {
            size: 14
          }), H), Q($, "click", a.onClose, !0), t($, s(X, {
            size: 18
          })), t(I, s(h, {
            get when() {
              return !R();
            },
            get fallback() {
              return ge();
            },
            get children() {
              return s(h, {
                get when() {
                  return i().length > 0;
                },
                get fallback() {
                  return me();
                },
                get children() {
                  return s(Y, {
                    get each() {
                      return i();
                    },
                    children: (e) => (() => {
                      var u = be(), f = u.firstChild, b = f.firstChild, o = b.nextSibling, S = o.firstChild, C = S.nextSibling, K = C.nextSibling, x = K.nextSibling, j = x.nextSibling, k = j.nextSibling, q = k.nextSibling, z = q.nextSibling, J = z.nextSibling, V = J.nextSibling;
                      V.nextSibling;
                      var U = f.nextSibling, v = U.firstChild, D = v.nextSibling;
                      return u.$$click = () => y(e), t(u, s(h, {
                        get when() {
                          return e.thumb;
                        },
                        get children() {
                          var l = $e();
                          return T(() => B(l, "src", e.thumb)), l;
                        }
                      }), f), t(b, () => e.name || "Untitled", null), t(b, s(h, {
                        get when() {
                          return e.label;
                        },
                        get children() {
                          var l = fe();
                          return t(l, () => e.label), l;
                        }
                      }), null), t(o, () => O(e.timestamp), S), t(o, () => e.pageCount, C), t(o, () => e.pageCount === 1 ? "" : "s", x), t(o, () => e.elementCount, k), t(o, () => e.elementCount === 1 ? "" : "s", z), t(o, () => (e.sizeBytes / 1024).toFixed(0), V), v.$$click = (l) => {
                        l.stopPropagation(), y(e);
                      }, t(v, s(he, {
                        size: 14
                      })), D.$$click = (l) => N(e, l), t(D, s(de, {
                        size: 14
                      })), u;
                    })()
                  });
                }
              });
            }
          })), T(() => B($, "aria-label", Z("common.close"))), n;
        }
      });
    }
  });
};
le(["click", "keydown"]);
export {
  Se as default
};
