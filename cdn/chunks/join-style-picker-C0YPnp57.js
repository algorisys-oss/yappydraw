import { aB as n, aK as i, at as g, aL as $, aE as u, aM as o, aG as I, aH as v, aN as J, s as R } from "./index-D6jHPQov.js";
import { M as _ } from "./math-number-input-D98dE-NU.js";
import { s as y, j as s, a as z, b as D, c as E, d as M } from "./join-style-DzX9Vxf8.js";
var N = /* @__PURE__ */ v('<span class="pv-field-input pv-join-size">'), k = /* @__PURE__ */ v("<span class=pv-spacing-unit>"), K = /* @__PURE__ */ v('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const T = ["px", "mm", "in"], H = (m) => {
  const c = () => {
    const e = R.globalSettings.measurementUnit;
    return e && T.includes(e) ? e : "px";
  }, p = () => J(1, c()), S = () => s() === "fillet" ? E() : M(), b = (e) => s() === "fillet" ? z(e) : D(e);
  return (() => {
    var e = K(), l = e.firstChild, h = l.firstChild, f = h.nextSibling, j = f.nextSibling, x = j.nextSibling;
    return l.addEventListener("change", (t) => y(t.currentTarget.value)), n(h, () => i("pathCommands.joinStraight")), n(f, () => i("pathCommands.joinExtend")), n(j, () => i("pathCommands.joinFillet")), n(x, () => i("pathCommands.joinChamfer")), n(e, g(I, {
      get when() {
        return s() === "fillet" || s() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = N();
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
          var t = k();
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
  H as J
};
