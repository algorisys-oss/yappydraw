import { aw as A, aA as R, bL as _, ax as t, aD as H, bM as c, aF as r, aG as V, aK as u, bN as j, aH as q, aI as E, aQ as y, aP as J, bw as U, aL as g, bO as W, bP as X, b as m, bQ as Y, s as d, bx as Z, bR as ee, by as ae, af as te, ag as se, aN as le } from "./index-9Ko2yRMJ.js";
import { s as C } from "./file-system-storage-DNZXdnLa.js";
import { startGame as re } from "./game-runtime-C4PjZO8k.js";
import { o as ie } from "./use-escape-CuNpHyVT.js";
import { g as F, c as ne } from "./gamepad-2-DiUa1C4b.js";
import { p as oe } from "./play-D33XOpOT.js";
import { p as ce } from "./plus-CC_m80-Z.js";
import { t as me } from "./trash-2-CRqgM7Lc.js";
var de = /* @__PURE__ */ g("<div class=mg-loading>Loading…"), ge = /* @__PURE__ */ g("<div class=mg-empty>No saved games yet. Make one with <strong>New Game</strong>, then <strong>Save</strong> it — it'll show up here."), ue = /* @__PURE__ */ g('<div class=mg-overlay><div role=dialog aria-modal=true class=mg-modal><div class=mg-header><div class=mg-title><h2>My Games</h2></div><button class=mg-close></button></div><div class=mg-body><div class=mg-grid><button class="mg-card mg-new"><span class=mg-new-plus></span><span class=mg-new-label>New Game'), fe = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), he = /* @__PURE__ */ g("<span class=mg-badge title=Code-authored> code"), pe = /* @__PURE__ */ g("<div class=mg-card><div class=mg-preview><button class=mg-play title=Play></button></div><div class=mg-row><span class=mg-name></span><button class=mg-del title=Delete>");
const Se = () => {
  ie(_, () => c(!1));
  const [G, L] = A([]), [S, D] = A(!1), k = async () => {
    D(!0);
    try {
      const [e, s] = await Promise.all([C.listDrawings(), U()]), n = e.map((l) => ({
        id: l,
        name: l,
        ...s[l] || {}
      })).filter((l) => l.isGame).sort((l, f) => (f.updatedAt || "").localeCompare(l.updatedAt || "") || l.name.localeCompare(f.name));
      L(n);
    } catch (e) {
      console.error(e);
    } finally {
      D(!1);
    }
  };
  R(() => {
    _() && k();
  });
  const P = async (e) => {
    const s = await C.loadDrawing(e);
    if (!s)
      return m("Game not found", "error"), !1;
    const n = ee(s) ? s : ae(s);
    return te(n), se(n.metadata?.name || e), !0;
  }, B = async (e, s) => {
    if (s.stopPropagation(), !await P(e)) return;
    c(!1);
    const n = Y(d.elements, d.sceneBehaviors ?? [], d.gameScript, d.gameVars ?? [], d.blueprints, d.gameAuthoringMode);
    n && re(n) ? m("Playing — Esc or Stop to end", "info") : m("This game has no runnable script yet", "info");
  }, I = async (e) => {
    await P(e.id) && (c(!1), e.mode === "code" ? W(!0) : X(!0), m(`Opened "${e.name}"`, "success"));
  }, K = async (e, s) => {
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
      return t(H, {
        get children() {
          var e = ue(), s = e.firstChild, n = s.firstChild, l = n.firstChild, f = l.firstChild, x = l.nextSibling, p = n.nextSibling, $ = p.firstChild, z = $.firstChild, O = z.firstChild;
          return e.$$click = (a) => {
            a.target === a.currentTarget && c(!1);
          }, s.$$click = (a) => a.stopPropagation(), r(l, t(F, {
            size: 18
          }), f), x.$$click = () => c(!1), r(x, t(V, {
            size: 18
          })), r(p, t(u, {
            get when() {
              return S();
            },
            get children() {
              return de();
            }
          }), $), z.$$click = () => {
            c(!1), j(!0);
          }, r(O, t(ce, {
            size: 26
          })), r($, t(q, {
            get each() {
              return G();
            },
            children: (a) => (() => {
              var v = pe(), h = v.firstChild, b = h.firstChild, Q = h.nextSibling, w = Q.firstChild, M = w.nextSibling;
              return v.$$click = () => I(a), r(h, t(u, {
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
                  return E((o) => {
                    var T = a.thumb, N = a.name;
                    return T !== o.e && y(i, "src", o.e = T), N !== o.t && y(i, "alt", o.t = N), o;
                  }, {
                    e: void 0,
                    t: void 0
                  }), i;
                }
              }), b), b.$$click = (i) => B(a.id, i), r(b, t(oe, {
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
              }), null), r(w, () => a.name), M.$$click = (i) => K(a.id, i), r(M, t(me, {
                size: 14
              })), E(() => y(w, "title", a.name)), v;
            })()
          }), null), r(p, t(u, {
            get when() {
              return J(() => !S())() && G().length === 0;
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
