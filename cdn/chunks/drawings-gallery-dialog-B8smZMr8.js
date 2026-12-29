import { aw as g, aA as ie, ax as n, aD as oe, aF as t, aK as d, aG as ce, aH as de, aI as k, aQ as E, aa as ge, aO as ue, bS as pe, bT as he, bU as me, aL as i, bV as $e, s as fe, b as f, am as be, ab as ve, aM as we, aN as _e } from "./index-9Ko2yRMJ.js";
import { listDrawings as ye, galleryReadable as ke, saveCurrentToGallery as Se, StorageUnavailableError as De, keepCurrentDrawing as Ce, switchToDrawing as xe, renameDrawing as ze, duplicateDrawing as Ee, deleteDrawing as Ie } from "./drawings-store-BJVVQ-6y.js";
import { o as Pe } from "./use-escape-CuNpHyVT.js";
import { f as I } from "./folder-open-D7CDnJoR.js";
import { c as Ne } from "./check-CNXSaHlJ.js";
import { s as Te, c as Ge } from "./save-maauTPGN.js";
import { p as Me } from "./pencil-dEf3JPlR.js";
import { p as Ae } from "./plus-CC_m80-Z.js";
import { t as Le } from "./trash-2-CRqgM7Lc.js";
import { t as Re } from "./triangle-alert-CrT_6nSY.js";
var Be = /* @__PURE__ */ i("<span class=dg-count>"), Oe = /* @__PURE__ */ i("<div class=dg-grid>"), Fe = /* @__PURE__ */ i('<div class=dg-overlay><div role=dialog aria-modal=true class=dg-modal><div class=dg-header><div class=dg-title><h2>My Drawings</h2></div><div class=dg-header-actions><button class=dg-btn type=button title="Save the current canvas into the gallery"> Save current</button><button class="dg-btn dg-primary"type=button title="Start a new blank drawing"> New drawing</button><button class=dg-close type=button></button></div></div><div class=dg-body></div><div class=dg-footer>'), He = /* @__PURE__ */ i("<div class=dg-empty>Loading…"), Ue = /* @__PURE__ */ i("<div class=dg-empty><p>No saved drawings yet.</p><p class=dg-empty-sub>Draw something, then <strong>Save current</strong> — it'll appear here to reopen anytime."), Ye = /* @__PURE__ */ i("<div class=dg-empty><p><strong>Your drawings can't be read right now.</strong></p><p class=dg-empty-sub>Nothing has been deleted — the browser wouldn't open local storage for this page. Close any other Yappy tabs and reload. If you're in a private window, saved drawings aren't available there."), Ke = /* @__PURE__ */ i("<img alt loading=lazy>", !0, !1, !1), je = /* @__PURE__ */ i("<span class=dg-tag>Game"), qe = /* @__PURE__ */ i("<input class=dg-rename autofocus>"), Qe = /* @__PURE__ */ i('<button class=dg-icon title="Save name">'), Ve = /* @__PURE__ */ i('<div class=dg-card><div class=dg-thumb></div><div class=dg-card-body><span class=dg-meta> · <!> pg · <!> el</span></div><div class=dg-actions><button class=dg-icon title=Duplicate></button><button class="dg-icon dg-danger"title=Delete>'), Je = /* @__PURE__ */ i("<div class=dg-thumb-empty>"), We = /* @__PURE__ */ i("<span class=dg-name>"), Xe = /* @__PURE__ */ i("<button class=dg-icon title=Rename>");
const Ze = (u) => {
  const c = Math.max(0, (Date.now() - new Date(u).getTime()) / 1e3);
  return c < 60 ? "just now" : c < 3600 ? `${Math.floor(c / 60)} min ago` : c < 86400 ? `${Math.floor(c / 3600)} h ago` : `${Math.floor(c / 86400)} d ago`;
}, dt = () => {
  const u = () => pe(), c = () => $e(!1);
  Pe(u, c);
  const [b, U] = g([]), [Y, P] = g(!1), [N, S] = g(null), [T, G] = g(""), [K, j] = g(""), [q, Q] = g(!1), p = async () => {
    P(!0);
    try {
      U(await ye()), Q(!await ke());
    } finally {
      P(!1);
    }
  }, M = async () => {
    const [a, s] = await Promise.all([he(), me()]), h = s ? ` · ${(s.usageBytes / 1024 / 1024).toFixed(1)} MB used` : "";
    j(a ? `Stored locally (IndexedDB), marked durable${h}. Export or use cloud for backups.` : `Stored locally (IndexedDB)${h}. Install the app or export your work to keep it safe.`);
  };
  ie(() => {
    u() && (p(), M());
  });
  const V = async (a) => {
    await xe(a) && c();
  }, J = async () => {
    if (fe.elements.length === 0) {
      f("Nothing on the canvas to save", "info");
      return;
    }
    await be();
    try {
      const a = await Se();
      f(`Saved "${a.name}"`, "success");
    } catch (a) {
      f(a instanceof De ? "Could not save — the browser blocked local storage. Close other Yappy tabs and reload, then export your work to a file." : "Could not save that drawing", "error", 8e3);
    }
    p(), M();
  }, W = async () => {
    try {
      await Ce();
    } catch {
      f("Could not save the current drawing — export it to a file before starting a new one", "error", 8e3);
      return;
    }
    ve(null), we("slides"), f("Started a new drawing", "success"), c();
  }, X = (a, s) => {
    s.stopPropagation(), S(a.id), G(a.name);
  }, D = async (a) => {
    const s = T().trim();
    s && s !== a.name && (await ze(a.id, s), p()), S(null);
  }, Z = async (a, s) => {
    s.stopPropagation(), await Ee(a.id), p();
  }, ee = async (a, s) => {
    s.stopPropagation(), confirm(`Delete "${a.name}"? This can't be undone.`) && (await Ie(a.id), p());
  };
  return n(d, {
    get when() {
      return u();
    },
    get children() {
      return n(oe, {
        get children() {
          var a = Fe(), s = a.firstChild, h = s.firstChild, v = h.firstChild, te = v.firstChild, ae = v.nextSibling, w = ae.firstChild, re = w.firstChild, _ = w.nextSibling, ne = _.firstChild, C = _.nextSibling, A = h.nextSibling, le = A.nextSibling;
          return a.$$click = (l) => {
            l.target === l.currentTarget && c();
          }, s.$$click = (l) => l.stopPropagation(), t(v, n(I, {
            size: 16
          }), te), t(v, n(d, {
            get when() {
              return b().length > 0;
            },
            get children() {
              var l = Be();
              return t(l, () => b().length), l;
            }
          }), null), w.$$click = J, t(w, n(Te, {
            size: 14
          }), re), _.$$click = W, t(_, n(Ae, {
            size: 14
          }), ne), C.$$click = c, t(C, n(ce, {
            size: 18
          })), t(A, n(d, {
            get when() {
              return !Y();
            },
            get fallback() {
              return He();
            },
            get children() {
              return n(d, {
                get when() {
                  return b().length > 0;
                },
                get fallback() {
                  return n(d, {
                    get when() {
                      return !q();
                    },
                    get fallback() {
                      return (() => {
                        var l = Ye(), r = l.firstChild;
                        return t(l, n(Re, {
                          size: 40,
                          style: {
                            opacity: "0.6",
                            color: "#f59e0b"
                          }
                        }), r), l;
                      })();
                    },
                    get children() {
                      var l = Ue(), r = l.firstChild;
                      return t(l, n(I, {
                        size: 40,
                        style: {
                          opacity: "0.4"
                        }
                      }), r), l;
                    }
                  });
                },
                get children() {
                  var l = Oe();
                  return t(l, n(de, {
                    get each() {
                      return b();
                    },
                    children: (r) => (() => {
                      var m = Ve(), x = m.firstChild, z = x.nextSibling, $ = z.firstChild, L = $.firstChild, R = L.nextSibling, se = R.nextSibling, B = se.nextSibling;
                      B.nextSibling;
                      var O = z.nextSibling, y = O.firstChild, F = y.nextSibling;
                      return m.$$click = () => V(r), t(x, n(d, {
                        get when() {
                          return r.thumb;
                        },
                        get fallback() {
                          return (() => {
                            var e = Je();
                            return t(e, n(I, {
                              size: 22
                            })), e;
                          })();
                        },
                        get children() {
                          var e = Ke();
                          return k(() => E(e, "src", r.thumb)), e;
                        }
                      }), null), t(x, n(d, {
                        get when() {
                          return r.isGame;
                        },
                        get children() {
                          return je();
                        }
                      }), null), t(z, n(d, {
                        get when() {
                          return N() === r.id;
                        },
                        get fallback() {
                          return (() => {
                            var e = We();
                            return t(e, () => r.name), e;
                          })();
                        },
                        get children() {
                          var e = qe();
                          return e.addEventListener("blur", () => D(r)), e.$$keydown = (o) => {
                            o.key === "Enter" && D(r), o.key === "Escape" && S(null);
                          }, e.$$input = (o) => G(o.currentTarget.value), e.$$click = (o) => o.stopPropagation(), k(() => e.value = T()), e;
                        }
                      }), $), t($, () => Ze(r.updatedAt), L), t($, () => r.pageCount, R), t($, () => r.elementCount, B), t(O, n(d, {
                        get when() {
                          return N() === r.id;
                        },
                        get fallback() {
                          return (() => {
                            var e = Xe();
                            return e.$$click = (o) => X(r, o), t(e, n(Me, {
                              size: 13
                            })), e;
                          })();
                        },
                        get children() {
                          var e = Qe();
                          return e.$$click = (o) => {
                            o.stopPropagation(), D(r);
                          }, t(e, n(Ne, {
                            size: 13
                          })), e;
                        }
                      }), y), y.$$click = (e) => Z(r, e), t(y, n(Ge, {
                        size: 13
                      })), F.$$click = (e) => ee(r, e), t(F, n(Le, {
                        size: 13
                      })), k((e) => {
                        var o = ge() === r.id, H = `Open "${r.name}"`;
                        return o !== e.e && m.classList.toggle("dg-active", e.e = o), H !== e.t && E(m, "title", e.t = H), e;
                      }, {
                        e: void 0,
                        t: void 0
                      }), m;
                    })()
                  })), l;
                }
              });
            }
          })), t(le, K), k(() => E(C, "aria-label", ue("common.close"))), a;
        }
      });
    }
  });
};
_e(["click", "input", "keydown"]);
export {
  dt as default
};
