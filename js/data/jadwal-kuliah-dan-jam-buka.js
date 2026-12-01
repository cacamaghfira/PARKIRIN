// ============================================================
// js/data/jadwal-kuliah-dan-jam-buka.js
// JADWAL KULIAH DAN JAM BUKA PARKIR
// Jumlah kelas per hari dan per jam (dasar penentu ramai atau sepinya kampus),
// serta jam buka dan tutup area parkir.
// ============================================================

// ---------- DATA JADWAL PERKULIAHAN (portal data USK) ----------
const DATA_HARI = [
  { l: "Senin", k: 1903, m: 46561 }, { l: "Selasa", k: 1857, m: 46636 }, { l: "Rabu", k: 1589, m: 40084 },
  { l: "Kamis", k: 1724, m: 43390 }, { l: "Jumat", k: 1611, m: 36474 }, { l: "Sabtu", k: 733, m: 13353 },
  { l: "Minggu", k: 0, m: 0 }, { l: "Lainnya", k: 3228, m: null }
];
const DATA_JAM = [
  { l: "08:00-10:00", k: 3652, m: 87058 }, { l: "10:00-12:00", k: 1765, m: 42939 },
  { l: "12:00-14:00", k: 0, m: 0 }, { l: "14:00-16:00", k: 2344, m: 57380 },
  { l: "16:00-18:00", k: 1559, m: 38271 }, { l: "Lainnya", k: 3325, m: 55374 }
];
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const KELAS_HARI = [0, 1903, 1857, 1589, 1724, 1611, 733]; // diurutkan sesuai Date.getDay()
const JAM_BUKA = 6, JAM_TUTUP = 21;
