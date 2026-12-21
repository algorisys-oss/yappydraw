import { aB as m, at as w, aE as g, aM as b, aL as f, aN as y, aK as s, aD as $, br as p, aH as M, c4 as P, c5 as x, s as C, aJ as E } from "./index-BsapFLGz.js";
const c = (l) => Math.round(Math.max(0, Math.min(255, l))).toString(16).padStart(2, "0");
function H(l, i, o) {
  const r = (e) => (e + l / 30) % 12, n = i * Math.min(o, 1 - o), a = (e) => o - n * Math.max(-1, Math.min(r(e) - 3, 9 - r(e), 1));
  return `#${c(a(0) * 255)}${c(a(8) * 255)}${c(a(4) * 255)}`;
}
const A = [
  [0, "Red"],
  [25, "Orange"],
  [45, "Amber"],
  [60, "Yellow"],
  [90, "Lime"],
  [130, "Green"],
  [165, "Teal"],
  [190, "Cyan"],
  [215, "Sky"],
  [235, "Blue"],
  [265, "Violet"],
  [310, "Magenta"]
], B = [[0.85, "light"], [0.65, "soft"], [0.48, ""], [0.3, "dark"]];
function D() {
  const l = [];
  for (let o = 0; o <= 8; o++) {
    const r = Math.round(o / 8 * 255);
    l.push({ label: o === 0 ? "Black" : o === 8 ? "White" : `Grey ${Math.round(o / 8 * 100)}%`, value: `#${c(r)}${c(r)}${c(r)}` });
  }
  const i = [];
  for (const [o, r] of A)
    for (const [n, a] of B)
      i.push({ label: a ? `${r} (${a})` : r, value: H(o, 0.8, n) });
  return [...l, ...i];
}
var L = /* @__PURE__ */ M("<div class=pv-swatch-strip data-testid=pv-swatch-strip role=toolbar><span class=pv-strip-sep aria-hidden=true>"), S = /* @__PURE__ */ M("<button class=pv-swatch>");
const K = () => {
  const l = () => x(C.globalSettings.colorPalette).swatches, i = D(), o = (r, n) => {
    r.preventDefault(), P(r.shiftKey ? "stroke" : "fill", n);
  };
  return (() => {
    var r = L(), n = r.firstChild;
    return m(r, w($, {
      get each() {
        return l();
      },
      children: (a) => (() => {
        var e = S();
        return e.$$click = (t) => o(t, a.value), g((t) => {
          var v = !!b(a.value), h = b(a.value) ? void 0 : {
            background: a.value
          }, u = a.value, d = b(a.value) ? f("workspace.noPaint") : a.label, k = b(a.value) ? f("workspace.noPaint") : `${a.label} — ${a.value}`;
          return v !== t.e && e.classList.toggle("is-none", t.e = v), t.t = y(e, h, t.t), u !== t.a && s(e, "data-color", t.a = u), d !== t.o && s(e, "aria-label", t.o = d), k !== t.i && s(e, "title", t.i = k), t;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0
        }), e;
      })()
    }), n), m(r, w($, {
      each: i,
      children: (a) => (() => {
        var e = S();
        return e.$$click = (t) => o(t, a.value), g((t) => {
          var v = a.value, h = a.value, u = a.label, d = `${a.label} — ${a.value}`;
          return v !== t.e && p(e, "background", t.e = v), h !== t.t && s(e, "data-color", t.t = h), u !== t.a && s(e, "aria-label", t.a = u), d !== t.o && s(e, "title", t.o = d), t;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0
        }), e;
      })()
    }), null), g((a) => {
      var e = f("workspace.strip"), t = f("workspace.strip");
      return e !== a.e && s(r, "aria-label", a.e = e), t !== a.t && s(r, "title", a.t = t), a;
    }, {
      e: void 0,
      t: void 0
    }), r;
  })();
};
E(["click"]);
export {
  K as SwatchStrip,
  K as default
};
