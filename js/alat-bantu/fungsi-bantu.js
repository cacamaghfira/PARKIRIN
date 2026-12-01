// ============================================================
// js/alat-bantu/fungsi-bantu.js
// FUNGSI BANTU UMUM
// Kumpulan fungsi kecil yang dipakai berulang:
// hash() angka acak tetap, jarak() hitung meter antar titik, esc() pengaman teks,
// durasi() format lama parkir, normalPlat() rapikan plat, gedungDari()/areaDari() cari data.
// ============================================================

// angka acak tetap (0 sampai 1) dari sebuah teks
function hash(s) { // angka acak tetap (0 sampai 1) dari sebuah teks
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

// ---------- FUNGSI BANTU ----------
function jarak(a, b) { // meter (rumus haversine)
  const r = x => x * Math.PI / 180, dl = r(b.lat - a.lat), dg = r(b.lng - a.lng);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dg / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function durasi(ms) { const m = Math.max(1, Math.round(ms / 6e4)); return m >= 60 ? Math.floor(m / 60) + " jam " + (m % 60) + " menit" : m + " menit"; }
function normalPlat(p) { // "bl1234ab" -> "BL 1234 AB", salah format -> null
  const m = String(p).toUpperCase().replace(/\s+/g, "").match(/^([A-Z]{1,2})(\d{1,4})([A-Z]{0,3})$/);
  return m ? [m[1], m[2], m[3]].filter(Boolean).join(" ") : null;
}
const gedungDari = id => GEDUNG.find(g => g.id === id);
const areaDari = id => AREA.find(a => a.id === id);
const namaArea = a => a.nama + " - " + gedungDari(a.gedung).nama;
