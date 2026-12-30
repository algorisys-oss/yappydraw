import { ah as h, an as H, ai as l, ao as I, ap as g, aq as s, ar as O, as as p, at as $, au as k, av as R, aw as o, ax as U, ay as B } from "./index-Ce46d0IM.js";
import { o as G } from "./use-escape-084lAlKX.js";
/* empty css                         */
import { c as K } from "./clapperboard-C_DPxBgT.js";
var W = /* @__PURE__ */ o("<div class=ng-overlay><div role=dialog aria-modal=true class=ng-modal><div class=ng-header><h2>New Animation</h2><button class=ng-close></button></div><p class=ng-lead>Pick a stage size, frame rate and length. Draw on the stage, add keyframes on the timeline, press Enter to play.</p><div class=ng-stage-row><span class=ng-stage-label>Stage</span><div class=ng-stage-chips></div></div><div class=ng-stage-row><span class=ng-stage-label>Frame rate</span><div class=ng-stage-chips></div><span class=ng-stage-label>Length</span><div class=ng-stage-chips></div></div><div class=ng-grid><button class=ng-card><span class=ng-card-icon></span><span class=ng-card-title>Blank Animation</span><span class=ng-card-sub>An empty stage and timeline — keyframes, tweens, onion skin"), j = /* @__PURE__ */ o("<button class=ng-stage-chip> <span class=ng-stage-dim>×"), J = /* @__PURE__ */ o("<button class=ng-stage-chip> fps"), Q = /* @__PURE__ */ o("<button class=ng-stage-chip>s <span class=ng-stage-dim> frames");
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
  G(k, () => g(!1));
  const [_, x] = h(C[0]), [r, y] = h(24), [m, A] = h(H / 24), E = () => {
    g(!1);
    const i = _(), c = Math.max(1, Math.round(m() * r()));
    U("animation", {
      width: i.w,
      height: i.h
    }, void 0, {
      fps: r(),
      frameCount: c
    });
  };
  return l(R, {
    get when() {
      return k();
    },
    get children() {
      return l(I, {
        get children() {
          var i = W(), c = i.firstChild, f = c.firstChild, N = f.firstChild, b = N.nextSibling, F = f.nextSibling, v = F.nextSibling, L = v.firstChild, P = L.nextSibling, u = v.nextSibling, D = u.firstChild, w = D.nextSibling, M = w.nextSibling, T = M.nextSibling, q = u.nextSibling, S = q.firstChild, z = S.firstChild;
          return i.$$click = (e) => {
            e.target === e.currentTarget && g(!1);
          }, c.$$click = (e) => e.stopPropagation(), b.$$click = () => g(!1), s(b, l(O, {
            size: 18
          })), s(P, l(p, {
            each: C,
            children: (e) => (() => {
              var a = j(), t = a.firstChild, n = t.nextSibling, d = n.firstChild;
              return a.$$click = () => x(e), s(a, () => e.label, t), s(n, () => e.w, d), s(n, () => e.h, null), $(() => a.classList.toggle("active", _().key === e.key)), a;
            })()
          })), s(w, l(p, {
            each: V,
            children: (e) => (() => {
              var a = J(), t = a.firstChild;
              return a.$$click = () => y(e), s(a, e, t), $(() => a.classList.toggle("active", r() === e)), a;
            })()
          })), s(T, l(p, {
            each: [1, 2, 5, 10],
            children: (e) => (() => {
              var a = Q(), t = a.firstChild, n = t.nextSibling, d = n.firstChild;
              return a.$$click = () => A(e), s(a, e, t), s(n, () => e * r(), d), $(() => a.classList.toggle("active", m() === e)), a;
            })()
          })), S.$$click = E, s(z, l(K, {
            size: 22
          })), i;
        }
      });
    }
  });
};
B(["click"]);
export {
  ae as default
};
