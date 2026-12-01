import { as as N, aw as J, bK as _, at as t, az as Q, bL as c, aB as r, aC as R, aG as u, bM as V, aD as j, aE as A, aK as y, aT as q, bu as U, aH as g, bN as W, bO as X, b as m, bP as Y, s as d, bv as Z, bQ as ee, bw as ae, ab as te, ac as se, aJ as le } from "./index-OAxzFrGi.js";
import { s as C } from "./file-system-storage-B6rjfsvG.js";
import { startGame as re } from "./game-runtime-BQc-8ynE.js";
import { o as ie } from "./use-escape-NluHzjpA.js";
import { g as B, c as ne } from "./gamepad-2-CGeABS3H.js";
import { p as oe } from "./play-CA_aqqq5.js";
import { p as ce } from "./plus-DKA9I2Yy.js";
import { t as me } from "./trash-2-DkZYei8F.js";
var de = /* @__PURE__ */ g("<div class=mg-loading>Loading…"), ge = /* @__PURE__ */ g("<div class=mg-empty>No saved games yet. Make one with <strong>New Game</strong>, then <strong>Save</strong> it — it'll show up here."), ue = /* @__PURE__ */ g('<div class=mg-overlay><div role=dialog aria-modal=true class=mg-modal><div class=mg-header><div class=mg-title><h2>My Games</h2></div><button class=mg-close></button></div><div class=mg-body><div class=mg-grid><button class="mg-card mg-new"><span class=mg-new-plus></span><span class=mg-new-label>New Game'), fe = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), he = /* @__PURE__ */ g("<span class=mg-badge title=Code-authored> code"), pe = /* @__PURE__ */ g("<div class=mg-card><div class=mg-preview><button class=mg-play title=Play></button></div><div class=mg-row><span class=mg-name></span><button class=mg-del title=Delete>");
const Se = () => {
  ie(_, () => c(!1));
  const [G, F] = N([]), [S, D] = N(!1), k = async () => {
    D(!0);
    try {
      const [e, s] = await Promise.all([C.listDrawings(), U()]), n = e.map((l) => ({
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
    _() && k();
  });
  const z = async (e) => {
    const s = await C.loadDrawing(e);
    if (!s)
      return m("Game not found", "error"), !1;
    const n = ee(s) ? s : ae(s);
    return te(n), se(n.metadata?.name || e), !0;
  }, K = async (e, s) => {
    if (s.stopPropagation(), !await z(e)) return;
    c(!1);
    const n = Y(d.elements, d.sceneBehaviors ?? [], d.gameScript, d.gameVars ?? [], d.blueprints, d.gameAuthoringMode);
    n && re(n) ? m("Playing — Esc or Stop to end", "info") : m("This game has no runnable script yet", "info");
  }, L = async (e) => {
    await z(e.id) && (c(!1), e.mode === "code" ? W(!0) : X(!0), m(`Opened "${e.name}"`, "success"));
  }, O = async (e, s) => {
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
      return t(Q, {
        get children() {
          var e = ue(), s = e.firstChild, n = s.firstChild, l = n.firstChild, f = l.firstChild, P = l.nextSibling, p = n.nextSibling, $ = p.firstChild, T = $.firstChild, H = T.firstChild;
          return e.$$click = (a) => {
            a.target === a.currentTarget && c(!1);
          }, s.$$click = (a) => a.stopPropagation(), r(l, t(B, {
            size: 18
          }), f), P.$$click = () => c(!1), r(P, t(R, {
            size: 18
          })), r(p, t(u, {
            get when() {
              return S();
            },
            get children() {
              return de();
            }
          }), $), T.$$click = () => {
            c(!1), V(!0);
          }, r(H, t(ce, {
            size: 26
          })), r($, t(j, {
            get each() {
              return G();
            },
            children: (a) => (() => {
              var v = pe(), h = v.firstChild, b = h.firstChild, I = h.nextSibling, w = I.firstChild, M = w.nextSibling;
              return v.$$click = () => L(a), r(h, t(u, {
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
                  return A((o) => {
                    var x = a.thumb, E = a.name;
                    return x !== o.e && y(i, "src", o.e = x), E !== o.t && y(i, "alt", o.t = E), o;
                  }, {
                    e: void 0,
                    t: void 0
                  }), i;
                }
              }), b), b.$$click = (i) => K(a.id, i), r(b, t(oe, {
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
              }), null), r(w, () => a.name), M.$$click = (i) => O(a.id, i), r(M, t(me, {
                size: 14
              })), A(() => y(w, "title", a.name)), v;
            })()
          }), null), r(p, t(u, {
            get when() {
              return q(() => !S())() && G().length === 0;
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
  Se as default
};
