import { al as c, au as s, av as n, at as S, aS as y, ay as m, az as o, b7 as z, aB as R, aJ as v, b6 as _ } from "./index-Bx14QkhY.js";
import { M as D } from "./math-number-input-LtW-VHGA.js";
const [i, I] = c("straight"), [b, P] = c(10), [x, w] = c(10);
function A() {
  switch (i()) {
    case "extend":
      return { kind: "extend" };
    case "fillet":
      return { kind: "fillet", radius: b() };
    case "chamfer":
      return { kind: "chamfer", distance: x() };
    default:
      return { kind: "straight" };
  }
}
var E = /* @__PURE__ */ v('<span class="pv-field-input pv-join-size">'), M = /* @__PURE__ */ v("<span class=pv-spacing-unit>"), F = /* @__PURE__ */ v('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const B = (u) => {
  const h = z, f = _, k = () => i() === "fillet" ? b() : x(), J = (a) => i() === "fillet" ? P(a) : w(a);
  return (() => {
    var a = F(), r = a.firstChild, p = r.firstChild, g = p.nextSibling, j = g.nextSibling, $ = j.nextSibling;
    return r.addEventListener("change", (t) => I(t.currentTarget.value)), s(p, () => n("pathCommands.joinStraight")), s(g, () => n("pathCommands.joinExtend")), s(j, () => n("pathCommands.joinFillet")), s($, () => n("pathCommands.joinChamfer")), s(a, S(R, {
      get when() {
        return i() === "fillet" || i() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = E();
          return s(t, S(D, {
            get value() {
              return Math.round(k() * f() * 1e3) / 1e3;
            },
            step: 1,
            live: !1,
            get unit() {
              return h();
            },
            get title() {
              return y(() => i() === "fillet")() ? n("pathCommands.joinRadius") : n("pathCommands.joinDistance");
            },
            onCommit: (e) => {
              Number.isFinite(e) && e > 0 && J(e / f());
            }
          })), m((e) => {
            var l = `${u.testId}-size`, d = i() === "fillet" ? n("pathCommands.joinRadius") : n("pathCommands.joinDistance");
            return l !== e.e && o(t, "data-testid", e.e = l), d !== e.t && o(t, "title", e.t = d), e;
          }, {
            e: void 0,
            t: void 0
          }), t;
        })(), (() => {
          var t = M();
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
  B as J,
  A as c
};
