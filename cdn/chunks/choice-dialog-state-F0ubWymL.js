import { an as r } from "./index-DWLrgdNT.js";
const [s, t] = r(null);
function l(n, e, i) {
  return s()?.resolve(null), new Promise((o) => t({ title: n, message: e, choices: i, resolve: o }));
}
export {
  l as askChoice,
  s as pendingChoice
};
