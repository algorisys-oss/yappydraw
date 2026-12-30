import { aq as n, az as i, ai as g, aA as $, at as v, aB as o, av as z, aw as c, aC as I, s as J } from "./index-BfaWHEdm.js";
import { M as R } from "./math-number-input-Dw-ZaRKT.js";
import { s as _, j as s, a as y, b as D, c as k, d as w } from "./join-style-a9w5kaGh.js";
var E = /* @__PURE__ */ c('<span class="pv-field-input pv-join-size">'), M = /* @__PURE__ */ c("<span class=pv-spacing-unit>"), N = /* @__PURE__ */ c('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const T = ["px", "mm", "in"], K = (m) => {
  const u = () => {
    const e = J.globalSettings.measurementUnit;
    return e && T.includes(e) ? e : "px";
  }, p = () => I(1, u()), S = () => s() === "fillet" ? k() : w(), b = (e) => s() === "fillet" ? y(e) : D(e);
  return (() => {
    var e = N(), l = e.firstChild, h = l.firstChild, f = h.nextSibling, j = f.nextSibling, x = j.nextSibling;
    return l.addEventListener("change", (t) => _(t.currentTarget.value)), n(h, () => i("pathCommands.joinStraight")), n(f, () => i("pathCommands.joinExtend")), n(j, () => i("pathCommands.joinFillet")), n(x, () => i("pathCommands.joinChamfer")), n(e, g(z, {
      get when() {
        return s() === "fillet" || s() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = E();
          return n(t, g(R, {
            get value() {
              return Math.round(S() * p() * 1e3) / 1e3;
            },
            step: 1,
            live: !1,
            get unit() {
              return u();
            },
            get title() {
              return $(() => s() === "fillet")() ? i("pathCommands.joinRadius") : i("pathCommands.joinDistance");
            },
            onCommit: (a) => {
              Number.isFinite(a) && a > 0 && b(a / p());
            }
          })), v((a) => {
            var r = `${m.testId}-size`, d = s() === "fillet" ? i("pathCommands.joinRadius") : i("pathCommands.joinDistance");
            return r !== a.e && o(t, "data-testid", a.e = r), d !== a.t && o(t, "title", a.t = d), a;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })(), (() => {
          var t = M();
          return n(t, u), t;
        })()];
      }
    }), null), v((t) => {
      var a = m.testId, r = i("pathCommands.joinStyleHint"), d = `${m.testId}-kind`, C = i("pathCommands.joinStyle");
      return a !== t.e && o(e, "data-testid", t.e = a), r !== t.t && o(e, "title", t.t = r), d !== t.a && o(l, "data-testid", t.a = d), C !== t.o && o(l, "aria-label", t.o = C), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), v(() => l.value = s()), e;
  })();
};
export {
  K as J
};
