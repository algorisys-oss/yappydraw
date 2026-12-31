import { ad as r } from "./index-amL4SXpf.js";
const [s, t] = r(null);
function l(e, n, i) {
  return s()?.resolve(null), new Promise((o) => t({ title: e, message: n, choices: i, resolve: o }));
}
export {
  l as askChoice,
  s as pendingChoice
};
