import { aq as m, ai as w, at as g, aD as b, az as f, aE as M, aB as s, as as $, b9 as p, aw as y, c3 as P, c4 as x, s as C, ay as E } from "./index-B248R4jZ.js";
const c = (l) => Math.round(Math.max(0, Math.min(255, l))).toString(16).padStart(2, "0");
function A(l, n, r) {
  const o = (e) => (e + l / 30) % 12, i = n * Math.min(r, 1 - r), a = (e) => r - i * Math.max(-1, Math.min(o(e) - 3, 9 - o(e), 1));
  return `#${c(a(0) * 255)}${c(a(8) * 255)}${c(a(4) * 255)}`;
}
const B = [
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
], D = [[0.85, "light"], [0.65, "soft"], [0.48, ""], [0.3, "dark"]];
function H() {
  const l = [];
  for (let r = 0; r <= 8; r++) {
    const o = Math.round(r / 8 * 255);
    l.push({ label: r === 0 ? "Black" : r === 8 ? "White" : `Grey ${Math.round(r / 8 * 100)}%`, value: `#${c(o)}${c(o)}${c(o)}` });
  }
  const n = [];
  for (const [r, o] of B)
    for (const [i, a] of D)
      n.push({ label: a ? `${o} (${a})` : o, value: A(r, 0.8, i) });
  return [...l, ...n];
}
var G = /* @__PURE__ */ y("<div class=pv-swatch-strip data-testid=pv-swatch-strip role=toolbar><span class=pv-strip-sep aria-hidden=true>"), S = /* @__PURE__ */ y("<button class=pv-swatch>");
const R = () => {
  const l = () => x(C.globalSettings.colorPalette).swatches, n = H(), r = (o, i) => {
    o.preventDefault(), P(o.shiftKey ? "stroke" : "fill", i);
  };
  return (() => {
    var o = G(), i = o.firstChild;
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
    }), i), m(o, w($, {
      each: n,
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
E(["click"]);
export {
  R as SwatchStrip,
  R as default
};
