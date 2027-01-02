import { an as c, aw as s, ax as n, av as S, aU as y, aA as m, aB as o, b9 as D, aD as R, aL as v, b8 as _ } from "./index-DWLrgdNT.js";
import { M as w } from "./math-number-input-Dfputmy6.js";
const [i, z] = c("straight"), [x, I] = c(10), [b, P] = c(10);
function L() {
  switch (i()) {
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
var E = /* @__PURE__ */ v('<span class="pv-field-input pv-join-size">'), M = /* @__PURE__ */ v("<span class=pv-spacing-unit>"), A = /* @__PURE__ */ v('<span class=pv-join-style><select class="pv-unit pv-join-kind"><option value=straight></option><option value=extend></option><option value=fillet></option><option value=chamfer>');
const N = (u) => {
  const h = D, f = _, k = () => i() === "fillet" ? x() : b(), $ = (a) => i() === "fillet" ? I(a) : P(a);
  return (() => {
    var a = A(), r = a.firstChild, p = r.firstChild, g = p.nextSibling, j = g.nextSibling, J = j.nextSibling;
    return r.addEventListener("change", (t) => z(t.currentTarget.value)), s(p, () => n("pathCommands.joinStraight")), s(g, () => n("pathCommands.joinExtend")), s(j, () => n("pathCommands.joinFillet")), s(J, () => n("pathCommands.joinChamfer")), s(a, S(R, {
      get when() {
        return i() === "fillet" || i() === "chamfer";
      },
      get children() {
        return [(() => {
          var t = E();
          return s(t, S(w, {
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
              Number.isFinite(e) && e > 0 && $(e / f());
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
  N as J,
  L as c
};
