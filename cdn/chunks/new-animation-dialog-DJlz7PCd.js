import { av as h, aB as I, aw as l, aC as q, aD as g, aE as s, aF as B, aG as p, aH as $, aI as k, aJ as G, aK as o, aL as K, aM as O } from "./index-CrkNdHd4.js";
import { o as R } from "./use-escape-C5bEsh7S.js";
/* empty css                         */
import { c as U } from "./clapperboard-xQ53Ducd.js";
var J = /* @__PURE__ */ o("<div class=ng-overlay><div role=dialog aria-modal=true class=ng-modal><div class=ng-header><h2>New Animation</h2><button class=ng-close></button></div><p class=ng-lead>Pick a stage size, frame rate and length. Draw on the stage, add keyframes on the timeline, press Enter to play.</p><div class=ng-stage-row><span class=ng-stage-label>Stage</span><div class=ng-stage-chips></div></div><div class=ng-stage-row><span class=ng-stage-label>Frame rate</span><div class=ng-stage-chips></div><span class=ng-stage-label>Length</span><div class=ng-stage-chips></div></div><div class=ng-grid><button class=ng-card><span class=ng-card-icon></span><span class=ng-card-title>Blank Animation</span><span class=ng-card-sub>An empty stage and timeline — keyframes, tweens, onion skin"), W = /* @__PURE__ */ o("<button class=ng-stage-chip> <span class=ng-stage-dim>×"), j = /* @__PURE__ */ o("<button class=ng-stage-chip> fps"), Q = /* @__PURE__ */ o("<button class=ng-stage-chip>s <span class=ng-stage-dim> frames");
const C = [{
  key: "hd",
  label: "HD 16:9",
  w: 1920,
  h: 1080
}, {
  key: "wide",
  label: "Wide 720p",
  w: 1280,
  h: 720
}, {
  key: "square",
  label: "Square",
  w: 1080,
  h: 1080
}, {
  key: "portrait",
  label: "Portrait 9:16",
  w: 1080,
  h: 1920
}], V = [12, 24, 30], ae = () => {
  R(k, () => g(!1));
  const [_, x] = h(C[0]), [r, y] = h(24), [m, A] = h(I / 24), E = () => {
    g(!1);
    const i = _(), c = Math.max(1, Math.round(m() * r()));
    K("animation", {
      width: i.w,
      height: i.h
    }, void 0, {
      fps: r(),
      frameCount: c
    });
  };
  return l(G, {
    get when() {
      return k();
    },
    get children() {
      return l(q, {
        get children() {
          var i = J(), c = i.firstChild, f = c.firstChild, F = f.firstChild, b = F.nextSibling, N = f.nextSibling, v = N.nextSibling, L = v.firstChild, D = L.nextSibling, u = v.nextSibling, M = u.firstChild, w = M.nextSibling, P = w.nextSibling, T = P.nextSibling, z = u.nextSibling, S = z.firstChild, H = S.firstChild;
          return i.$$click = (e) => {
            e.target === e.currentTarget && g(!1);
          }, c.$$click = (e) => e.stopPropagation(), b.$$click = () => g(!1), s(b, l(B, {
            size: 18
          })), s(D, l(p, {
            each: C,
            children: (e) => (() => {
              var a = W(), t = a.firstChild, n = t.nextSibling, d = n.firstChild;
              return a.$$click = () => x(e), s(a, () => e.label, t), s(n, () => e.w, d), s(n, () => e.h, null), $(() => a.classList.toggle("active", _().key === e.key)), a;
            })()
          })), s(w, l(p, {
            each: V,
            children: (e) => (() => {
              var a = j(), t = a.firstChild;
              return a.$$click = () => y(e), s(a, e, t), $(() => a.classList.toggle("active", r() === e)), a;
            })()
          })), s(T, l(p, {
            each: [1, 2, 5, 10],
            children: (e) => (() => {
              var a = Q(), t = a.firstChild, n = t.nextSibling, d = n.firstChild;
              return a.$$click = () => A(e), s(a, e, t), s(n, () => e * r(), d), $(() => a.classList.toggle("active", m() === e)), a;
            })()
          })), S.$$click = E, s(H, l(U, {
            size: 22
          })), i;
        }
      });
    }
  });
};
O(["click"]);
export {
  ae as default
};
