import { aw as a, ax as r } from "./index-B5fBJpVD.js";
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
