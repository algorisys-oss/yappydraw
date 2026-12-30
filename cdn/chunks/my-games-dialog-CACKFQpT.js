import { ah as M, al as H, bz as _, ai as t, ao as I, bA as c, aq as r, ar as K, av as u, bB as O, as as J, at as B, aB as y, aA as Q, bi as U, aw as g, bC as W, bD as X, b as m, bE as Y, s as d, bj as Z, bF as ee, bk as ae, bG as te, aV as se, bH as le, ay as re } from "./index-B248R4jZ.js";
import { s as C } from "./file-system-storage-B8Q23LMu.js";
import { startGame as ie } from "./game-runtime-B0hJXGOO.js";
import { o as ne } from "./use-escape-CQcw4tAQ.js";
import { g as F, c as oe } from "./gamepad-2-CWBELBPC.js";
import { p as ce } from "./play-D5pf0ycc.js";
import { p as me } from "./plus-DqQN5Xyq.js";
import { t as de } from "./trash-2-B_L6Nuiv.js";
var ge = /* @__PURE__ */ g("<div class=mg-loading>Loading…"), ue = /* @__PURE__ */ g("<div class=mg-empty>No saved games yet. Make one with <strong>New Game</strong>, then <strong>Save</strong> it — it'll show up here."), fe = /* @__PURE__ */ g('<div class=mg-overlay><div role=dialog aria-modal=true class=mg-modal><div class=mg-header><div class=mg-title><h2>My Games</h2></div><button class=mg-close></button></div><div class=mg-body><div class=mg-grid><button class="mg-card mg-new"><span class=mg-new-plus></span><span class=mg-new-label>New Game'), he = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), pe = /* @__PURE__ */ g("<span class=mg-badge title=Code-authored> code"), $e = /* @__PURE__ */ g("<div class=mg-card><div class=mg-preview><button class=mg-play title=Play></button></div><div class=mg-row><span class=mg-name></span><button class=mg-del title=Delete>");
const De = () => {
  ne(_, () => c(!1));
  const [G, N] = M([]), [S, D] = M(!1), k = async () => {
    D(!0);
    try {
      const [e, s] = await Promise.all([C.listDrawings(), U()]), n = e.map((l) => ({
        id: l,
        name: l,
        ...s[l] || {}
      })).filter((l) => l.isGame).sort((l, f) => (f.updatedAt || "").localeCompare(l.updatedAt || "") || l.name.localeCompare(f.name));
      N(n);
    } catch (e) {
      console.error(e);
    } finally {
      D(!1);
    }
  };
  H(() => {
    _() && k();
  });
  const z = async (e) => {
    const s = await C.loadDrawing(e);
    if (!s)
      return m("Game not found", "error"), !1;
    const n = ee(s) ? s : ae(s);
    return await te() ? (se(n), le(n.metadata?.name || e), !0) : !1;
  }, L = async (e, s) => {
    if (s.stopPropagation(), !await z(e)) return;
    c(!1);
    const n = Y(d.elements, d.sceneBehaviors ?? [], d.gameScript, d.gameVars ?? [], d.blueprints, d.gameAuthoringMode);
    n && ie(n) ? m("Playing — Esc or Stop to end", "info") : m("This game has no runnable script yet", "info");
  }, R = async (e) => {
    await z(e.id) && (c(!1), e.mode === "code" ? W(!0) : X(!0), m(`Opened "${e.name}"`, "success"));
  }, V = async (e, s) => {
    if (s.stopPropagation(), !!confirm(`Delete "${e}"? This can't be undone.`))
      try {
        await C.deleteDrawing(e), Z(e), k(), m(`Deleted "${e}"`, "success");
      } catch {
        m("Failed to delete", "error");
      }
  };
  return t(u, {
    get when() {
      return _();
    },
    get children() {
      return t(I, {
        get children() {
          var e = fe(), s = e.firstChild, n = s.firstChild, l = n.firstChild, f = l.firstChild, P = l.nextSibling, p = n.nextSibling, $ = p.firstChild, T = $.firstChild, j = T.firstChild;
          return e.$$click = (a) => {
            a.target === a.currentTarget && c(!1);
          }, s.$$click = (a) => a.stopPropagation(), r(l, t(F, {
            size: 18
          }), f), P.$$click = () => c(!1), r(P, t(K, {
            size: 18
          })), r(p, t(u, {
            get when() {
              return S();
            },
            get children() {
              return ge();
            }
          }), $), T.$$click = () => {
            c(!1), O(!0);
          }, r(j, t(me, {
            size: 26
          })), r($, t(J, {
            get each() {
              return G();
            },
            children: (a) => (() => {
              var b = $e(), h = b.firstChild, v = h.firstChild, q = h.nextSibling, w = q.firstChild, x = w.nextSibling;
              return b.$$click = () => R(a), r(h, t(u, {
                get when() {
                  return a.thumb;
                },
                get fallback() {
                  return t(F, {
                    size: 30
                  });
                },
                get children() {
                  var i = he();
                  return B((o) => {
                    var A = a.thumb, E = a.name;
                    return A !== o.e && y(i, "src", o.e = A), E !== o.t && y(i, "alt", o.t = E), o;
                  }, {
                    e: void 0,
                    t: void 0
                  }), i;
                }
              }), v), v.$$click = (i) => L(a.id, i), r(v, t(ce, {
                size: 20
              })), r(h, t(u, {
                get when() {
                  return a.mode === "code";
                },
                get children() {
                  var i = pe(), o = i.firstChild;
                  return r(i, t(oe, {
                    size: 11
                  }), o), i;
                }
              }), null), r(w, () => a.name), x.$$click = (i) => V(a.id, i), r(x, t(de, {
                size: 14
              })), B(() => y(w, "title", a.name)), b;
            })()
          }), null), r(p, t(u, {
            get when() {
              return Q(() => !S())() && G().length === 0;
            },
            get children() {
              return ue();
            }
          }), null), e;
        }
      });
    }
  });
};
re(["click"]);
export {
  De as default
};
