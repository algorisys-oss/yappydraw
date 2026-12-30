import { ah as b, aJ as pe, al as $e, ai as l, ao as be, aq as a, av as u, at as f, az as p, aB as v, ar as fe, as as ve, bI as we, bJ as ye, bK as _e, bL as Se, bM as ke, bN as Ce, aw as c, bO as xe, bP as De, s as Ee, b as C, bQ as ze, bR as Ie, bS as Pe, bT as Te, bU as Le, ax as Ne, bV as Be, bW as Me, bX as Re, ay as Ge } from "./index-Ce46d0IM.js";
import { o as Oe } from "./use-escape-084lAlKX.js";
import { f as B } from "./folder-open-BqgtZHxV.js";
import { c as qe } from "./check-DlmeT6M7.js";
import { s as Ae, c as Ye } from "./save-CD8ZytkH.js";
import { p as Ke } from "./pencil-BEpSWLQG.js";
import { p as Ue } from "./plus-B-iD--7u.js";
import { s as Fe } from "./search-CfT6z3G2.js";
import { t as He } from "./trash-2-B_wpDspA.js";
import { t as Je } from "./triangle-alert-O28raJGF.js";
var Qe = /* @__PURE__ */ c("<span class=dg-count>"), je = /* @__PURE__ */ c("<label class=dg-search><input type=search>"), Ve = /* @__PURE__ */ c("<select class=dg-sort><option value=date></option><option value=name>"), We = /* @__PURE__ */ c("<div class=dg-empty><p>"), Xe = /* @__PURE__ */ c("<div class=dg-grid>"), Ze = /* @__PURE__ */ c('<div class=dg-overlay><div role=dialog aria-modal=true aria-labelledby=dg-heading class=dg-modal><div class=dg-header><div class=dg-title><h2 id=dg-heading>My Drawings</h2></div><div class=dg-header-actions><button class=dg-btn type=button title="Save the current canvas into the gallery"> Save current</button><button class="dg-btn dg-primary"type=button title="Start a new blank drawing"> New drawing</button><button class=dg-close type=button></button></div></div><div class=dg-body></div><div class=dg-footer>'), et = /* @__PURE__ */ c("<div class=dg-empty>Loading…"), tt = /* @__PURE__ */ c("<div class=dg-empty><p>No saved drawings yet.</p><p class=dg-empty-sub>"), at = /* @__PURE__ */ c("<div class=dg-empty><p><strong>Your drawings can't be read right now.</strong></p><p class=dg-empty-sub>Nothing has been deleted — the browser wouldn't open local storage for this page. Close any other Yappy tabs and reload. If you're in a private window, saved drawings aren't available there."), rt = /* @__PURE__ */ c("<img alt loading=lazy>", !0, !1, !1), nt = /* @__PURE__ */ c("<span class=dg-tag>Game"), lt = /* @__PURE__ */ c("<input class=dg-rename autofocus>"), st = /* @__PURE__ */ c('<button class=dg-icon title="Save name">'), it = /* @__PURE__ */ c('<div class=dg-card role=button tabindex=0><div class=dg-thumb></div><div class=dg-card-body><span class=dg-meta> · <!> pg · <!> el</span></div><div class=dg-actions><button class=dg-icon title=Duplicate></button><button class="dg-icon dg-danger"title=Delete>'), ot = /* @__PURE__ */ c("<div class=dg-thumb-empty>"), ct = /* @__PURE__ */ c("<span class=dg-name>"), dt = /* @__PURE__ */ c("<button class=dg-icon title=Rename>");
const gt = (_) => {
  const g = Math.max(0, (Date.now() - new Date(_).getTime()) / 1e3);
  return g < 60 ? "just now" : g < 3600 ? `${Math.floor(g / 60)} min ago` : g < 86400 ? `${Math.floor(g / 3600)} h ago` : `${Math.floor(g / 86400)} d ago`;
}, V = "yappy:gallery:sort", ut = () => {
  try {
    return localStorage.getItem(V) === "name" ? "name" : "date";
  } catch {
    return "date";
  }
}, St = () => {
  const _ = () => ye(), g = () => xe(!1);
  Oe(_, g);
  const [w, W] = b([]), [S, z] = b(""), [M, X] = b(ut()), Z = (r) => {
    X(r);
    try {
      localStorage.setItem(V, r);
    } catch {
    }
  }, I = pe(() => {
    const r = S().trim().toLocaleLowerCase(), i = r ? w().filter((h) => h.name.toLocaleLowerCase().includes(r)) : w();
    return M() === "name" ? [...i].sort((h, y) => h.name.localeCompare(y.name, void 0, {
      numeric: !0
    })) : i;
  }), [ee, R] = b(!1), [G, P] = b(null), [O, q] = b(""), [te, ae] = b(""), [re, ne] = b(!1), k = async () => {
    R(!0);
    try {
      W(await _e()), ne(!await Se());
    } finally {
      R(!1);
    }
  }, A = async () => {
    const [r, i] = await Promise.all([ke(), Ce()]), h = i ? ` · ${(i.usageBytes / 1024 / 1024).toFixed(1)} MB used` : "";
    ae(r ? `Stored locally (IndexedDB), marked durable${h}. Export or use cloud for backups.` : `Stored locally (IndexedDB)${h}. Install the app or export your work to keep it safe.`);
  };
  $e(() => {
    _() && (z(""), k(), A());
  });
  const T = async (r) => {
    await De(r) && g();
  }, le = async () => {
    if (Ee.elements.length === 0) {
      C("Nothing on the canvas to save", "info");
      return;
    }
    await ze();
    try {
      const r = await Ie();
      C(`Saved "${r.name}"`, "success");
    } catch (r) {
      C(r instanceof Pe ? "Could not save — the browser blocked local storage. Close other Yappy tabs and reload, then export your work to a file." : "Could not save that drawing", "error", 8e3);
    }
    k(), A();
  }, se = async () => {
    try {
      await Te();
    } catch {
      C("Could not save the current drawing — export it to a file before starting a new one", "error", 8e3);
      return;
    }
    Le(null), Ne("slides"), C("Started a new drawing", "success"), g();
  }, ie = (r, i) => {
    i.stopPropagation(), P(r.id), q(r.name);
  }, L = async (r) => {
    const i = O().trim();
    i && i !== r.name && (await Be(r.id, i), k()), P(null);
  }, oe = async (r, i) => {
    i.stopPropagation(), await Me(r.id), k();
  }, ce = async (r, i) => {
    i.stopPropagation(), confirm(`Delete "${r.name}"? This can't be undone.`) && (await Re(r.id), k());
  };
  return l(u, {
    get when() {
      return _();
    },
    get children() {
      return l(be, {
        get children() {
          var r = Ze(), i = r.firstChild, h = i.firstChild, y = h.firstChild, de = y.firstChild, Y = y.nextSibling, x = Y.firstChild, ge = x.firstChild, D = x.nextSibling, ue = D.firstChild, N = D.nextSibling, K = h.nextSibling, he = K.nextSibling;
          return a(y, l(B, {
            size: 16
          }), de), a(y, l(u, {
            get when() {
              return w().length > 0;
            },
            get children() {
              var n = Qe();
              return a(n, () => w().length), n;
            }
          }), null), a(h, l(u, {
            get when() {
              return w().length > 0;
            },
            get children() {
              return [(() => {
                var n = je(), t = n.firstChild;
                return a(n, l(Fe, {
                  size: 15
                }), t), t.$$keydown = (s) => {
                  s.stopPropagation(), s.key === "Escape" && (S() ? z("") : g());
                  const o = I()[0];
                  s.key === "Enter" && S().trim() && o && T(o);
                }, t.$$input = (s) => z(s.currentTarget.value), f((s) => {
                  var o = p("drawings.search"), m = p("drawings.search");
                  return o !== s.e && v(t, "placeholder", s.e = o), m !== s.t && v(t, "aria-label", s.t = m), s;
                }, {
                  e: void 0,
                  t: void 0
                }), f(() => t.value = S()), n;
              })(), (() => {
                var n = Ve(), t = n.firstChild, s = t.nextSibling;
                return n.addEventListener("change", (o) => Z(o.currentTarget.value)), a(t, () => p("drawings.byDate")), a(s, () => p("drawings.byName")), f((o) => {
                  var m = p("drawings.sortBy"), $ = p("drawings.sortBy");
                  return m !== o.e && v(n, "aria-label", o.e = m), $ !== o.t && v(n, "title", o.t = $), o;
                }, {
                  e: void 0,
                  t: void 0
                }), f(() => n.value = M()), n;
              })()];
            }
          }), Y), x.$$click = le, a(x, l(Ae, {
            size: 14
          }), ge), D.$$click = se, a(D, l(Ue, {
            size: 14
          }), ue), N.$$click = g, a(N, l(fe, {
            size: 18
          })), a(K, l(u, {
            get when() {
              return !ee();
            },
            get fallback() {
              return et();
            },
            get children() {
              return l(u, {
                get when() {
                  return w().length > 0;
                },
                get fallback() {
                  return l(u, {
                    get when() {
                      return !re();
                    },
                    get fallback() {
                      return (() => {
                        var n = at(), t = n.firstChild;
                        return a(n, l(Je, {
                          size: 40,
                          style: {
                            opacity: "0.6",
                            color: "#f59e0b"
                          }
                        }), t), n;
                      })();
                    },
                    get children() {
                      var n = tt(), t = n.firstChild, s = t.nextSibling;
                      return a(n, l(B, {
                        size: 40,
                        style: {
                          opacity: "0.4"
                        }
                      }), t), a(s, () => p("drawings.intro")), n;
                    }
                  });
                },
                get children() {
                  return [l(u, {
                    get when() {
                      return I().length === 0;
                    },
                    get children() {
                      var n = We(), t = n.firstChild;
                      return a(t, () => p("drawings.noMatch", {
                        name: S().trim()
                      })), n;
                    }
                  }), (() => {
                    var n = Xe();
                    return a(n, l(ve, {
                      get each() {
                        return I();
                      },
                      children: (t) => (() => {
                        var s = it(), o = s.firstChild, m = o.nextSibling, $ = m.firstChild, U = $.firstChild, F = U.nextSibling, me = F.nextSibling, H = me.nextSibling;
                        H.nextSibling;
                        var J = m.nextSibling, E = J.firstChild, Q = E.nextSibling;
                        return s.$$click = () => T(t), s.$$keydown = (e) => {
                          e.key === "Enter" && e.target === e.currentTarget && T(t);
                        }, a(o, l(u, {
                          get when() {
                            return t.thumb;
                          },
                          get fallback() {
                            return (() => {
                              var e = ot();
                              return a(e, l(B, {
                                size: 22
                              })), e;
                            })();
                          },
                          get children() {
                            var e = rt();
                            return f(() => v(e, "src", t.thumb)), e;
                          }
                        }), null), a(o, l(u, {
                          get when() {
                            return t.isGame;
                          },
                          get children() {
                            return nt();
                          }
                        }), null), a(m, l(u, {
                          get when() {
                            return G() === t.id;
                          },
                          get fallback() {
                            return (() => {
                              var e = ct();
                              return a(e, () => t.name), e;
                            })();
                          },
                          get children() {
                            var e = lt();
                            return e.addEventListener("blur", () => L(t)), e.$$keydown = (d) => {
                              d.key === "Enter" && L(t), d.key === "Escape" && P(null);
                            }, e.$$input = (d) => q(d.currentTarget.value), e.$$click = (d) => d.stopPropagation(), f(() => e.value = O()), e;
                          }
                        }), $), a($, () => gt(t.updatedAt), U), a($, () => t.pageCount, F), a($, () => t.elementCount, H), a(J, l(u, {
                          get when() {
                            return G() === t.id;
                          },
                          get fallback() {
                            return (() => {
                              var e = dt();
                              return e.$$click = (d) => ie(t, d), a(e, l(Ke, {
                                size: 13
                              })), e;
                            })();
                          },
                          get children() {
                            var e = st();
                            return e.$$click = (d) => {
                              d.stopPropagation(), L(t);
                            }, a(e, l(qe, {
                              size: 13
                            })), e;
                          }
                        }), E), E.$$click = (e) => oe(t, e), a(E, l(Ye, {
                          size: 13
                        })), Q.$$click = (e) => ce(t, e), a(Q, l(He, {
                          size: 13
                        })), f((e) => {
                          var d = we() === t.id, j = `Open "${t.name}"`;
                          return d !== e.e && s.classList.toggle("dg-active", e.e = d), j !== e.t && v(s, "title", e.t = j), e;
                        }, {
                          e: void 0,
                          t: void 0
                        }), s;
                      })()
                    })), n;
                  })()];
                }
              });
            }
          })), a(he, te), f(() => v(N, "aria-label", p("common.close"))), r;
        }
      });
    }
  });
};
Ge(["input", "keydown", "click"]);
export {
  St as default
};
