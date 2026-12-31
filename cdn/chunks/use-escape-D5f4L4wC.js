import { aH as a, af as r } from "./index-mbnkNSbE.js";
function i(o, t) {
  a(() => {
    if (!o()) return;
    const e = (n) => {
      n.key === "Escape" && (n.preventDefault(), t());
    };
    window.addEventListener("keydown", e), r(() => window.removeEventListener("keydown", e));
  });
}
export {
  i as o
};
