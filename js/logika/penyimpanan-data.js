// ============================================================
// js/logika/penyimpanan-data.js
// PENYIMPANAN DATA DAN AKUN DEMO
// Menyimpan dan membaca data di localStorage browser: muat() dan simpan().
// buatUser() membuat akun baru lengkap dengan riwayat parkir demo di Fakultas Teknik.
// ============================================================

// ---------- PENYIMPANAN (localStorage) ----------
const KUNCI = "parkirin_v6";
function muat() { // hapus data versi lama
  try { localStorage.removeItem("parkirin_v4"); localStorage.removeItem("parkirin_v5"); } catch (e) {}
  let d = null; try { d = JSON.parse(localStorage.getItem(KUNCI)); } catch (e) {}
  d = d || { users: {}, sesi: null }; d.users = d.users || {}; d.pengaduan = d.pengaduan || [];
  return d;
}
function simpan(db) { localStorage.setItem(KUNCI, JSON.stringify(db)); }

// Membuat akun baru lengkap dengan riwayat parkir contoh, supaya terlihat seperti pengguna lama
function buatUser(nim, peran) {
  const H = "ABCDEFGHJKLMNPRSTUVWXY", r = i => hash(nim + i);
  const plat = "BL " + (1000 + Math.floor(r(1) * 8999)) + " " + H[Math.floor(r(2) * 22)] + H[Math.floor(r(3) * 22)];
  // demo: riwayat di Fakultas Teknik, rata-rata 4 jam, paling sering Selasa, Rabu, dan Kamis
  const poolFT = AREA.filter(a => a.gedung === "FT" && a.dosen === (peran === "dosen"));
  const riwayat = [], sekarang = Date.now();
  // 6 minggu terakhir: Selasa, Rabu, Kamis hampir selalu; Senin dan Jumat kadang saja
  for (let w = 0; w < 6; w++) [1, 2, 3, 4, 5].forEach(hr => {
    const kunci = w * 10 + hr, peluang = hr >= 2 && hr <= 4 ? 0.9 : 0.25;
    if (r(60 + kunci) > peluang) return;
    const t = new Date(); t.setDate(t.getDate() - ((t.getDay() - hr + 7) % 7) - w * 7);
    t.setHours(7 + Math.floor(r(20 + kunci) * 3), Math.floor(r(30 + kunci) * 60), 0, 0);
    if (t.getTime() > sekarang - 5 * 36e5) return;
    const k = hash(nim + "area" + kunci), area = poolFT[Math.min(poolFT.length - 1, Math.floor((k < 0.45 ? 0 : k < 0.75 ? 1 : 2) * (poolFT.length > 1 ? 1 : 0)))];
    riwayat.push({ t: t.getTime(), area: area.id, jenis: "motor", plat, dur: (3.4 + hash(nim + "dur" + kunci) * 1.2) * 36e5 });
  });
  riwayat.sort((a, b) => b.t - a.t);
  return { nim, peran, kendaraan: [{ jenis: "motor", plat }], riwayat, aktif: null, cari: [] };
}
