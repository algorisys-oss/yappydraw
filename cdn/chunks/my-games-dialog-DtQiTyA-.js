import { av as A, az as I, bS as w, aw as t, aC as J, bT as c, aE as r, aF as R, aJ as u, bU as U, aG as W, aH as F, aP as y, aO as X, bC as Y, aK as g, bV as j, bW as q, b as m, bX as Q, s as d, bD as Z, bY as ee, bE as ae, ae as te, af as se, aM as le } from "./index-Dp4JsY1C.js";
import { s as C } from "./file-system-storage-BThn54ek.js";
import { startGame as re } from "./game-runtime-gBp05tCD.js";
import { o as ie } from "./use-escape-BZdw3SXN.js";
import { g as N, c as ne } from "./gamepad-2-DVkKGAX9.js";
import { p as oe } from "./play-DC-_3-91.js";
import { p as ce } from "./plus-D90srRbJ.js";
import { t as me } from "./trash-2-2DK56J2e.js";
var de = /* @__PURE__ */ g("<div class=mg-loading>Loading…"), ge = /* @__PURE__ */ g("<div class=mg-empty>No saved games yet. Make one with <strong>New Game</strong>, then <strong>Save</strong> it — it'll show up here."), ue = /* @__PURE__ */ g('<div class=mg-overlay><div role=dialog aria-modal=true class=mg-modal><div class=mg-header><div class=mg-title><h2>My Games</h2></div><button class=mg-close></button></div><div class=mg-body><div class=mg-grid><button class="mg-card mg-new"><span class=mg-new-plus></span><span class=mg-new-label>New Game'), fe = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), he = /* @__PURE__ */ g("<span class=mg-badge title=Code-authored> code"), pe = /* @__PURE__ */ g("<div class=mg-card><div class=mg-preview><button class=mg-play title=Play></button></div><div class=mg-row><span class=mg-name></span><button class=mg-del title=Delete>");
const Ge = () => {
  ie(w, () => c(!1));
  const [S, B] = A([]), [G, D] = A(!1), k = async () => {
    D(!0);
    try {
      const [e, s] = await Promise.all([C.listDrawings(), Y()]), n = e.map((l) => ({
        id: l,
        name: l,
        ...s[l] || {}
      })).filter((l) => l.isGame).sort((l, f) => (f.updatedAt || "").localeCompare(l.updatedAt || "") || l.name.localeCompare(f.name));
      B(n);
    } catch (e) {
      console.error(e);
    } finally {
      D(!1);
    }
  };
  I(() => {
    w() && k();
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
    const n = Q(d.elements, d.sceneBehaviors ?? [], d.gameScript, d.gameVars ?? [], d.blueprints, d.gameAuthoringMode);
    n && re(n) ? m("Playing — Esc or Stop to end", "info") : m("This game has no runnable script yet", "info");
  }, L = async (e) => {
    await z(e.id) && (c(!1), e.mode === "code" ? j(!0) : q(!0), m(`Opened "${e.name}"`, "success"));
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
      return w();
    },
    get children() {
      return t(J, {
        get children() {
          var e = ue(), s = e.firstChild, n = s.firstChild, l = n.firstChild, f = l.firstChild, P = l.nextSibling, p = n.nextSibling, $ = p.firstChild, T = $.firstChild, V = T.firstChild;
          return e.$$click = (a) => {
            a.target === a.currentTarget && c(!1);
          }, s.$$click = (a) => a.stopPropagation(), r(l, t(N, {
            size: 18
          }), f), P.$$click = () => c(!1), r(P, t(R, {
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
          }, r(V, t(ce, {
            size: 26
          })), r($, t(W, {
            get each() {
              return S();
            },
            children: (a) => (() => {
              var v = pe(), h = v.firstChild, b = h.firstChild, H = h.nextSibling, _ = H.firstChild, E = _.nextSibling;
              return v.$$click = () => L(a), r(h, t(u, {
                get when() {
                  return a.thumb;
                },
                get fallback() {
                  return t(N, {
                    size: 30
                  });
                },
                get children() {
                  var i = fe();
                  return F((o) => {
                    var M = a.thumb, x = a.name;
                    return M !== o.e && y(i, "src", o.e = M), x !== o.t && y(i, "alt", o.t = x), o;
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
              }), null), r(_, () => a.name), E.$$click = (i) => O(a.id, i), r(E, t(me, {
                size: 14
              })), F(() => y(_, "title", a.name)), v;
            })()
          }), null), r(p, t(u, {
            get when() {
              return X(() => !G())() && S().length === 0;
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
