import { as as u, aw as ce, at as n, az as de, aB as t, aG as d, aC as ge, aD as ue, aE as k, aM as E, a7 as pe, aK as he, bV as me, bW as $e, bX as fe, aH as i, bY as be, s as j, b as g, aj as ve, a8 as we, aI as _e, aJ as ye } from "./index-D6jHPQov.js";
import { listDrawings as ke, galleryReadable as Se, saveCurrentToGallery as F, StorageUnavailableError as Ce, openDrawing as De, renameDrawing as xe, duplicateDrawing as ze, deleteDrawing as Ee } from "./drawings-store-BDhLBr1b.js";
import { o as Ie } from "./use-escape-CAcllbUb.js";
import { f as I } from "./folder-open-N0PWbN_u.js";
import { c as Pe } from "./check-yT9-1JlR.js";
import { s as Ne, c as Ge } from "./save-B-ln3nrW.js";
import { p as Me } from "./pencil-BlPsxoIi.js";
import { p as Te } from "./plus-nup-gy6I.js";
import { t as Be } from "./trash-2-ChBqqzYy.js";
import { t as Re } from "./triangle-alert-CUifpgmm.js";
var Ae = /* @__PURE__ */ i("<span class=dg-count>"), Le = /* @__PURE__ */ i("<div class=dg-grid>"), Oe = /* @__PURE__ */ i('<div class=dg-overlay><div role=dialog aria-modal=true class=dg-modal><div class=dg-header><div class=dg-title><h2>My Drawings</h2></div><div class=dg-header-actions><button class=dg-btn type=button title="Save the current canvas into the gallery"> Save current</button><button class="dg-btn dg-primary"type=button title="Start a new blank drawing"> New drawing</button><button class=dg-close type=button></button></div></div><div class=dg-body></div><div class=dg-footer>'), Ye = /* @__PURE__ */ i("<div class=dg-empty>Loading…"), He = /* @__PURE__ */ i("<div class=dg-empty><p>No saved drawings yet.</p><p class=dg-empty-sub>Draw something, then <strong>Save current</strong> — it'll appear here to reopen anytime."), je = /* @__PURE__ */ i("<div class=dg-empty><p><strong>Your drawings can't be read right now.</strong></p><p class=dg-empty-sub>Nothing has been deleted — the browser wouldn't open local storage for this page. Close any other Yappy tabs and reload. If you're in a private window, saved drawings aren't available there."), Fe = /* @__PURE__ */ i("<img alt loading=lazy>", !0, !1, !1), Ke = /* @__PURE__ */ i("<span class=dg-tag>Game"), Ue = /* @__PURE__ */ i("<input class=dg-rename autofocus>"), qe = /* @__PURE__ */ i('<button class=dg-icon title="Save name">'), Je = /* @__PURE__ */ i('<div class=dg-card><div class=dg-thumb></div><div class=dg-card-body><span class=dg-meta> · <!> pg · <!> el</span></div><div class=dg-actions><button class=dg-icon title=Duplicate></button><button class="dg-icon dg-danger"title=Delete>'), Ve = /* @__PURE__ */ i("<div class=dg-thumb-empty>"), We = /* @__PURE__ */ i("<span class=dg-name>"), Xe = /* @__PURE__ */ i("<button class=dg-icon title=Rename>");
const Qe = (p) => {
  const c = Math.max(0, (Date.now() - new Date(p).getTime()) / 1e3);
  return c < 60 ? "just now" : c < 3600 ? `${Math.floor(c / 60)} min ago` : c < 86400 ? `${Math.floor(c / 3600)} h ago` : `${Math.floor(c / 86400)} d ago`;
}, ct = () => {
  const p = () => me(), c = () => be(!1);
  Ie(p, c);
  const [b, K] = u([]), [U, P] = u(!1), [N, S] = u(null), [G, M] = u(""), [q, J] = u(""), [V, W] = u(!1), h = async () => {
    P(!0);
    try {
      K(await ke()), W(!await Se());
    } finally {
      P(!1);
    }
  }, T = async () => {
    const [a, s] = await Promise.all([$e(), fe()]), m = s ? ` · ${(s.usageBytes / 1024 / 1024).toFixed(1)} MB used` : "";
    J(a ? `Stored locally (IndexedDB), marked durable${m}. Export or use cloud for backups.` : `Stored locally (IndexedDB)${m}. Install the app or export your work to keep it safe.`);
  };
  ce(() => {
    p() && (h(), T());
  });
  const X = async (a) => {
    await De(a.id) ? (g(`Opened "${a.name}"`, "success"), c()) : g("Could not open that drawing", "error");
  }, Q = async () => {
    if (j.elements.length === 0) {
      g("Nothing on the canvas to save", "info");
      return;
    }
    await ve();
    try {
      const a = await F();
      g(`Saved "${a.name}"`, "success");
    } catch (a) {
      g(a instanceof Ce ? "Could not save — the browser blocked local storage. Close other Yappy tabs and reload, then export your work to a file." : "Could not save that drawing", "error", 8e3);
    }
    h(), T();
  }, Z = async () => {
    if (j.elements.length > 0)
      try {
        await F();
      } catch {
        g("Could not save the current drawing — export it to a file before starting a new one", "error", 8e3);
        return;
      }
    we(null), _e("slides"), g("Started a new drawing", "success"), c();
  }, ee = (a, s) => {
    s.stopPropagation(), S(a.id), M(a.name);
  }, C = async (a) => {
    const s = G().trim();
    s && s !== a.name && (await xe(a.id, s), h()), S(null);
  }, te = async (a, s) => {
    s.stopPropagation(), await ze(a.id), h();
  }, ae = async (a, s) => {
    s.stopPropagation(), confirm(`Delete "${a.name}"? This can't be undone.`) && (await Ee(a.id), h());
  };
  return n(d, {
    get when() {
      return p();
    },
    get children() {
      return n(de, {
        get children() {
          var a = Oe(), s = a.firstChild, m = s.firstChild, v = m.firstChild, re = v.firstChild, ne = v.nextSibling, w = ne.firstChild, le = w.firstChild, _ = w.nextSibling, se = _.firstChild, D = _.nextSibling, B = m.nextSibling, ie = B.nextSibling;
          return a.$$click = (l) => {
            l.target === l.currentTarget && c();
          }, s.$$click = (l) => l.stopPropagation(), t(v, n(I, {
            size: 16
          }), re), t(v, n(d, {
            get when() {
              return b().length > 0;
            },
            get children() {
              var l = Ae();
              return t(l, () => b().length), l;
            }
          }), null), w.$$click = Q, t(w, n(Ne, {
            size: 14
          }), le), _.$$click = Z, t(_, n(Te, {
            size: 14
          }), se), D.$$click = c, t(D, n(ge, {
            size: 18
          })), t(B, n(d, {
            get when() {
              return !U();
            },
            get fallback() {
              return Ye();
            },
            get children() {
              return n(d, {
                get when() {
                  return b().length > 0;
                },
                get fallback() {
                  return n(d, {
                    get when() {
                      return !V();
                    },
                    get fallback() {
                      return (() => {
                        var l = je(), r = l.firstChild;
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
                      var l = He(), r = l.firstChild;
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
                  var l = Le();
                  return t(l, n(ue, {
                    get each() {
                      return b();
                    },
                    children: (r) => (() => {
                      var $ = Je(), x = $.firstChild, z = x.nextSibling, f = z.firstChild, R = f.firstChild, A = R.nextSibling, oe = A.nextSibling, L = oe.nextSibling;
                      L.nextSibling;
                      var O = z.nextSibling, y = O.firstChild, Y = y.nextSibling;
                      return $.$$click = () => X(r), t(x, n(d, {
                        get when() {
                          return r.thumb;
                        },
                        get fallback() {
                          return (() => {
                            var e = Ve();
                            return t(e, n(I, {
                              size: 22
                            })), e;
                          })();
                        },
                        get children() {
                          var e = Fe();
                          return k(() => E(e, "src", r.thumb)), e;
                        }
                      }), null), t(x, n(d, {
                        get when() {
                          return r.isGame;
                        },
                        get children() {
                          return Ke();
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
                          var e = Ue();
                          return e.addEventListener("blur", () => C(r)), e.$$keydown = (o) => {
                            o.key === "Enter" && C(r), o.key === "Escape" && S(null);
                          }, e.$$input = (o) => M(o.currentTarget.value), e.$$click = (o) => o.stopPropagation(), k(() => e.value = G()), e;
                        }
                      }), f), t(f, () => Qe(r.updatedAt), R), t(f, () => r.pageCount, A), t(f, () => r.elementCount, L), t(O, n(d, {
                        get when() {
                          return N() === r.id;
                        },
                        get fallback() {
                          return (() => {
                            var e = Xe();
                            return e.$$click = (o) => ee(r, o), t(e, n(Me, {
                              size: 13
                            })), e;
                          })();
                        },
                        get children() {
                          var e = qe();
                          return e.$$click = (o) => {
                            o.stopPropagation(), C(r);
                          }, t(e, n(Pe, {
                            size: 13
                          })), e;
                        }
                      }), y), y.$$click = (e) => te(r, e), t(y, n(Ge, {
                        size: 13
                      })), Y.$$click = (e) => ae(r, e), t(Y, n(Be, {
                        size: 13
                      })), k((e) => {
                        var o = pe() === r.id, H = `Open "${r.name}"`;
                        return o !== e.e && $.classList.toggle("dg-active", e.e = o), H !== e.t && E($, "title", e.t = H), e;
                      }, {
                        e: void 0,
                        t: void 0
                      }), $;
                    })()
                  })), l;
                }
              });
            }
          })), t(ie, q), k(() => E(D, "aria-label", he("common.close"))), a;
        }
      });
    }
  });
};
ye(["click", "input", "keydown"]);
export {
  ct as default
};
