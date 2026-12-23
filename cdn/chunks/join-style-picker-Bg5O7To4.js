import { aE as i, aN as n, aw as C, aO as $, aH as v, aP as o, aJ as J, aK as c, aQ as I, s as R } from "./index-Bzs4Tldy.js";
import { M as _ } from "./math-number-input-DekVq4cU.js";
import { s as y, j as s, a as z, b as D, c as E, d as N } from "./join-style-CXbDnLGR.js";
var k = /* @__PURE__ */ c('<span class="pv-field-input pv-join-size">'), w = /* @__PURE__ */ c("<span class=pv-spacing-unit>"), K = /* @__PURE__ */ c('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const M = ["px", "mm", "in"], F = (m) => {
  const u = () => {
    const e = R.globalSettings.measurementUnit;
    return e && M.includes(e) ? e : "px";
  }, p = () => I(1, u()), S = () => s() === "fillet" ? E() : N(), b = (e) => s() === "fillet" ? z(e) : D(e);
  return (() => {
    var e = K(), l = e.firstChild, h = l.firstChild, f = h.nextSibling, j = f.nextSibling, x = j.nextSibling;
    return l.addEventListener("change", (t) => y(t.currentTarget.value)), i(h, () => n("pathCommands.joinStraight")), i(f, () => n("pathCommands.joinExtend")), i(j, () => n("pathCommands.joinFillet")), i(x, () => n("pathCommands.joinChamfer")), i(e, C(J, {
      get when() {
        return s() === "fillet" || s() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = k();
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
              Number.isFinite(a) && a > 0 && b(a / p());
            }
          })), v((a) => {
            var r = `${m.testId}-size`, d = s() === "fillet" ? n("pathCommands.joinRadius") : n("pathCommands.joinDistance");
            return r !== a.e && o(t, "data-testid", a.e = r), d !== a.t && o(t, "title", a.t = d), a;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })(), (() => {
          var t = w();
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
  F as J
};
