// ============================================================
// js/logika/kepadatan-parkir.js
// PERHITUNGAN KEPADATAN PARKIR
// Menghitung berapa petak terisi pada hari dan jam tertentu: terisi(),
// lalu menentukan status Penuh, Padat, atau Lengang: status().
// ============================================================

// ---------- KEPADATAN: makin banyak kelas, makin padat ----------
function kelasPadaJam(j) {
  if (j >= 8 && j < 18) return DATA_JAM[Math.floor((j - 8) / 2)].k;
  if (j === 7) return 1800;                 // mahasiswa mulai berdatangan
  if (j === 6) return 600;
  return Math.max(0, 700 - (j - 18) * 250); // sore sampai malam
}
function beban(hari, jam) { // hasil 0 sampai 1
  const kelas = 0.6 * kelasPadaJam(jam) + 0.4 * kelasPadaJam(jam - 1); // kendaraan masih parkir dari jam sebelumnya
  const faktorHari = KELAS_HARI[hari] / 1903;
  return Math.min(1, 0.12 * (faktorHari > 0 ? 1 : 0.3) + (kelas / 3652) * faktorHari);
}
function bukaSekarang(d = new Date()) { return d.getHours() >= JAM_BUKA && d.getHours() < JAM_TUTUP; }

function terisi(a, jenis, d = new Date()) { // jumlah petak terisi, mengikuti hari dan jam
  const kap = a.kap[jenis], kondisi = a.profil[jenis], h = d.getDay(), j = d.getHours();
  if (!bukaSekarang(d)) return Math.round(kap * 0.05);   // area tutup, hampir kosong
  const L = beban(h, j);                                 // kepadatan kampus dari jumlah kelas (0 sampai 1)
  const acak = (hash(a.id + jenis + h + j) - 0.5) * 0.08;
  if (kondisi === "penuh") {
    // area favorit (dekat pintu) penuh sepanjang jam kerja Senin sampai Sabtu, di luar itu hanya padat
    if (h !== 0 && j >= 7 && j < 20) return kap;
    return Math.min(kap - 1, Math.round(kap * Math.min(0.95, 0.3 + 0.9 * L + acak)));
  }
  const rasio = kondisi === "padat" ? 0.45 + 0.5 * L : 0.1 + 0.45 * L; // padat baru terasa saat kampus ramai, lengang tetap longgar
  return Math.max(0, Math.min(kap - 1, Math.round(kap * Math.min(0.92, rasio + acak))));
}
function sudahTutup(mulai) { // true bila area tempat parkir itu sudah tutup sejak waktu mulai
  const t = new Date(mulai); t.setHours(JAM_TUTUP, 0, 0, 0);
  return Date.now() >= t.getTime();
}
function status(isi, kap) {
  if (isi >= kap) return { t: "Penuh", c: "bad" };
  return isi / kap >= 0.7 ? { t: "Padat", c: "warn" } : { t: "Lengang", c: "ok" };
}
