import { aE as a, aw as s, aH as G, aK as b, bW as D, cV as F, ck as H, bV as B, aM as A, av as K, az as N, s as c, aC as O, aF as W, aJ as x, aG as J, aP as z, b as C, aN as q, cW as I, cn as P, cj as Q } from "./index-BXiGxj8l.js";
import { startGame as U } from "./game-runtime-B_V21K9j.js";
import { G as X } from "./game-templates-zxIUe3kh.js";
import { g as Y, c as M } from "./gamepad-2-CqTnvsJd.js";
import { g as Z, c as ee } from "./grid-2x2-BC0rjXJR.js";
import { w as te } from "./workflow-BQBtwlBL.js";
import { o as ae } from "./use-escape-Cg0W3IUi.js";
import { l as se } from "./lock-DBc0w859.js";
import { p as le } from "./play-Gz5XMjct.js";
var re = /* @__PURE__ */ b('<div class=gvs role=tablist aria-label="Game editor view"><button class=gvs-btn title="Simple builder (rule list)"> <span class=gvs-label>Simple</span></button><button class=gvs-btn title="Node graph (rules + message/flow wires)"> <span class=gvs-label>Graph</span></button><button class=gvs-btn title="Blueprint (execution flow)"> <span class=gvs-label>Blueprint</span></button><button class=gvs-btn title="Code (the game script)"> <span class=gvs-label>Code');
const S = (l) => {
  D(l === "simple"), F(l === "graph"), H(l === "blueprint"), B(l === "code");
}, ie = (l) => (() => {
  var m = re(), r = m.firstChild, v = r.firstChild, o = r.nextSibling, y = o.firstChild, p = o.nextSibling, _ = p.firstChild, h = p.nextSibling, i = h.firstChild;
  return r.$$click = () => S("simple"), a(r, s(Y, {
    size: 13
  }), v), o.$$click = () => S("graph"), a(o, s(Z, {
    size: 13
  }), y), p.$$click = () => S("blueprint"), a(p, s(te, {
    size: 13
  }), _), h.$$click = () => S("code"), a(h, s(M, {
    size: 13
  }), i), G((t) => {
    var $ = l.current === "simple", u = l.current === "graph", w = l.current === "blueprint", f = l.current === "code";
    return $ !== t.e && r.classList.toggle("active", t.e = $), u !== t.t && o.classList.toggle("active", t.t = u), w !== t.a && p.classList.toggle("active", t.a = w), f !== t.o && h.classList.toggle("active", t.o = f), t;
  }, {
    e: void 0,
    t: void 0,
    a: void 0,
    o: void 0
  }), m;
})();
A(["click"]);
var oe = /* @__PURE__ */ b("<div class=gs-banner><span>Generated from your blocks — read-only. <strong>Eject to code</strong> to hand-edit it (the blocks stay but stop compiling).</span><button class=gs-eject type=button> Eject to code"), ne = /* @__PURE__ */ b("<div class=gs-templates><span class=gs-templates-label>Start from:"), ce = /* @__PURE__ */ b("<button class=gs-save type=button>Save"), ge = /* @__PURE__ */ b(`<div class=gs-overlay><div role=dialog aria-modal=true class=gs-modal><div class=gs-header><div class=gs-title><h2>Code</h2></div><button class=gs-close type=button></button></div><textarea class=gs-editor placeholder="// Write your game here, or pick a template above.\\n// The script runs once on Play (like Flash's frame 1); game.onTick is your loop."></textarea><details class=gs-cheatsheet><summary>game.* cheat sheet</summary><pre>game.width / height / x / y      the page = your stage
game.onTick((dt, t) => …)        every frame; dt seconds since last
game.onKey('a', () => …)         once per press: left right up down a b
game.key('left')                 is a button held?
game.pointer()                   {x, y, down} in stage coordinates
game.onPointerDown((x, y) => …)  taps / clicks
game.spawn('circle', x, y, w, h, {backgroundColor: '#f00'})
game.spawnText('Hello', x, y, 32)
game.find('name')                by element id, tag, or its text
sprite.moveBy(dx, dy) / moveTo / centerAt / rotateBy / color / setText
sprite.x .y .width .height .cx .cy .destroy() .hide() .show()
game.hit(a, b)                   do two sprites overlap?
game.hud('SCORE 3')              big top text
game.end('GAME OVER')            freeze with a message (Stop restores)
game.pad(true/false)             force the touch gamepad on/off
game.random(min, max) · game.clamp(v, min, max)</pre></details><div class=gs-footer><span class=gs-hint></span><div class=gs-actions><button class=gs-play type=button> Play`), de = /* @__PURE__ */ b("<button class=gs-chip type=button>");
const _e = () => {
  const [l, m] = K(""), r = () => c.gameAuthoringMode === "code", v = () => I(c.elements, c.sceneBehaviors ?? [], c.gameVars ?? [], c.blueprints);
  N(() => {
    c.showGameScript && m(r() ? c.gameScript || "" : v() || "");
  });
  const o = () => B(!1);
  ae(() => c.showGameScript, o);
  const y = (i) => {
    const t = i ?? v() ?? c.gameScript ?? "";
    P(t), Q("code"), m(t), C("Now code-authored — the script is the source (blocks are kept but no longer compiled)", "info");
  }, p = (i) => {
    if (!r()) {
      y(i);
      return;
    }
    l().trim() && l() !== i && !confirm("Replace the current script with this template?") || m(i);
  }, _ = () => {
    r() && P(l());
  }, h = () => {
    const i = r() ? l() : v() || "";
    _(), o(), i && U(i) && C("Playing — Esc or Stop to end", "info");
  };
  return s(x, {
    get when() {
      return c.showGameScript;
    },
    get children() {
      return s(O, {
        get children() {
          var i = ge(), t = i.firstChild, $ = t.firstChild, u = $.firstChild, w = u.firstChild, f = u.nextSibling, g = $.nextSibling, L = g.nextSibling, V = L.nextSibling, E = V.firstChild, T = E.nextSibling, k = T.firstChild, j = k.firstChild;
          return i.$$keydown = (e) => {
            e.key === "Escape" && o();
          }, i.$$click = (e) => {
            e.target === e.currentTarget && o();
          }, t.$$click = (e) => e.stopPropagation(), a(u, s(M, {
            size: 18
          }), w), a(u, s(ie, {
            current: "code"
          }), null), f.$$click = o, a(f, s(W, {
            size: 18
          })), a(t, s(x, {
            get when() {
              return !r();
            },
            get children() {
              var e = oe(), d = e.firstChild, n = d.nextSibling, R = n.firstChild;
              return a(e, s(se, {
                size: 13
              }), d), n.$$click = () => y(), a(n, s(ee, {
                size: 13
              }), R), e;
            }
          }), g), a(t, s(x, {
            get when() {
              return r();
            },
            get children() {
              var e = ne();
              return e.firstChild, a(e, s(J, {
                each: X,
                children: (d) => (() => {
                  var n = de();
                  return n.$$click = () => p(d.script), a(n, () => d.name), n;
                })()
              }), null), e;
            }
          }), g), g.$$keydown = (e) => e.stopPropagation(), g.$$input = (e) => m(e.currentTarget.value), z(g, "spellcheck", !1), a(E, () => r() ? "Code-authored · saved with the document · works in HTML export" : "Visual game · edit the blocks in Simple / Graph / Blueprint"), a(T, s(x, {
            get when() {
              return r();
            },
            get children() {
              var e = ce();
              return e.$$click = () => {
                _(), C("Game script saved", "success");
              }, e;
            }
          }), k), k.$$click = h, a(k, s(le, {
            size: 16
          }), j), G((e) => {
            var d = q("common.close"), n = !r();
            return d !== e.e && z(f, "aria-label", e.e = d), n !== e.t && (g.readOnly = e.t = n), e;
          }, {
            e: void 0,
            t: void 0
          }), G(() => g.value = l()), i;
        }
      });
    }
  });
};
A(["click", "keydown", "input"]);
export {
  _e as default
};
