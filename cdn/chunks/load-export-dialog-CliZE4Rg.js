import { as as k, aw as P, ax as X, at as t, aB as i, bw as c, aC as Z, aG as p, aL as q, bB as ee, aE as J, c0 as B, aK as te, bx as H, aM as ie, aH as v, aJ as oe } from "./index-D6jHPQov.js";
import { u as I, d as M, c as ae, i as ne, a as se } from "./upload-HT1i8L_A.js";
import { c as Y } from "./cloud-2G66vroF.js";
import { f as L } from "./file-text-aJbfXODO.js";
import { t as le } from "./triangle-alert-CUifpgmm.js";
const O = {
  /**
   * Enable Google Drive as a cloud storage provider.
   * Requires VITE_GOOGLE_CLIENT_ID to be set for actual functionality.
   * Defaults to true if not specified.
   */
  enableGoogleDrive: !0,
  /**
   * Enable "Export to Rocket" in the Export/Save dialog.
   * Converts entity diagrams (UML Class / Table shapes) to Rocket Backend import JSON.
   * Defaults to false if not specified — must be explicitly opted in.
   */
  enableRocketExport: !1
};
var re = /* @__PURE__ */ v('<div class="alert-box warning"><div class=alert-text><strong>Loading a file</strong> will <strong>replace your existing content</strong>. You can back up your drawing first using the save options.'), ce = /* @__PURE__ */ v('<div class=option-card><div class="option-icon cloud"></div><div class=option-info><h4>Open from Google Drive</h4><p>Load a drawing from your Google Drive</p></div><button class=action-trigger>Open from Drive'), de = /* @__PURE__ */ v('<div class="options-grid load-grid"><div class=option-card><div class="option-icon disk"></div><div class=option-info><h4>Load from file</h4><p>Open a .yappy or .json drawing, or an editable .yappy.svg / .yappy.png image, from your device</p></div><button class=action-trigger>Load from file</button></div><div class=option-card><div class="option-icon json-paste"></div><div class=option-info><h4>Paste JSON</h4><p>Load a sketch by pasting its JSON content directly</p></div><button class=action-trigger>Paste JSON'), ve = /* @__PURE__ */ v("<div class=json-error>"), ue = /* @__PURE__ */ v(`<div class=json-input-section><div class=json-input-header><h4>Paste JSON</h4><button class=json-back-btn>Back</button></div><textarea class=json-textarea placeholder="Paste your YappyDraw JSON here...

{ &quot;version&quot;: 4, &quot;elements&quot;: [...], ... }"></textarea><button class="action-trigger json-load-btn">Load JSON`), pe = /* @__PURE__ */ v('<div class="option-card compact"><div class="option-icon image"></div><div class=option-info><h4>Export to Rocket</h4><p>Generate Rocket Backend import schema from entities</p></div><button class="action-trigger secondary">Export Rocket'), ge = /* @__PURE__ */ v('<div class="option-card compact"><div class="option-icon cloud"></div><div class=option-info><h4>Deploy to Rocket</h4><p>Export and push schema directly to your Rocket instance</p></div><button class="action-trigger secondary">Deploy'), fe = /* @__PURE__ */ v('<div class="option-card compact"><div class="option-icon cloud"></div><div class=option-info><h4>Save to Google Drive</h4><p>Save your drawing to Google Drive</p></div><button class="action-trigger secondary">Save to Drive'), he = /* @__PURE__ */ v('<div class="options-grid horizontal"><div class="option-card compact"><div class="option-icon disk"></div><div class=option-info><h4>Save to disk</h4><p>Export your drawing to a file for backup</p></div><button class="action-trigger secondary">Save to disk</button></div><div class="option-card compact"><div class="option-icon image"></div><div class=option-info><h4>Export as image</h4><p>Download your drawing as a PNG or SVG</p></div><button class="action-trigger secondary">Export as image</button></div><div class="option-card compact"><div class="option-icon disk"></div><div class=option-info><h4>Save as JSON</h4><p>Export uncompressed legacy format</p></div><button class="action-trigger secondary">Save JSON</button></div><div class="option-card compact"><div class="option-icon image"></div><div class=option-info><h4>Export as HTML</h4><p>Save as a standalone presentation file</p></div><button class="action-trigger secondary">Export HTML</button></div><div class="option-card compact"><div class="option-icon image"></div><div class=option-info><h4>Export to Excalidraw</h4><p>Open in Excalidraw (.excalidraw). Yappy-only shapes become outlines.</p></div><button class="action-trigger secondary">Export .excalidraw'), $e = /* @__PURE__ */ v("<div class=load-export-backdrop><div role=dialog aria-modal=true class=load-export-dialog><div class=dialog-header><div class=tabs><button><span>Load</span></button><button><span>Export / Save</span></button></div><button class=close-btn></button></div><div class=dialog-content></div><div class=dialog-footer><div class=help-tip><span>.yappy / .json (yappy exported) or Workspace data is stored locally in your browser.");
const ye = (o) => {
  const [_, y] = k(o.initialTab), [w, m] = k(!1), [S, z] = k(""), [N, f] = k("");
  P(() => {
    o.isOpen && (y(o.initialTab), m(!1), z(""), f(""));
  }), P(() => {
    if (o.isOpen) {
      const d = (h) => {
        h.key === "Escape" && (h.preventDefault(), w() ? (m(!1), f("")) : o.onClose());
      };
      window.addEventListener("keydown", d), X(() => window.removeEventListener("keydown", d));
    }
  });
  const A = () => {
    const d = S().trim();
    if (!d) {
      f("Please paste JSON content");
      return;
    }
    try {
      JSON.parse(d);
    } catch {
      f("Invalid JSON — please check the format");
      return;
    }
    f(""), o.onLoadJson(d);
  };
  return t(p, {
    get when() {
      return o.isOpen;
    },
    get children() {
      var d = $e(), h = d.firstChild, j = h.firstChild, G = j.firstChild, $ = G.firstChild, K = $.firstChild, x = $.nextSibling, V = x.firstChild, C = G.nextSibling, E = j.nextSibling, W = E.nextSibling, T = W.firstChild, F = T.firstChild;
      return d.$$click = (e) => {
        e.target === e.currentTarget && !window.getSelection()?.toString() && o.onClose();
      }, h.$$click = (e) => e.stopPropagation(), $.$$click = () => y("load"), i($, t(I, {
        size: 18
      }), K), x.$$click = () => y("save"), i(x, t(M, {
        size: 18
      }), V), c(C, "click", o.onClose, !0), i(C, t(Z, {
        size: 20
      })), i(E, t(p, {
        get when() {
          return _() === "load";
        },
        get children() {
          return [(() => {
            var e = re(), a = e.firstChild;
            return i(e, t(le, {
              size: 24
            }), a), e;
          })(), t(p, {
            get when() {
              return !w();
            },
            get children() {
              var e = de(), a = e.firstChild, g = a.firstChild, s = a.nextSibling, u = s.firstChild;
              return c(a, "click", o.onLoadDisk, !0), i(g, t(I, {
                size: 32
              })), s.$$click = () => m(!0), i(u, t(ae, {
                size: 32
              })), i(e, t(p, {
                get when() {
                  return q(() => !0)() && O.enableGoogleDrive;
                },
                get children() {
                  var l = ce(), n = l.firstChild;
                  return c(l, "click", o.onLoadCloud, !0), i(n, t(Y, {
                    size: 32
                  })), l;
                }
              }), null), e;
            }
          }), t(p, {
            get when() {
              return w();
            },
            get children() {
              var e = ue(), a = e.firstChild, g = a.firstChild, s = g.nextSibling, u = a.nextSibling, l = u.nextSibling;
              return s.$$click = () => {
                m(!1), f("");
              }, u.$$keydown = (n) => n.stopPropagation(), u.$$input = (n) => {
                z(n.currentTarget.value), f("");
              }, ee((n) => setTimeout(() => n.focus(), 0), u), i(e, t(p, {
                get when() {
                  return N();
                },
                get children() {
                  var n = ve();
                  return i(n, N), n;
                }
              }), l), l.$$click = A, J(() => l.disabled = !S().trim()), J(() => u.value = S()), e;
            }
          })];
        }
      }), null), i(E, t(p, {
        get when() {
          return _() === "save";
        },
        get children() {
          var e = he(), a = e.firstChild, g = a.firstChild, s = a.nextSibling, u = s.firstChild, l = s.nextSibling, n = l.firstChild, D = l.nextSibling, Q = D.firstChild, R = D.nextSibling, U = R.firstChild;
          return c(a, "click", o.onSaveDisk, !0), i(g, t(M, {
            size: 24
          })), c(s, "click", o.onExportImage, !0), i(u, t(ne, {
            size: 24
          })), c(l, "click", o.onSaveDiskJson, !0), i(n, t(L, {
            size: 24
          })), c(D, "click", o.onExportHtml, !0), i(Q, t(L, {
            size: 24
          })), c(R, "click", o.onExportExcalidraw, !0), i(U, t(L, {
            size: 24
          })), i(e, t(p, {
            get when() {
              return O.enableRocketExport;
            },
            get children() {
              return [(() => {
                var r = pe(), b = r.firstChild;
                return c(r, "click", o.onExportRocket, !0), i(b, t(B, {
                  size: 24
                })), r;
              })(), (() => {
                var r = ge(), b = r.firstChild;
                return c(r, "click", o.onDeployRocket, !0), i(b, t(B, {
                  size: 24
                })), r;
              })()];
            }
          }), null), i(e, t(p, {
            get when() {
              return q(() => !0)() && O.enableGoogleDrive;
            },
            get children() {
              var r = fe(), b = r.firstChild;
              return c(r, "click", o.onSaveCloud, !0), i(b, t(Y, {
                size: 24
              })), r;
            }
          }), null), e;
        }
      }), null), i(T, t(se, {
        size: 14
      }), F), J((e) => {
        var a = `tab-btn ${_() === "load" ? "active" : ""}`, g = `tab-btn ${_() === "save" ? "active" : ""}`, s = te("common.close");
        return a !== e.e && H($, e.e = a), g !== e.t && H(x, e.t = g), s !== e.a && ie(C, "aria-label", e.a = s), e;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), d;
    }
  });
};
oe(["click", "input", "keydown"]);
export {
  ye as default
};
