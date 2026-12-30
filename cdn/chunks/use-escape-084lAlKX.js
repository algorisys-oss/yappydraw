import { al as a, am as r } from "./index-Ce46d0IM.js";
function s(o, t) {
  a(() => {
    if (!o()) return;
    const e = (n) => {
      n.key === "Escape" && (n.preventDefault(), t());
    };
    window.addEventListener("keydown", e), r(() => window.removeEventListener("keydown", e));
  });
}
export {
  s as o
};
