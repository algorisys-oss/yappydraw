import { as as n } from "./index-D6jHPQov.js";
const [t, a] = n("straight"), [e, r] = n(10), [s, c] = n(10);
function d() {
  switch (t()) {
    case "extend":
      return { kind: "extend" };
    case "fillet":
      return { kind: "fillet", radius: e() };
    case "chamfer":
      return { kind: "chamfer", distance: s() };
    default:
      return { kind: "straight" };
  }
}
export {
  r as a,
  c as b,
  e as c,
  s as d,
  d as e,
  t as j,
  a as s
};
