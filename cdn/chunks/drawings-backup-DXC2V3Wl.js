import { u as S, s as f, a as g, Z as k, b as D } from "./browser-Dmp2GC8_.js";
import { k as N, l as v, n as T, m as B, o as E, q as O, r as z, v as U } from "./index-BwPsgkH3.js";
const y = "yappy-drawings-backup", m = "drawings.json", I = 3.9 * 2 ** 30;
class $ extends Error {
}
const j = (n) => n.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").trim().slice(0, 80) || "Untitled";
async function x(n) {
  await E();
  const s = await O(), o = [], i = [];
  let l = 0, d = null;
  const a = new k((e, t) => {
    e ? d = e : (o.push(t), l += t.length);
  }), c = (e, t) => {
    const r = new D(e);
    a.add(r), r.push(t, !0);
  };
  for (let e = 0; e < s.length; e++) {
    n?.(e, s.length);
    const t = await z(s[e].id);
    if (!t) continue;
    const r = String(e + 1).padStart(3, "0"), { id: w, name: p, createdAt: b, updatedAt: A } = t.meta, u = { id: w, name: p, createdAt: b, updatedAt: A, file: `drawings/${r} ${j(p)}.yappy` };
    if (c(u.file, await U(t.json)), t.thumb && c(u.preview = `previews/${r}.txt`, g(t.thumb)), i.push(u), d || l > I) throw d ?? new Error("The backup would be too large for one file.");
  }
  if (c(m, g(JSON.stringify({ format: y, version: 1, createdAt: (/* @__PURE__ */ new Date()).toISOString(), drawings: i }, null, 1))), a.end(), d) throw d;
  return { blob: new Blob(o, { type: "application/zip" }), saved: i.length, skipped: s.length - i.length };
}
const Z = async () => (await x()).blob, h = (n, s) => typeof n == "string" && !Number.isNaN(Date.parse(n)) ? n : s;
async function F(n, s) {
  let o, i;
  try {
    o = S(new Uint8Array(await n.arrayBuffer()));
    const a = JSON.parse(f(o[m]));
    if (a.format !== y || !Array.isArray(a.drawings)) throw new Error("not ours");
    i = a.drawings;
  } catch {
    throw new $("This file is not a backup of My Drawings.");
  }
  const l = { added: 0, already: 0, failed: 0 }, d = (/* @__PURE__ */ new Date()).toISOString();
  for (let a = 0; a < i.length; a += 20) {
    s?.(a, i.length);
    const c = [];
    for (const t of i.slice(a, a + 20))
      try {
        const r = await N(o[t.file]), w = JSON.parse(r);
        if (!Array.isArray(w?.elements)) throw new Error("no drawing in it");
        const p = t.preview && o[t.preview] ? f(o[t.preview]) : "";
        c.push({
          json: r,
          thumb: p.startsWith("data:image/") ? p : void 0,
          meta: v(w, r, {
            id: /^d-[\w-]{1,120}$/.test(t.id) ? t.id : T(),
            name: String(t.name ?? "").trim().slice(0, 300) || "Untitled",
            createdAt: h(t.createdAt, d),
            updatedAt: h(t.updatedAt, d)
          })
        });
      } catch (r) {
        console.warn("[drawings-backup] skipped", t?.file, r), l.failed++;
      }
    const e = await B(c);
    l.added += e, l.already += c.length - e;
  }
  return l;
}
export {
  $ as NotABackupError,
  x as backupAll,
  Z as backupDrawings,
  F as restoreBackup
};
