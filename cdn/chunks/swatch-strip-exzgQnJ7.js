import { au as m, at as w, ay as g, b3 as b, av as f, aA as M, az as s, aw as $, aD as p, aJ as y, c6 as P, c7 as x, s as C, aL as A } from "./index-lNONXWNm.js";
const c = (l) => Math.round(Math.max(0, Math.min(255, l))).toString(16).padStart(2, "0");
function E(l, i, r) {
  const o = (e) => (e + l / 30) % 12, n = i * Math.min(r, 1 - r), a = (e) => r - n * Math.max(-1, Math.min(o(e) - 3, 9 - o(e), 1));
  return `#${c(a(0) * 255)}${c(a(8) * 255)}${c(a(4) * 255)}`;
}
const D = [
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
], H = [[0.85, "light"], [0.65, "soft"], [0.48, ""], [0.3, "dark"]];
function L() {
  const l = [];
  for (let r = 0; r <= 8; r++) {
    const o = Math.round(r / 8 * 255);
    l.push({ label: r === 0 ? "Black" : r === 8 ? "White" : `Grey ${Math.round(r / 8 * 100)}%`, value: `#${c(o)}${c(o)}${c(o)}` });
  }
  const i = [];
  for (const [r, o] of D)
    for (const [n, a] of H)
      i.push({ label: a ? `${o} (${a})` : o, value: E(r, 0.8, n) });
  return [...l, ...i];
}
var B = /* @__PURE__ */ y("<div class=pv-swatch-strip data-testid=pv-swatch-strip role=toolbar><span class=pv-strip-sep aria-hidden=true>"), S = /* @__PURE__ */ y("<button class=pv-swatch>");
const R = () => {
  const l = () => x(C.globalSettings.colorPalette).swatches, i = L(), r = (o, n) => {
    o.preventDefault(), P(o.shiftKey ? "stroke" : "fill", n);
  };
  return (() => {
    var o = B(), n = o.firstChild;
    return m(o, w($, {
      get each() {
        return l();
      },
      children: (a) => (() => {
        var e = S();
        return e.$$click = (t) => r(t, a.value), g((t) => {
          var v = !!b(a.value), h = b(a.value) ? void 0 : {
            background: a.value
          }, u = a.value, d = b(a.value) ? f("workspace.noPaint") : a.label, k = b(a.value) ? f("workspace.noPaint") : `${a.label} — ${a.value}`;
          return v !== t.e && e.classList.toggle("is-none", t.e = v), t.t = M(e, h, t.t), u !== t.a && s(e, "data-color", t.a = u), d !== t.o && s(e, "aria-label", t.o = d), k !== t.i && s(e, "title", t.i = k), t;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0,
          i: void 0
        }), e;
      })()
    }), n), m(o, w($, {
      each: i,
      children: (a) => (() => {
        var e = S();
        return e.$$click = (t) => r(t, a.value), g((t) => {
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
      return e !== a.e && s(o, "aria-label", a.e = e), t !== a.t && s(o, "title", a.t = t), a;
    }, {
      e: void 0,
      t: void 0
    }), o;
  })();
};
A(["click"]);
export {
  R as SwatchStrip,
  R as default
};
