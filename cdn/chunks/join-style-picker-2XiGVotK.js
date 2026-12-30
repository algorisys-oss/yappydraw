import { ad as v, am as s, an as i, al as S, aK as y, aq as c, ar as o, at as I, aB as h, b0 as R, s as _ } from "./index-PnkwBRZZ.js";
import { M as z } from "./math-number-input-C2dTRWqF.js";
const [a, D] = v("straight"), [x, w] = v(10), [b, E] = v(10);
function P() {
  switch (a()) {
    case "extend":
      return { kind: "extend" };
    case "fillet":
      return { kind: "fillet", radius: x() };
    case "chamfer":
      return { kind: "chamfer", distance: b() };
    default:
      return { kind: "straight" };
  }
}
var K = /* @__PURE__ */ h('<span class="pv-field-input pv-join-size">'), M = /* @__PURE__ */ h("<span class=pv-spacing-unit>"), N = /* @__PURE__ */ h('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const T = ["px", "mm", "in"], q = (u) => {
  const m = () => {
    const e = _.globalSettings.measurementUnit;
    return e && T.includes(e) ? e : "px";
  }, p = () => R(1, m()), k = () => a() === "fillet" ? x() : b(), $ = (e) => a() === "fillet" ? w(e) : E(e);
  return (() => {
    var e = N(), r = e.firstChild, f = r.firstChild, g = f.nextSibling, j = g.nextSibling, J = j.nextSibling;
    return r.addEventListener("change", (t) => D(t.currentTarget.value)), s(f, () => i("pathCommands.joinStraight")), s(g, () => i("pathCommands.joinExtend")), s(j, () => i("pathCommands.joinFillet")), s(J, () => i("pathCommands.joinChamfer")), s(e, S(I, {
      get when() {
        return a() === "fillet" || a() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = K();
          return s(t, S(z, {
            get value() {
              return Math.round(k() * p() * 1e3) / 1e3;
            },
            step: 1,
            live: !1,
            get unit() {
              return m();
            },
            get title() {
              return y(() => a() === "fillet")() ? i("pathCommands.joinRadius") : i("pathCommands.joinDistance");
            },
            onCommit: (n) => {
              Number.isFinite(n) && n > 0 && $(n / p());
            }
          })), c((n) => {
            var l = `${u.testId}-size`, d = a() === "fillet" ? i("pathCommands.joinRadius") : i("pathCommands.joinDistance");
            return l !== n.e && o(t, "data-testid", n.e = l), d !== n.t && o(t, "title", n.t = d), n;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })(), (() => {
          var t = M();
          return s(t, m), t;
        })()];
      }
    }), null), c((t) => {
      var n = u.testId, l = i("pathCommands.joinStyleHint"), d = `${u.testId}-kind`, C = i("pathCommands.joinStyle");
      return n !== t.e && o(e, "data-testid", t.e = n), l !== t.t && o(e, "title", t.t = l), d !== t.a && o(r, "data-testid", t.a = d), C !== t.o && o(r, "aria-label", t.o = C), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), c(() => r.value = a()), e;
  })();
};
export {
  q as J,
  P as c
};
