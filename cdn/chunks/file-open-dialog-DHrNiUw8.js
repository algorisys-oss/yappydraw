import { as as p, bm as X, aw as M, at as c, bs as Y, aB as u, aC as H, aG as b, aT as j, aD as q, aE as E, aK as $, bt as B, aL as G, bu as J, aH as g, bv as R, b as P, aJ as U } from "./index-CP_YNGrL.js";
import { s as T } from "./file-system-storage-5u4YDkY8.js";
import { f as V } from "./file-text-BP2w6S_L.js";
import { t as Q } from "./trash-2-DlzaDxMI.js";
var W = /* @__PURE__ */ g("<div class=loading>Loading..."), Z = /* @__PURE__ */ g("<div class=empty>No saved drawings found."), ee = /* @__PURE__ */ g("<div class=modal-overlay><div role=dialog aria-modal=true class=modal-content><div class=modal-header><h3>Open Drawing</h3><button class=close-btn></button></div><div class=modal-body><div class=file-grid>"), te = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), ae = /* @__PURE__ */ g("<div><div class=file-card-preview></div><div class=file-card-row><span class=file-card-name></span><button class=delete-file-btn title=Delete>");
const re = (r) => {
  const [y, K] = p([]), [k, A] = p(!1), [h, w] = p(null), [C, _] = p(!1);
  let x = 0, L = 0;
  const S = async () => {
    A(!0);
    try {
      const [a, i] = await Promise.all([T.listDrawings(), J()]), e = a.map((t) => ({
        id: t,
        name: t,
        thumb: i[t]?.thumb,
        updatedAt: i[t]?.updatedAt
      })).sort((t, l) => t.updatedAt && l.updatedAt ? l.updatedAt.localeCompare(t.updatedAt) : t.updatedAt ? -1 : l.updatedAt ? 1 : t.name.localeCompare(l.name));
      K(e), e.length > 0 && w(e[0].id);
    } catch (a) {
      console.error(a);
    } finally {
      A(!1);
    }
  }, N = async (a, i) => {
    i.stopPropagation();
    const e = a;
    if (confirm(`Are you sure you want to delete "${e}"?`))
      try {
        await T.deleteDrawing(a), R(a), S(), P(`Deleted "${e}"`, "success");
      } catch {
        P("Failed to delete file", "error");
      }
  };
  return X(() => {
    const a = (e) => {
      if (!r.isOpen) return;
      const t = y();
      if (console.log("FileOpenDialog Key:", e.key, {
        files: t.length,
        activeId: h()
      }), t.length === 0) return;
      const l = h(), m = t.findIndex((o) => o.id === l);
      if (e.key === "ArrowDown") {
        e.preventDefault(), e.stopPropagation(), _(!0);
        const o = (m + 1) % t.length;
        w(t[o].id);
      } else if (e.key === "ArrowUp") {
        e.preventDefault(), e.stopPropagation(), _(!0);
        const o = (m - 1 + t.length) % t.length;
        w(t[o].id);
      } else e.key === "Enter" ? (e.preventDefault(), e.stopPropagation(), l && r.onSelect(l)) : e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), r.onClose());
    }, i = (e) => {
      (Math.abs(e.clientX - x) > 2 || Math.abs(e.clientY - L) > 2) && _(!1), x = e.clientX, L = e.clientY;
    };
    return window.addEventListener("keydown", a, !0), window.addEventListener("mousemove", i), () => {
      window.removeEventListener("keydown", a, !0), window.removeEventListener("mousemove", i);
    };
  }), M(() => {
    r.isOpen && (document.activeElement instanceof HTMLElement && document.activeElement.blur(), window.focus(), console.log("FileOpenDialog opened. Fetching files..."), S());
  }), M(() => {
    h() && r.isOpen && C() && setTimeout(() => {
      const i = document.querySelector(".file-item.active");
      i && i.scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    }, 0);
  }), c(b, {
    get when() {
      return r.isOpen;
    },
    get children() {
      var a = ee(), i = a.firstChild, e = i.firstChild, t = e.firstChild, l = t.nextSibling, m = e.nextSibling, o = m.firstChild;
      return a.$$click = (n) => {
        n.target === n.currentTarget && !window.getSelection()?.toString() && r.onClose();
      }, i.$$click = (n) => n.stopPropagation(), Y(l, "click", r.onClose, !0), u(l, c(H, {
        size: 20
      })), u(m, c(b, {
        get when() {
          return k();
        },
        get children() {
          return W();
        }
      }), o), u(m, c(b, {
        get when() {
          return j(() => !k())() && y().length === 0;
        },
        get children() {
          return Z();
        }
      }), o), u(o, c(q, {
        get each() {
          return y();
        },
        children: (n) => (() => {
          var v = ae(), O = v.firstChild, z = O.nextSibling, D = z.firstChild, F = D.nextSibling;
          return v.addEventListener("mouseenter", () => {
            C() || w(n.id);
          }), v.$$click = () => r.onSelect(n.id), u(O, c(b, {
            get when() {
              return n.thumb;
            },
            get fallback() {
              return c(V, {
                size: 28
              });
            },
            get children() {
              var s = te();
              return E((d) => {
                var f = n.thumb, I = n.name;
                return f !== d.e && $(s, "src", d.e = f), I !== d.t && $(s, "alt", d.t = I), d;
              }, {
                e: void 0,
                t: void 0
              }), s;
            }
          })), u(D, () => n.name), F.$$click = (s) => N(n.id, s), u(F, c(Q, {
            size: 14
          })), E((s) => {
            var d = `file-item file-card ${h() === n.id ? "active" : ""}`, f = n.name;
            return d !== s.e && B(v, s.e = d), f !== s.t && $(D, "title", s.t = f), s;
          }, {
            e: void 0,
            t: void 0
          }), v;
        })()
      })), E(() => $(l, "aria-label", G("common.close"))), a;
    }
  });
};
U(["click"]);
export {
  re as default
};
