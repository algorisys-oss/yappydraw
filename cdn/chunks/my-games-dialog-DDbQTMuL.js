import { as as A, aw as J, bO as w, at as t, az as K, bP as c, aB as r, aC as Q, aG as u, bQ as U, aD as V, aE as N, aM as y, aL as j, by as q, aH as g, bR as W, bS as X, b as m, bT as Y, s as d, bz as Z, bU as ee, bA as ae, ab as te, ac as se, aJ as le } from "./index-D6jHPQov.js";
import { s as C } from "./file-system-storage-BBsbrxJw.js";
import { startGame as re } from "./game-runtime-BF6aHxgF.js";
import { o as ie } from "./use-escape-CAcllbUb.js";
import { g as B, c as ne } from "./gamepad-2-E43WHIar.js";
import { p as oe } from "./play-CtbkAx2s.js";
import { p as ce } from "./plus-nup-gy6I.js";
import { t as me } from "./trash-2-ChBqqzYy.js";
var de = /* @__PURE__ */ g("<div class=mg-loading>Loading…"), ge = /* @__PURE__ */ g("<div class=mg-empty>No saved games yet. Make one with <strong>New Game</strong>, then <strong>Save</strong> it — it'll show up here."), ue = /* @__PURE__ */ g('<div class=mg-overlay><div role=dialog aria-modal=true class=mg-modal><div class=mg-header><div class=mg-title><h2>My Games</h2></div><button class=mg-close></button></div><div class=mg-body><div class=mg-grid><button class="mg-card mg-new"><span class=mg-new-plus></span><span class=mg-new-label>New Game'), fe = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), he = /* @__PURE__ */ g("<span class=mg-badge title=Code-authored> code"), pe = /* @__PURE__ */ g("<div class=mg-card><div class=mg-preview><button class=mg-play title=Play></button></div><div class=mg-row><span class=mg-name></span><button class=mg-del title=Delete>");
const Ge = () => {
  ie(w, () => c(!1));
  const [S, F] = A([]), [G, D] = A(!1), k = async () => {
    D(!0);
    try {
      const [e, s] = await Promise.all([C.listDrawings(), q()]), n = e.map((l) => ({
        id: l,
        name: l,
        ...s[l] || {}
      })).filter((l) => l.isGame).sort((l, f) => (f.updatedAt || "").localeCompare(l.updatedAt || "") || l.name.localeCompare(f.name));
      F(n);
    } catch (e) {
      console.error(e);
    } finally {
      D(!1);
    }
  };
  J(() => {
    w() && k();
  });
  const z = async (e) => {
    const s = await C.loadDrawing(e);
    if (!s)
      return m("Game not found", "error"), !1;
    const n = ee(s) ? s : ae(s);
    return te(n), se(n.metadata?.name || e), !0;
  }, L = async (e, s) => {
    if (s.stopPropagation(), !await z(e)) return;
    c(!1);
    const n = Y(d.elements, d.sceneBehaviors ?? [], d.gameScript, d.gameVars ?? [], d.blueprints, d.gameAuthoringMode);
    n && re(n) ? m("Playing — Esc or Stop to end", "info") : m("This game has no runnable script yet", "info");
  }, O = async (e) => {
    await z(e.id) && (c(!1), e.mode === "code" ? W(!0) : X(!0), m(`Opened "${e.name}"`, "success"));
  }, R = async (e, s) => {
    if (s.stopPropagation(), !!confirm(`Delete "${e}"? This can't be undone.`))
      try {
        await C.deleteDrawing(e), Z(e), k(), m(`Deleted "${e}"`, "success");
      } catch {
        m("Failed to delete", "error");
      }
  };
  return t(u, {
    get when() {
      return w();
    },
    get children() {
      return t(K, {
        get children() {
          var e = ue(), s = e.firstChild, n = s.firstChild, l = n.firstChild, f = l.firstChild, P = l.nextSibling, p = n.nextSibling, $ = p.firstChild, T = $.firstChild, H = T.firstChild;
          return e.$$click = (a) => {
            a.target === a.currentTarget && c(!1);
          }, s.$$click = (a) => a.stopPropagation(), r(l, t(B, {
            size: 18
          }), f), P.$$click = () => c(!1), r(P, t(Q, {
            size: 18
          })), r(p, t(u, {
            get when() {
              return G();
            },
            get children() {
              return de();
            }
          }), $), T.$$click = () => {
            c(!1), U(!0);
          }, r(H, t(ce, {
            size: 26
          })), r($, t(V, {
            get each() {
              return S();
            },
            children: (a) => (() => {
              var b = pe(), h = b.firstChild, v = h.firstChild, I = h.nextSibling, _ = I.firstChild, M = _.nextSibling;
              return b.$$click = () => O(a), r(h, t(u, {
                get when() {
                  return a.thumb;
                },
                get fallback() {
                  return t(B, {
                    size: 30
                  });
                },
                get children() {
                  var i = fe();
                  return N((o) => {
                    var x = a.thumb, E = a.name;
                    return x !== o.e && y(i, "src", o.e = x), E !== o.t && y(i, "alt", o.t = E), o;
                  }, {
                    e: void 0,
                    t: void 0
                  }), i;
                }
              }), v), v.$$click = (i) => L(a.id, i), r(v, t(oe, {
                size: 20
              })), r(h, t(u, {
                get when() {
                  return a.mode === "code";
                },
                get children() {
                  var i = he(), o = i.firstChild;
                  return r(i, t(ne, {
                    size: 11
                  }), o), i;
                }
              }), null), r(_, () => a.name), M.$$click = (i) => R(a.id, i), r(M, t(me, {
                size: 14
              })), N(() => y(_, "title", a.name)), b;
            })()
          }), null), r(p, t(u, {
            get when() {
              return j(() => !G())() && S().length === 0;
            },
            get children() {
              return ge();
            }
          }), null), e;
        }
      });
    }
  });
};
le(["click"]);
export {
  Ge as default
};
