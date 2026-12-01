import { as as E, aw as q, at as s, az as Q, aB as t, bs as W, aC as X, aG as d, aD as Y, aE as T, aK as B, aL as Z, bG as ee, aH as c, af as te, bH as ne, s as v, ag as se, b as H, bI as ae, bJ as ie, aJ as le } from "./index-OAxzFrGi.js";
import { o as re } from "./use-escape-NluHzjpA.js";
import { h as oe, c as ce } from "./history-B5DIQgvP.js";
import { r as de } from "./rotate-ccw-Q5z8u-4E.js";
import { t as he } from "./trash-2-DkZYei8F.js";
var ue = /* @__PURE__ */ c('<div class=vh-overlay><div role=dialog aria-modal=true class=vh-modal><div class=vh-header><div class=vh-title><h2>Version History</h2></div><div class=vh-header-actions><button class=vh-snapshot type=button title="Save a snapshot of the current document now"> Snapshot now</button><button class=vh-close type=button></button></div></div><div class=vh-body></div><div class=vh-footer>Snapshots: every ~3 min while editing, newest 15 kept, stored locally (IndexedDB).'), ge = /* @__PURE__ */ c("<div class=vh-empty>Loading…"), me = /* @__PURE__ */ c('<div class=vh-empty>No versions yet. Snapshots are recorded automatically every few minutes while you edit — or take one now with "Snapshot now".'), $e = /* @__PURE__ */ c("<img class=vh-thumb alt loading=lazy>", !0, !1, !1), fe = /* @__PURE__ */ c("<span class=vh-badge>"), be = /* @__PURE__ */ c('<div class=vh-item title="Click to restore this version"><div class=vh-item-main><span class=vh-item-name></span><span class=vh-item-meta> · <!> page<!> · <!> element<!> · <!> KB</span></div><div class=vh-item-actions><button class=vh-icon-btn title=Restore></button><button class="vh-icon-btn vh-danger"title="Delete version">');
const L = (a) => {
  const i = Math.max(0, (Date.now() - new Date(a).getTime()) / 1e3);
  return i < 60 ? "just now" : i < 3600 ? `${Math.floor(i / 60)} min ago` : i < 86400 ? `${Math.floor(i / 3600)} h ago` : `${Math.floor(i / 86400)} d ago`;
}, Ce = (a) => {
  re(() => a.isOpen, () => a.onClose());
  const [i, M] = E([]), [O, p] = E(!1), g = async () => {
    p(!0);
    try {
      M(await ee());
    } finally {
      p(!1);
    }
  };
  q(() => {
    a.isOpen && g();
  });
  const P = async () => {
    const n = te();
    await ne(JSON.stringify(n), {
      name: se(),
      docType: v.docType,
      elementCount: v.elements.length,
      pageCount: v.slides.length
    }, "manual"), H("Snapshot saved", "success"), g();
  }, w = async (n) => {
    if (!confirm(`Restore "${n.name}" from ${L(n.timestamp)}? The current document is replaced (undo works).`)) return;
    const r = await ae(n.id);
    H(r ? "Version restored" : "Could not restore that version", r ? "success" : "error"), r && a.onClose();
  }, R = async (n, r) => {
    r.stopPropagation(), await ie(n.id), g();
  };
  return s(d, {
    get when() {
      return a.isOpen;
    },
    get children() {
      return s(Q, {
        get children() {
          var n = ue(), r = n.firstChild, y = r.firstChild, m = y.firstChild, I = m.firstChild, J = m.nextSibling, h = J.firstChild, K = h.firstChild, $ = h.nextSibling, N = y.nextSibling;
          return n.$$keydown = (e) => {
            e.key === "Escape" && a.onClose();
          }, n.$$click = (e) => {
            e.target === e.currentTarget && a.onClose();
          }, r.$$click = (e) => e.stopPropagation(), t(m, s(oe, {
            size: 16
          }), I), h.$$click = P, t(h, s(ce, {
            size: 14
          }), K), W($, "click", a.onClose, !0), t($, s(X, {
            size: 18
          })), t(N, s(d, {
            get when() {
              return !O();
            },
            get fallback() {
              return ge();
            },
            get children() {
              return s(d, {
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
                      var u = be(), f = u.firstChild, b = f.firstChild, o = b.nextSibling, C = o.firstChild, S = C.nextSibling, A = S.nextSibling, x = A.nextSibling, F = x.nextSibling, k = F.nextSibling, G = k.nextSibling, z = G.nextSibling, j = z.nextSibling, D = j.nextSibling;
                      D.nextSibling;
                      var U = f.nextSibling, _ = U.firstChild, V = _.nextSibling;
                      return u.$$click = () => w(e), t(u, s(d, {
                        get when() {
                          return e.thumb;
                        },
                        get children() {
                          var l = $e();
                          return T(() => B(l, "src", e.thumb)), l;
                        }
                      }), f), t(b, () => e.name || "Untitled", null), t(b, s(d, {
                        get when() {
                          return e.label;
                        },
                        get children() {
                          var l = fe();
                          return t(l, () => e.label), l;
                        }
                      }), null), t(o, () => L(e.timestamp), C), t(o, () => e.pageCount, S), t(o, () => e.pageCount === 1 ? "" : "s", x), t(o, () => e.elementCount, k), t(o, () => e.elementCount === 1 ? "" : "s", z), t(o, () => (e.sizeBytes / 1024).toFixed(0), D), _.$$click = (l) => {
                        l.stopPropagation(), w(e);
                      }, t(_, s(de, {
                        size: 14
                      })), V.$$click = (l) => R(e, l), t(V, s(he, {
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
  Ce as default
};
