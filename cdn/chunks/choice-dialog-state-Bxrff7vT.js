import { av as r } from "./index-BC635sxZ.js";
const [s, t] = r(null);
function l(e, n, i) {
  return s()?.resolve(null), new Promise((o) => t({ title: e, message: n, choices: i, resolve: o }));
}
export {
  l as askChoice,
  s as pendingChoice
};
