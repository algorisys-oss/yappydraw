import { as as p, bq as X, aw as I, at as c, bw as Y, aB as u, aC as q, aG as b, aL as H, aD as j, aE as E, aM as y, bx as B, aK as G, by as J, aH as g, bz as R, b as P, aJ as U } from "./index-D6jHPQov.js";
import { s as T } from "./file-system-storage-BBsbrxJw.js";
import { f as V } from "./file-text-aJbfXODO.js";
import { t as Q } from "./trash-2-ChBqqzYy.js";
var W = /* @__PURE__ */ g("<div class=loading>Loading..."), Z = /* @__PURE__ */ g("<div class=empty>No saved drawings found."), ee = /* @__PURE__ */ g("<div class=modal-overlay><div role=dialog aria-modal=true class=modal-content><div class=modal-header><h3>Open Drawing</h3><button class=close-btn></button></div><div class=modal-body><div class=file-grid>"), te = /* @__PURE__ */ g("<img loading=lazy>", !0, !1, !1), ae = /* @__PURE__ */ g("<div><div class=file-card-preview></div><div class=file-card-row><span class=file-card-name></span><button class=delete-file-btn title=Delete>");
const re = (r) => {
  const [$, z] = p([]), [k, x] = p(!1), [h, w] = p(null), [A, _] = p(!1);
  let C = 0, L = 0;
  const S = async () => {
    x(!0);
    try {
      const [a, i] = await Promise.all([T.listDrawings(), J()]), e = a.map((t) => ({
        id: t,
        name: t,
        thumb: i[t]?.thumb,
        updatedAt: i[t]?.updatedAt
      })).sort((t, l) => t.updatedAt && l.updatedAt ? l.updatedAt.localeCompare(t.updatedAt) : t.updatedAt ? -1 : l.updatedAt ? 1 : t.name.localeCompare(l.name));
      z(e), e.length > 0 && w(e[0].id);
    } catch (a) {
      console.error(a);
    } finally {
      x(!1);
    }
  }, K = async (a, i) => {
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
      const t = $();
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
      (Math.abs(e.clientX - C) > 2 || Math.abs(e.clientY - L) > 2) && _(!1), C = e.clientX, L = e.clientY;
    };
    return window.addEventListener("keydown", a, !0), window.addEventListener("mousemove", i), () => {
      window.removeEventListener("keydown", a, !0), window.removeEventListener("mousemove", i);
    };
  }), I(() => {
    r.isOpen && (document.activeElement instanceof HTMLElement && document.activeElement.blur(), window.focus(), console.log("FileOpenDialog opened. Fetching files..."), S());
  }), I(() => {
    h() && r.isOpen && A() && setTimeout(() => {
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
      }, i.$$click = (n) => n.stopPropagation(), Y(l, "click", r.onClose, !0), u(l, c(q, {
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
          return H(() => !k())() && $().length === 0;
        },
        get children() {
          return Z();
        }
      }), o), u(o, c(j, {
        get each() {
          return $();
        },
        children: (n) => (() => {
          var v = ae(), M = v.firstChild, N = M.nextSibling, D = N.firstChild, O = D.nextSibling;
          return v.addEventListener("mouseenter", () => {
            A() || w(n.id);
          }), v.$$click = () => r.onSelect(n.id), u(M, c(b, {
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
                var f = n.thumb, F = n.name;
                return f !== d.e && y(s, "src", d.e = f), F !== d.t && y(s, "alt", d.t = F), d;
              }, {
                e: void 0,
                t: void 0
              }), s;
            }
          })), u(D, () => n.name), O.$$click = (s) => K(n.id, s), u(O, c(Q, {
            size: 14
          })), E((s) => {
            var d = `file-item file-card ${h() === n.id ? "active" : ""}`, f = n.name;
            return d !== s.e && B(v, s.e = d), f !== s.t && y(D, "title", s.t = f), s;
          }, {
            e: void 0,
            t: void 0
          }), v;
        })()
      })), E(() => y(l, "aria-label", G("common.close"))), a;
    }
  });
};
U(["click"]);
export {
  re as default
};
