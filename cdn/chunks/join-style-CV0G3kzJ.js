import { av as n } from "./index-sNngfKAe.js";
const [t, a] = n("straight"), [e, r] = n(10), [i, c] = n(10);
function d() {
  switch (t()) {
    case "extend":
      return { kind: "extend" };
    case "fillet":
      return { kind: "fillet", radius: e() };
    case "chamfer":
      return { kind: "chamfer", distance: i() };
    default:
      return { kind: "straight" };
  }
}
export {
  r as a,
  c as b,
  e as c,
  i as d,
  d as e,
  t as j,
  a as s
};
