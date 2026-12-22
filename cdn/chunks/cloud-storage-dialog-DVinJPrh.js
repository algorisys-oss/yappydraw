import { av as g, az as W, aA as X, c1 as $, aw as n, aE as i, bA as G, aF as ue, aJ as d, aH as _, aP as Z, aO as B, aG as fe, bB as ge, aN as he, aK as c, b as ee, bj as ve, aM as me } from "./index-B14fluq8.js";
import { c as K } from "./cloud-CYkgHTHE.js";
import { c as $e, l as _e } from "./log-out-CCDY8kIo.js";
import { f as be } from "./file-text-DYM-fqWv.js";
import { f as we } from "./folder-open-B1qqFf1z.js";
import { l as M } from "./loader-circle-Be9ibKM4.js";
import { t as pe } from "./trash-2-BexMZUsl.js";
var Se = /* @__PURE__ */ c("<div class=cloud-error>"), Ce = /* @__PURE__ */ c('<div class=cloud-signin><div class=cloud-signin-icon></div><p>Sign in with your Google account to save and load drawings from your Google Drive. Your files stay in your own Drive.</p><button class="cloud-btn primary">'), ye = /* @__PURE__ */ c("<img class=cloud-auth-avatar alt referrerpolicy=no-referrer>"), ke = /* @__PURE__ */ c("<span class=cloud-auth-name>"), xe = /* @__PURE__ */ c("<span class=cloud-auth-email>"), Ae = /* @__PURE__ */ c("<div class=cloud-auth><div class=cloud-auth-user><div class=cloud-auth-info></div></div><div class=cloud-auth-actions><button class=cloud-btn>Sign out"), De = /* @__PURE__ */ c('<div class=cloud-toolbar><div class=cloud-folder-path><span>YappyDraw</span></div><input class=cloud-search type=text placeholder="Search drawings...">'), ze = /* @__PURE__ */ c("<div class=cloud-empty>"), Fe = /* @__PURE__ */ c("<div class=cloud-load-more><button>Load more..."), Ee = /* @__PURE__ */ c("<div class=cloud-file-list>"), Ne = /* @__PURE__ */ c('<div class=cloud-confirm><span>Delete this file permanently?</span><div class=cloud-confirm-actions><button class=cloud-btn>Cancel</button><button class="cloud-btn danger">Delete'), Ie = /* @__PURE__ */ c('<div class=cloud-footer-left><input class=cloud-save-input type=text placeholder="File name">'), Le = /* @__PURE__ */ c('<div class=cloud-footer-right><button class=cloud-btn>Cancel</button><button class="cloud-btn primary">'), Oe = /* @__PURE__ */ c("<div class=cloud-footer-left>"), Pe = /* @__PURE__ */ c('<div class=cloud-footer-right><button class=cloud-btn>Cancel</button><button class="cloud-btn primary">Open'), Te = /* @__PURE__ */ c("<div class=cloud-footer>"), Ge = /* @__PURE__ */ c("<div class=cloud-backdrop><div role=dialog aria-modal=true class=cloud-dialog><div class=cloud-header><div class=cloud-header-left><h3></h3><div class=cloud-provider-badge>Google Drive</div></div><button class=cloud-close-btn>"), Be = /* @__PURE__ */ c("<div class=cloud-auth-avatar-placeholder>"), Ke = /* @__PURE__ */ c("<div class=cloud-loading>Loading files..."), Me = /* @__PURE__ */ c('<div><div class=cloud-file-icon></div><div class=cloud-file-info><div class=cloud-file-name></div><div class=cloud-file-meta></div></div><div class=cloud-file-actions><button class="cloud-file-action-btn danger"title=Delete>');
function Ue(o) {
  const [h, x] = g({
    isAuthenticated: !1
  }), [p, A] = g([]), [Q, D] = g(!1), [Y, f] = g(""), [z, te] = g(""), [S, N] = g(null), [b, I] = g(""), [j, q] = g(!1), [L, H] = g(!1), [J, le] = g(), [O, C] = g(null);
  W(() => {
    if (o.isOpen) {
      const e = (a) => {
        a.key === "Escape" && (a.preventDefault(), O() ? C(null) : o.onClose());
      };
      window.addEventListener("keydown", e), X(() => window.removeEventListener("keydown", e));
    }
  }), W(() => {
    if (o.isOpen) {
      const e = $.getAuthState();
      x(e), f(""), C(null), I(o.currentFileName || "untitled"), e.isAuthenticated && y();
      const a = $.getActiveProvider();
      if (a) {
        const v = a.onAuthStateChange((w) => {
          x(w), w.isAuthenticated && p().length === 0 && y();
        });
        X(v);
      }
    }
  });
  async function y(e) {
    D(!0), f("");
    try {
      const a = await $.list({
        query: z() || void 0,
        pageToken: e,
        pageSize: 50
      });
      A(e ? (v) => [...v, ...a.files] : a.files), le(a.nextPageToken);
    } catch (a) {
      f(a.message || "Failed to load files");
    } finally {
      D(!1);
    }
  }
  async function ie() {
    H(!0), f("");
    try {
      $.getActiveProvider() || await $.setActiveProvider("google-drive"), await $.signIn(), x($.getAuthState()), y();
    } catch (e) {
      f(e.message || "Sign-in failed");
    } finally {
      H(!1);
    }
  }
  async function ne() {
    try {
      await $.signOut(), x({
        isAuthenticated: !1
      }), A([]);
    } catch (e) {
      f(e.message || "Sign-out failed");
    }
  }
  async function R() {
    if (b().trim()) {
      q(!0), f("");
      try {
        const e = ve(b().trim());
        let a = S();
        if (!a) {
          const w = b().trim(), k = p().find((F) => F.name === w);
          k && (a = k.id);
        }
        const v = await $.save(e, {
          fileName: b().trim(),
          overwriteFileId: a || void 0
        });
        ee(`Saved "${v.name}" to Google Drive`, "success"), o.onSaveComplete(v), o.onClose();
      } catch (e) {
        f(e.message || "Save failed");
      } finally {
        q(!1);
      }
    }
  }
  async function U() {
    const e = S();
    if (e) {
      D(!0), f("");
      try {
        o.onLoad(e), o.onClose();
      } catch (a) {
        f(a.message || "Load failed");
      } finally {
        D(!1);
      }
    }
  }
  async function ae(e) {
    f("");
    try {
      await $.delete(e), A((a) => a.filter((v) => v.id !== e)), S() === e && N(null), C(null), ee("File deleted", "success");
    } catch (a) {
      f(a.message || "Delete failed");
    }
  }
  function P(e) {
    const a = e.target.value;
    te(a), clearTimeout(P._timer), P._timer = window.setTimeout(() => y(), 400);
  }
  function re(e) {
    if (!e) return "";
    try {
      return new Date(e).toLocaleDateString(void 0, {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return "";
    }
  }
  function se(e) {
    return e ? e < 1024 ? `${e} B` : e < 1024 * 1024 ? `${(e / 1024).toFixed(0)} KB` : `${(e / (1024 * 1024)).toFixed(1)} MB` : "";
  }
  return n(d, {
    get when() {
      return o.isOpen;
    },
    get children() {
      var e = Ge(), a = e.firstChild, v = a.firstChild, w = v.firstChild, k = w.firstChild, F = k.nextSibling, ce = F.firstChild, T = w.nextSibling;
      return e.$$click = (l) => {
        l.target === l.currentTarget && !window.getSelection()?.toString() && o.onClose();
      }, a.$$click = (l) => l.stopPropagation(), i(k, () => o.mode === "save" ? "Save to Cloud" : "Open from Cloud"), i(F, n(K, {
        size: 14
      }), ce), G(T, "click", o.onClose, !0), i(T, n(ue, {
        size: 20
      })), i(a, n(d, {
        get when() {
          return Y();
        },
        get children() {
          var l = Se();
          return i(l, n($e, {
            size: 16
          }), null), i(l, Y, null), l;
        }
      }), null), i(a, n(d, {
        get when() {
          return !h().isAuthenticated;
        },
        get children() {
          var l = Ce(), t = l.firstChild, r = t.nextSibling, s = r.nextSibling;
          return i(t, n(K, {
            size: 32
          })), s.$$click = ie, i(s, n(d, {
            get when() {
              return L();
            },
            get fallback() {
              return n(K, {
                size: 16
              });
            },
            get children() {
              return n(M, {
                size: 16,
                class: "cloud-spin"
              });
            }
          }), null), i(s, () => L() ? "Connecting..." : "Sign in with Google", null), _(() => s.disabled = L()), l;
        }
      }), null), i(a, n(d, {
        get when() {
          return h().isAuthenticated;
        },
        get children() {
          return [(() => {
            var l = Ae(), t = l.firstChild, r = t.firstChild, s = t.nextSibling, m = s.firstChild, E = m.firstChild;
            return i(t, n(d, {
              get when() {
                return h().userAvatar;
              },
              get fallback() {
                return (() => {
                  var u = Be();
                  return i(u, () => (h().userName || h().userEmail || "?")[0].toUpperCase()), u;
                })();
              },
              get children() {
                var u = ye();
                return _(() => Z(u, "src", h().userAvatar)), u;
              }
            }), r), i(r, n(d, {
              get when() {
                return h().userName;
              },
              get children() {
                var u = ke();
                return i(u, () => h().userName), u;
              }
            }), null), i(r, n(d, {
              get when() {
                return h().userEmail;
              },
              get children() {
                var u = xe();
                return i(u, () => h().userEmail), u;
              }
            }), null), m.$$click = ne, i(m, n(_e, {
              size: 14
            }), E), l;
          })(), (() => {
            var l = De(), t = l.firstChild, r = t.firstChild, s = t.nextSibling;
            return i(t, n(we, {
              size: 14
            }), r), s.$$input = P, _(() => s.value = z()), l;
          })(), n(d, {
            get when() {
              return !Q() || p().length > 0;
            },
            get fallback() {
              return (() => {
                var l = Ke(), t = l.firstChild;
                return i(l, n(M, {
                  size: 24,
                  class: "cloud-spin"
                }), t), l;
              })();
            },
            get children() {
              var l = Ee();
              return i(l, n(d, {
                get when() {
                  return B(() => p().length === 0)() && !Q();
                },
                get children() {
                  var t = ze();
                  return i(t, n(d, {
                    get when() {
                      return z();
                    },
                    fallback: "No drawings saved yet. Save your first drawing to get started.",
                    get children() {
                      return ['No drawings matching "', B(() => z()), '"'];
                    }
                  })), t;
                }
              }), null), i(l, n(fe, {
                get each() {
                  return p();
                },
                children: (t) => (() => {
                  var r = Me(), s = r.firstChild, m = s.nextSibling, E = m.firstChild, u = E.nextSibling, oe = m.nextSibling, V = oe.firstChild;
                  return r.$$dblclick = () => {
                    o.mode === "load" && (N(t.id), U());
                  }, r.$$click = () => {
                    N(t.id), o.mode === "save" && I(t.name);
                  }, i(s, n(be, {
                    size: 18
                  })), i(E, () => t.name), i(u, () => re(t.updatedAt), null), i(u, n(d, {
                    get when() {
                      return t.size;
                    },
                    get children() {
                      return [" · ", B(() => se(t.size))];
                    }
                  }), null), V.$$click = (de) => {
                    de.stopPropagation(), C(t.id);
                  }, i(V, n(pe, {
                    size: 14
                  })), _(() => ge(r, `cloud-file-item ${S() === t.id ? "selected" : ""}`)), r;
                })()
              }), null), i(l, n(d, {
                get when() {
                  return J();
                },
                get children() {
                  var t = Fe(), r = t.firstChild;
                  return r.$$click = () => y(J()), t;
                }
              }), null), l;
            }
          }), n(d, {
            get when() {
              return O();
            },
            get children() {
              var l = Ne(), t = l.firstChild, r = t.nextSibling, s = r.firstChild, m = s.nextSibling;
              return s.$$click = () => C(null), m.$$click = () => ae(O()), l;
            }
          }), (() => {
            var l = Te();
            return i(l, n(d, {
              get when() {
                return o.mode === "save";
              },
              get children() {
                return [(() => {
                  var t = Ie(), r = t.firstChild;
                  return r.$$keydown = (s) => {
                    s.key === "Enter" && R();
                  }, r.$$input = (s) => I(s.currentTarget.value), _(() => r.value = b()), t;
                })(), (() => {
                  var t = Le(), r = t.firstChild, s = r.nextSibling;
                  return G(r, "click", o.onClose, !0), s.$$click = R, i(s, n(d, {
                    get when() {
                      return j();
                    },
                    fallback: null,
                    get children() {
                      return n(M, {
                        size: 14,
                        class: "cloud-spin"
                      });
                    }
                  }), null), i(s, () => S() || p().some((m) => m.name === b().trim()) ? "Overwrite" : "Save", null), _(() => s.disabled = j() || !b().trim()), t;
                })()];
              }
            }), null), i(l, n(d, {
              get when() {
                return o.mode === "load";
              },
              get children() {
                return [Oe(), (() => {
                  var t = Pe(), r = t.firstChild, s = r.nextSibling;
                  return G(r, "click", o.onClose, !0), s.$$click = U, _(() => s.disabled = !S()), t;
                })()];
              }
            }), null), l;
          })()];
        }
      }), null), _(() => Z(T, "aria-label", he("common.close"))), e;
    }
  });
}
me(["click", "input", "keydown", "dblclick"]);
export {
  Ue as CloudStorageDialog
};
