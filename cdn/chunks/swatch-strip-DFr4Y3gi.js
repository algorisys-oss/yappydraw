import { am as k, al as w, aq as m, aX as b, an as f, as as y, ar as s, ao as $, av as p, aB as M, bH as P, bI as x, s as C, aD as E } from "./index-amL4SXpf.js";
const v = (l) => Math.round(Math.max(0, Math.min(255, l))).toString(16).padStart(2, "0");
function H(l, i, r) {
  const o = (e) => (e + l / 30) % 12, n = i * Math.min(r, 1 - r), a = (e) => r - n * Math.max(-1, Math.min(o(e) - 3, 9 - o(e), 1));
  return `#${v(a(0) * 255)}${v(a(8) * 255)}${v(a(4) * 255)}`;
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
  for (let r = 0; r <= 8; r++) {
    const o = Math.round(r / 8 * 255);
    l.push({ label: r === 0 ? "Black" : r === 8 ? "White" : `Grey ${Math.round(r / 8 * 100)}%`, value: `#${v(o)}${v(o)}${v(o)}` });
  }
  const i = [];
  for (const [r, o] of A)
    for (const [n, a] of B)
      i.push({ label: a ? `${o} (${a})` : o, value: H(r, 0.8, n) });
  return [...l, ...i];
}
var G = /* @__PURE__ */ M("<div class=pv-swatch-strip data-testid=pv-swatch-strip role=toolbar><span class=pv-strip-sep aria-hidden=true>"), S = /* @__PURE__ */ M("<button class=pv-swatch>");
const R = () => {
  const l = () => x(C.globalSettings.colorPalette).swatches, i = D(), r = (o, n) => {
    o.preventDefault(), P(o.shiftKey ? "stroke" : "fill", n);
  };
  return (() => {
    var o = G(), n = o.firstChild;
    return k(o, w($, {
      get each() {
        return l();
      },
      children: (a) => (() => {
        var e = S();
        return e.$$click = (t) => r(t, a.value), m((t) => {
          var c = !!b(a.value), h = b(a.value) ? void 0 : {
            background: a.value
          }, u = a.value, d = b(a.value) ? f("workspace.noPaint") : a.label, g = b(a.value) ? f("workspace.noPaint") : `${a.label} — ${a.value}`;
          return c !== t.e && e.classList.toggle("is-none", t.e = c), t.t = y(e, h, t.t), u !== t.a && s(e, "data-color", t.a = u), d !== t.o && s(e, "aria-label", t.o = d), g !== t.i && s(e, "title", t.i = g), t;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0
        }), e;
      })()
    }), n), k(o, w($, {
      each: i,
      children: (a) => (() => {
        var e = S();
        return e.$$click = (t) => r(t, a.value), m((t) => {
          var c = a.value, h = a.value, u = a.label, d = `${a.label} — ${a.value}`;
          return c !== t.e && p(e, "background", t.e = c), h !== t.t && s(e, "data-color", t.t = h), u !== t.a && s(e, "aria-label", t.a = u), d !== t.o && s(e, "title", t.o = d), t;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0
        }), e;
      })()
    }), null), m((a) => {
      var e = f("workspace.strip"), t = f("workspace.strip");
      return e !== a.e && s(o, "aria-label", a.e = e), t !== a.t && s(o, "title", a.t = t), a;
    }, {
      e: void 0,
      t: void 0
    }), o;
  })();
};
E(["click"]);
export {
  R as SwatchStrip,
  R as default
};
