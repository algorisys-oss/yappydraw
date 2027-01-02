import { u as T, s as m, a as b, Z as B, b as E } from "./browser-Dmp2GC8_.js";
import { k as O, l as z, n as U, m as x, o as I, q as $, r as j, v as J, w as M, x as P } from "./index-DWLrgdNT.js";
const S = "yappy-drawings-backup", k = "drawings.json", Z = 3.9 * 2 ** 30;
class F extends Error {
}
const q = (i) => i.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").trim().slice(0, 80) || "Untitled";
async function C(i, c) {
  await I();
  const o = c && new Set(c), n = (await $()).filter((t) => !o || o.has(t.id)), l = await j(), w = [], a = [];
  let p = 0, d = null;
  const e = new B((t, r) => {
    t ? d = t : (w.push(r), p += r.length);
  }), s = (t, r) => {
    const f = new E(t);
    e.add(f), f.push(r, !0);
  };
  for (let t = 0; t < n.length; t++) {
    i?.(t, n.length);
    const r = await J(n[t].id);
    if (!r) continue;
    const f = String(t + 1).padStart(3, "0"), { id: g, name: h, createdAt: v, updatedAt: D } = r.meta, u = { id: g, name: h, createdAt: v, updatedAt: D, file: `drawings/${f} ${q(h)}.yappy` }, y = M(l, l.in[g]).map((N) => N.name);
    if (y.length && (u.folder = y), s(u.file, await P(r.json)), r.thumb && s(u.preview = `previews/${f}.txt`, b(r.thumb)), a.push(u), d || p > Z) throw d ?? new Error("The backup would be too large for one file.");
  }
  if (s(k, b(JSON.stringify({ format: S, version: 1, createdAt: (/* @__PURE__ */ new Date()).toISOString(), drawings: a }, null, 1))), e.end(), d) throw d;
  return { blob: new Blob(w, { type: "application/zip" }), saved: a.length, skipped: n.length - a.length };
}
const W = async (i) => (await C(void 0, i)).blob, A = (i, c) => typeof i == "string" && !Number.isNaN(Date.parse(i)) ? i : c;
async function X(i, c) {
  let o, n;
  try {
    o = T(new Uint8Array(await i.arrayBuffer()));
    const a = JSON.parse(m(o[k]));
    if (a.format !== S || !Array.isArray(a.drawings)) throw new Error("not ours");
    n = a.drawings;
  } catch {
    throw new F("This file is not a backup of My Drawings.");
  }
  const l = { added: 0, already: 0, failed: 0 }, w = (/* @__PURE__ */ new Date()).toISOString();
  for (let a = 0; a < n.length; a += 20) {
    c?.(a, n.length);
    const p = [];
    for (const e of n.slice(a, a + 20))
      try {
        const s = await O(o[e.file]), t = JSON.parse(s);
        if (!Array.isArray(t?.elements)) throw new Error("no drawing in it");
        const r = e.preview && o[e.preview] ? m(o[e.preview]) : "";
        p.push({
          json: s,
          folder: Array.isArray(e.folder) ? e.folder.slice(0, 50).map(String) : void 0,
          thumb: r.startsWith("data:image/") ? r : void 0,
          meta: z(t, s, {
            id: /^d-[\w-]{1,120}$/.test(e.id) ? e.id : U(),
            name: String(e.name ?? "").trim().slice(0, 300) || "Untitled",
            createdAt: A(e.createdAt, w),
            updatedAt: A(e.updatedAt, w)
          })
        });
      } catch (s) {
        console.warn("[drawings-backup] skipped", e?.file, s), l.failed++;
      }
    const d = await x(p);
    l.added += d, l.already += p.length - d;
  }
  return l;
}
export {
  F as NotABackupError,
  C as backupAll,
  W as backupDrawings,
  X as restoreBackup
};
