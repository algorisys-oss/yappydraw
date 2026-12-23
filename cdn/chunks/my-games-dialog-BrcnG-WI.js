import { av as N, az as J, bK as _, aw as t, aC as Q, bL as c, aE as r, aF as R, aJ as u, bM as V, aG as j, aH as A, aP as y, aO as q, bu as U, aK as g, bN as W, bO as X, b as m, bP as Y, s as d, bv as Z, bQ as ee, bw as ae, ae as te, af as se, aM as le } from "./index-CbidsOFD.js";
import { s as C } from "./file-system-storage-C54-Y5L8.js";
import { startGame as re } from "./game-runtime-D-K4N_RN.js";
import { o as ie } from "./use-escape-D3juJlje.js";
import { g as F, c as ne } from "./gamepad-2-D8vn0N-L.js";
import { p as oe } from "./play-ClcgmUxJ.js";
import { p as ce } from "./plus-B0Zjyvn8.js";
import { t as me } from "./trash-2-CxxSTPnB.js";
var de = /* @__PURE__ */ g("<div class=mg-loading>Loading…"), ge = /* @__PURE__ */ g("<div class=mg-empty>No saved games yet. Make one with <strong>New Game</strong>, then <strong>Save</strong> it — it'll show up here."), ue = /* @__PURE__ */ g('<div class=mg-overlay><div role=dialog aria-modal=true class=mg-modal><div class=mg-header><div class=mg-title><h2>My Games</h2></div><button class=mg-close></button></div><div class=mg-body><div class=mg-grid><button class="mg-card mg-new"><span class=mg-new-plus></span><span class=mg-new-label>New Game'), fe = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), he = /* @__PURE__ */ g("<span class=mg-badge title=Code-authored> code"), pe = /* @__PURE__ */ g("<div class=mg-card><div class=mg-preview><button class=mg-play title=Play></button></div><div class=mg-row><span class=mg-name></span><button class=mg-del title=Delete>");
const Se = () => {
  ie(_, () => c(!1));
  const [G, K] = N([]), [S, D] = N(!1), k = async () => {
    D(!0);
    try {
      const [e, s] = await Promise.all([C.listDrawings(), U()]), n = e.map((l) => ({
        id: l,
        name: l,
        ...s[l] || {}
      })).filter((l) => l.isGame).sort((l, f) => (f.updatedAt || "").localeCompare(l.updatedAt || "") || l.name.localeCompare(f.name));
      K(n);
    } catch (e) {
      console.error(e);
    } finally {
      D(!1);
    }
  };
  J(() => {
    _() && k();
  });
  const P = async (e) => {
    const s = await C.loadDrawing(e);
    if (!s)
      return m("Game not found", "error"), !1;
    const n = ee(s) ? s : ae(s);
    return te(n), se(n.metadata?.name || e), !0;
  }, L = async (e, s) => {
    if (s.stopPropagation(), !await P(e)) return;
    c(!1);
    const n = Y(d.elements, d.sceneBehaviors ?? [], d.gameScript, d.gameVars ?? [], d.blueprints, d.gameAuthoringMode);
    n && re(n) ? m("Playing — Esc or Stop to end", "info") : m("This game has no runnable script yet", "info");
  }, O = async (e) => {
    await P(e.id) && (c(!1), e.mode === "code" ? W(!0) : X(!0), m(`Opened "${e.name}"`, "success"));
  }, B = async (e, s) => {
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
          var e = ue(), s = e.firstChild, n = s.firstChild, l = n.firstChild, f = l.firstChild, z = l.nextSibling, p = n.nextSibling, $ = p.firstChild, M = $.firstChild, H = M.firstChild;
          return e.$$click = (a) => {
            a.target === a.currentTarget && c(!1);
          }, s.$$click = (a) => a.stopPropagation(), r(l, t(F, {
            size: 18
          }), f), z.$$click = () => c(!1), r(z, t(R, {
            size: 18
          })), r(p, t(u, {
            get when() {
              return S();
            },
            get children() {
              return de();
            }
          }), $), M.$$click = () => {
            c(!1), V(!0);
          }, r(H, t(ce, {
            size: 26
          })), r($, t(j, {
            get each() {
              return G();
            },
            children: (a) => (() => {
              var v = pe(), h = v.firstChild, b = h.firstChild, I = h.nextSibling, w = I.firstChild, T = w.nextSibling;
              return v.$$click = () => O(a), r(h, t(u, {
                get when() {
                  return a.thumb;
                },
                get fallback() {
                  return t(F, {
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
              }), b), b.$$click = (i) => L(a.id, i), r(b, t(oe, {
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
              }), null), r(w, () => a.name), T.$$click = (i) => B(a.id, i), r(T, t(me, {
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
