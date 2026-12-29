import { aF as i, aO as n, ax as C, aP as $, aI as v, aQ as o, aK as I, aL as c, aR as R, s as J } from "./index-9Ko2yRMJ.js";
import { M as _ } from "./math-number-input-BJ15k6-Y.js";
import { s as y, j as s, a as z, b as D, c as k, d as E } from "./join-style-BGqqPWYp.js";
var F = /* @__PURE__ */ c('<span class="pv-field-input pv-join-size">'), K = /* @__PURE__ */ c("<span class=pv-spacing-unit>"), M = /* @__PURE__ */ c('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const N = ["px", "mm", "in"], w = (m) => {
  const u = () => {
    const e = J.globalSettings.measurementUnit;
    return e && N.includes(e) ? e : "px";
  }, p = () => R(1, u()), S = () => s() === "fillet" ? k() : E(), x = (e) => s() === "fillet" ? z(e) : D(e);
  return (() => {
    var e = M(), l = e.firstChild, h = l.firstChild, f = h.nextSibling, j = f.nextSibling, b = j.nextSibling;
    return l.addEventListener("change", (t) => y(t.currentTarget.value)), i(h, () => n("pathCommands.joinStraight")), i(f, () => n("pathCommands.joinExtend")), i(j, () => n("pathCommands.joinFillet")), i(b, () => n("pathCommands.joinChamfer")), i(e, C(I, {
      get when() {
        return s() === "fillet" || s() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = F();
          return i(t, C(_, {
            get value() {
              return Math.round(S() * p() * 1e3) / 1e3;
            },
            step: 1,
            live: !1,
            get unit() {
              return u();
            },
            get title() {
              return $(() => s() === "fillet")() ? n("pathCommands.joinRadius") : n("pathCommands.joinDistance");
            },
            onCommit: (a) => {
              Number.isFinite(a) && a > 0 && x(a / p());
            }
          })), v((a) => {
            var r = `${m.testId}-size`, d = s() === "fillet" ? n("pathCommands.joinRadius") : n("pathCommands.joinDistance");
            return r !== a.e && o(t, "data-testid", a.e = r), d !== a.t && o(t, "title", a.t = d), a;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })(), (() => {
          var t = K();
          return i(t, u), t;
        })()];
      }
    }), null), v((t) => {
      var a = m.testId, r = n("pathCommands.joinStyleHint"), d = `${m.testId}-kind`, g = n("pathCommands.joinStyle");
      return a !== t.e && o(e, "data-testid", t.e = a), r !== t.t && o(e, "title", t.t = r), d !== t.a && o(l, "data-testid", t.a = d), g !== t.o && o(l, "aria-label", t.o = g), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), v(() => l.value = s()), e;
  })();
};
export {
  w as J
};
