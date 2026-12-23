import { aE as n, aN as i, aw as g, aO as $, aH as u, aP as o, aJ as J, aK as v, aQ as I, s as R } from "./index-5VQOf4SR.js";
import { M as _ } from "./math-number-input-D1GJwHSs.js";
import { s as y, j as s, a as z, b as D, c as E, d as N } from "./join-style-B905k6Zm.js";
var k = /* @__PURE__ */ v('<span class="pv-field-input pv-join-size">'), w = /* @__PURE__ */ v("<span class=pv-spacing-unit>"), K = /* @__PURE__ */ v('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const M = ["px", "mm", "in"], F = (m) => {
  const c = () => {
    const e = R.globalSettings.measurementUnit;
    return e && M.includes(e) ? e : "px";
  }, p = () => I(1, c()), S = () => s() === "fillet" ? E() : N(), b = (e) => s() === "fillet" ? z(e) : D(e);
  return (() => {
    var e = K(), l = e.firstChild, h = l.firstChild, f = h.nextSibling, j = f.nextSibling, x = j.nextSibling;
    return l.addEventListener("change", (t) => y(t.currentTarget.value)), n(h, () => i("pathCommands.joinStraight")), n(f, () => i("pathCommands.joinExtend")), n(j, () => i("pathCommands.joinFillet")), n(x, () => i("pathCommands.joinChamfer")), n(e, g(J, {
      get when() {
        return s() === "fillet" || s() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = k();
          return n(t, g(_, {
            get value() {
              return Math.round(S() * p() * 1e3) / 1e3;
            },
            step: 1,
            live: !1,
            get title() {
              return $(() => s() === "fillet")() ? i("pathCommands.joinRadius") : i("pathCommands.joinDistance");
            },
            onCommit: (a) => {
              Number.isFinite(a) && a > 0 && b(a / p());
            }
          })), u((a) => {
            var r = `${m.testId}-size`, d = s() === "fillet" ? i("pathCommands.joinRadius") : i("pathCommands.joinDistance");
            return r !== a.e && o(t, "data-testid", a.e = r), d !== a.t && o(t, "title", a.t = d), a;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })(), (() => {
          var t = w();
          return n(t, c), t;
        })()];
      }
    }), null), u((t) => {
      var a = m.testId, r = i("pathCommands.joinStyleHint"), d = `${m.testId}-kind`, C = i("pathCommands.joinStyle");
      return a !== t.e && o(e, "data-testid", t.e = a), r !== t.t && o(e, "title", t.t = r), d !== t.a && o(l, "data-testid", t.a = d), C !== t.o && o(l, "aria-label", t.o = C), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), u(() => l.value = s()), e;
  })();
};
export {
  F as J
};
