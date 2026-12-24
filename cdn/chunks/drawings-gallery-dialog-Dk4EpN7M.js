import { av as u, az as ce, aw as n, aC as de, aE as t, aJ as d, aF as ge, aG as ue, aH as k, aP as E, aa as pe, aN as me, bR as he, bS as $e, bT as fe, aK as i, bU as be, s as U, b as g, am as ve, ab as we, aL as _e, aM as ye } from "./index-boOrwe7h.js";
import { listDrawings as ke, galleryReadable as Se, saveCurrentToGallery as Y, StorageUnavailableError as Ce, openDrawing as De, renameDrawing as xe, duplicateDrawing as ze, deleteDrawing as Ee } from "./drawings-store-CIgcKp6b.js";
import { o as Pe } from "./use-escape-b4LSWYZq.js";
import { f as P } from "./folder-open-Dkrezdn9.js";
import { c as Ie } from "./check-j8agtzCD.js";
import { s as Ne, c as Ge } from "./save-DuT_Gerj.js";
import { p as Me } from "./pencil-OlOEZzZs.js";
import { p as Te } from "./plus-Ds2bmLd6.js";
import { t as Re } from "./trash-2-D6T0vZ2x.js";
import { t as Le } from "./triangle-alert-CRCKApD9.js";
var Ae = /* @__PURE__ */ i("<span class=dg-count>"), Be = /* @__PURE__ */ i("<div class=dg-grid>"), Oe = /* @__PURE__ */ i('<div class=dg-overlay><div role=dialog aria-modal=true class=dg-modal><div class=dg-header><div class=dg-title><h2>My Drawings</h2></div><div class=dg-header-actions><button class=dg-btn type=button title="Save the current canvas into the gallery"> Save current</button><button class="dg-btn dg-primary"type=button title="Start a new blank drawing"> New drawing</button><button class=dg-close type=button></button></div></div><div class=dg-body></div><div class=dg-footer>'), Fe = /* @__PURE__ */ i("<div class=dg-empty>Loading…"), He = /* @__PURE__ */ i("<div class=dg-empty><p>No saved drawings yet.</p><p class=dg-empty-sub>Draw something, then <strong>Save current</strong> — it'll appear here to reopen anytime."), Ue = /* @__PURE__ */ i("<div class=dg-empty><p><strong>Your drawings can't be read right now.</strong></p><p class=dg-empty-sub>Nothing has been deleted — the browser wouldn't open local storage for this page. Close any other Yappy tabs and reload. If you're in a private window, saved drawings aren't available there."), Ye = /* @__PURE__ */ i("<img alt loading=lazy>", !0, !1, !1), Ke = /* @__PURE__ */ i("<span class=dg-tag>Game"), je = /* @__PURE__ */ i("<input class=dg-rename autofocus>"), qe = /* @__PURE__ */ i('<button class=dg-icon title="Save name">'), Je = /* @__PURE__ */ i('<div class=dg-card><div class=dg-thumb></div><div class=dg-card-body><span class=dg-meta> · <!> pg · <!> el</span></div><div class=dg-actions><button class=dg-icon title=Duplicate></button><button class="dg-icon dg-danger"title=Delete>'), Qe = /* @__PURE__ */ i("<div class=dg-thumb-empty>"), Ve = /* @__PURE__ */ i("<span class=dg-name>"), We = /* @__PURE__ */ i("<button class=dg-icon title=Rename>");
const Xe = (p) => {
  const c = Math.max(0, (Date.now() - new Date(p).getTime()) / 1e3);
  return c < 60 ? "just now" : c < 3600 ? `${Math.floor(c / 60)} min ago` : c < 86400 ? `${Math.floor(c / 3600)} h ago` : `${Math.floor(c / 86400)} d ago`;
}, ct = () => {
  const p = () => he(), c = () => be(!1);
  Pe(p, c);
  const [b, K] = u([]), [j, I] = u(!1), [N, S] = u(null), [G, M] = u(""), [q, J] = u(""), [Q, V] = u(!1), m = async () => {
    I(!0);
    try {
      K(await ke()), V(!await Se());
    } finally {
      I(!1);
    }
  }, T = async () => {
    const [a, s] = await Promise.all([$e(), fe()]), h = s ? ` · ${(s.usageBytes / 1024 / 1024).toFixed(1)} MB used` : "";
    J(a ? `Stored locally (IndexedDB), marked durable${h}. Export or use cloud for backups.` : `Stored locally (IndexedDB)${h}. Install the app or export your work to keep it safe.`);
  };
  ce(() => {
    p() && (m(), T());
  });
  const W = async (a) => {
    await De(a.id) ? (g(`Opened "${a.name}"`, "success"), c()) : g("Could not open that drawing", "error");
  }, X = async () => {
    if (U.elements.length === 0) {
      g("Nothing on the canvas to save", "info");
      return;
    }
    await ve();
    try {
      const a = await Y();
      g(`Saved "${a.name}"`, "success");
    } catch (a) {
      g(a instanceof Ce ? "Could not save — the browser blocked local storage. Close other Yappy tabs and reload, then export your work to a file." : "Could not save that drawing", "error", 8e3);
    }
    m(), T();
  }, Z = async () => {
    if (U.elements.length > 0)
      try {
        await Y();
      } catch {
        g("Could not save the current drawing — export it to a file before starting a new one", "error", 8e3);
        return;
      }
    we(null), _e("slides"), g("Started a new drawing", "success"), c();
  }, ee = (a, s) => {
    s.stopPropagation(), S(a.id), M(a.name);
  }, C = async (a) => {
    const s = G().trim();
    s && s !== a.name && (await xe(a.id, s), m()), S(null);
  }, te = async (a, s) => {
    s.stopPropagation(), await ze(a.id), m();
  }, ae = async (a, s) => {
    s.stopPropagation(), confirm(`Delete "${a.name}"? This can't be undone.`) && (await Ee(a.id), m());
  };
  return n(d, {
    get when() {
      return p();
    },
    get children() {
      return n(de, {
        get children() {
          var a = Oe(), s = a.firstChild, h = s.firstChild, v = h.firstChild, re = v.firstChild, ne = v.nextSibling, w = ne.firstChild, le = w.firstChild, _ = w.nextSibling, se = _.firstChild, D = _.nextSibling, R = h.nextSibling, ie = R.nextSibling;
          return a.$$click = (l) => {
            l.target === l.currentTarget && c();
          }, s.$$click = (l) => l.stopPropagation(), t(v, n(P, {
            size: 16
          }), re), t(v, n(d, {
            get when() {
              return b().length > 0;
            },
            get children() {
              var l = Ae();
              return t(l, () => b().length), l;
            }
          }), null), w.$$click = X, t(w, n(Ne, {
            size: 14
          }), le), _.$$click = Z, t(_, n(Te, {
            size: 14
          }), se), D.$$click = c, t(D, n(ge, {
            size: 18
          })), t(R, n(d, {
            get when() {
              return !j();
            },
            get fallback() {
              return Fe();
            },
            get children() {
              return n(d, {
                get when() {
                  return b().length > 0;
                },
                get fallback() {
                  return n(d, {
                    get when() {
                      return !Q();
                    },
                    get fallback() {
                      return (() => {
                        var l = Ue(), r = l.firstChild;
                        return t(l, n(Le, {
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
                      return t(l, n(P, {
                        size: 40,
                        style: {
                          opacity: "0.4"
                        }
                      }), r), l;
                    }
                  });
                },
                get children() {
                  var l = Be();
                  return t(l, n(ue, {
                    get each() {
                      return b();
                    },
                    children: (r) => (() => {
                      var $ = Je(), x = $.firstChild, z = x.nextSibling, f = z.firstChild, L = f.firstChild, A = L.nextSibling, oe = A.nextSibling, B = oe.nextSibling;
                      B.nextSibling;
                      var O = z.nextSibling, y = O.firstChild, F = y.nextSibling;
                      return $.$$click = () => W(r), t(x, n(d, {
                        get when() {
                          return r.thumb;
                        },
                        get fallback() {
                          return (() => {
                            var e = Qe();
                            return t(e, n(P, {
                              size: 22
                            })), e;
                          })();
                        },
                        get children() {
                          var e = Ye();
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
                            var e = Ve();
                            return t(e, () => r.name), e;
                          })();
                        },
                        get children() {
                          var e = je();
                          return e.addEventListener("blur", () => C(r)), e.$$keydown = (o) => {
                            o.key === "Enter" && C(r), o.key === "Escape" && S(null);
                          }, e.$$input = (o) => M(o.currentTarget.value), e.$$click = (o) => o.stopPropagation(), k(() => e.value = G()), e;
                        }
                      }), f), t(f, () => Xe(r.updatedAt), L), t(f, () => r.pageCount, A), t(f, () => r.elementCount, B), t(O, n(d, {
                        get when() {
                          return N() === r.id;
                        },
                        get fallback() {
                          return (() => {
                            var e = We();
                            return e.$$click = (o) => ee(r, o), t(e, n(Me, {
                              size: 13
                            })), e;
                          })();
                        },
                        get children() {
                          var e = qe();
                          return e.$$click = (o) => {
                            o.stopPropagation(), C(r);
                          }, t(e, n(Ie, {
                            size: 13
                          })), e;
                        }
                      }), y), y.$$click = (e) => te(r, e), t(y, n(Ge, {
                        size: 13
                      })), F.$$click = (e) => ae(r, e), t(F, n(Re, {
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
          })), t(ie, q), k(() => E(D, "aria-label", me("common.close"))), a;
        }
      });
    }
  });
};
ye(["click", "input", "keydown"]);
export {
  ct as default
};
