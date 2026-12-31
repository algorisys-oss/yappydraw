import { ad as c, am as s, an as n, al as S, aK as _, aq as m, ar as o, a$ as y, at as R, aB as v, a_ as z } from "./index-CR5psdGO.js";
import { M as D } from "./math-number-input-BHj75RVP.js";
const [i, I] = c("straight"), [x, P] = c(10), [$, w] = c(10);
function q() {
  switch (i()) {
    case "extend":
      return { kind: "extend" };
    case "fillet":
      return { kind: "fillet", radius: x() };
    case "chamfer":
      return { kind: "chamfer", distance: $() };
    default:
      return { kind: "straight" };
  }
}
var E = /* @__PURE__ */ v('<span class="pv-field-input pv-join-size">'), K = /* @__PURE__ */ v("<span class=pv-spacing-unit>"), M = /* @__PURE__ */ v('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const A = (u) => {
  const h = y, f = z, b = () => i() === "fillet" ? x() : $(), k = (a) => i() === "fillet" ? P(a) : w(a);
  return (() => {
    var a = M(), r = a.firstChild, p = r.firstChild, g = p.nextSibling, j = g.nextSibling, J = j.nextSibling;
    return r.addEventListener("change", (t) => I(t.currentTarget.value)), s(p, () => n("pathCommands.joinStraight")), s(g, () => n("pathCommands.joinExtend")), s(j, () => n("pathCommands.joinFillet")), s(J, () => n("pathCommands.joinChamfer")), s(a, S(R, {
      get when() {
        return i() === "fillet" || i() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = E();
          return s(t, S(D, {
            get value() {
              return Math.round(b() * f() * 1e3) / 1e3;
            },
            step: 1,
            live: !1,
            get unit() {
              return h();
            },
            get title() {
              return _(() => i() === "fillet")() ? n("pathCommands.joinRadius") : n("pathCommands.joinDistance");
            },
            onCommit: (e) => {
              Number.isFinite(e) && e > 0 && k(e / f());
            }
          })), m((e) => {
            var l = `${u.testId}-size`, d = i() === "fillet" ? n("pathCommands.joinRadius") : n("pathCommands.joinDistance");
            return l !== e.e && o(t, "data-testid", e.e = l), d !== e.t && o(t, "title", e.t = d), e;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })(), (() => {
          var t = K();
          return s(t, h), t;
        })()];
      }
    }), null), m((t) => {
      var e = u.testId, l = n("pathCommands.joinStyleHint"), d = `${u.testId}-kind`, C = n("pathCommands.joinStyle");
      return e !== t.e && o(a, "data-testid", t.e = e), l !== t.t && o(a, "title", t.t = l), d !== t.a && o(r, "data-testid", t.a = d), C !== t.o && o(r, "aria-label", t.o = C), t;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    }), m(() => r.value = i()), a;
  })();
};
export {
  A as J,
  q as c
};
