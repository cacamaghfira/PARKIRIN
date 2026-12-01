// ============================================================
// js/logika/area-parkir.js
// PEMBUATAN AREA PARKIR
// Membuat daftar semua area parkir (AREA) dari daftar gedung.
// Berisi koordinat, kapasitas motor dan mobil, dan kondisi motor/mobil tiap area.
// Area Fakultas Teknik (A, B, C, D) diatur manual di blok if (g.id === "FT").
// ============================================================

// ---------- AREA PARKIR (dibuat otomatis: 2 sampai 4 area per gedung) ----------
// Selisih koordinat tiap area dari titik gedung (derajat). 0.0001 derajat kira-kira 11 meter.
const OFFSET = [[0.00022, -0.00012], [-0.00035, 0.00028], [0.00012, 0.00055], [-0.0006, -0.00045]];
const HURUF = "ABCD";

const AREA = [];
// Keterangan letak tiap area (A sampai D)
const KET = ["Depan pintu utama", "Samping gedung", "Belakang gedung", "Dekat pintu samping"];
const arah = o => Math.abs(o[0]) > Math.abs(o[1]) ? (o[0] > 0 ? "utara" : "selatan") : (o[1] > 0 ? "timur" : "barat");

GEDUNG.forEach(g => {
  const lots = [];
  for (let i = 0; i < g.n; i++) {
    const dosen = i >= g.n - (g.n === 4 ? 2 : 1); // area paling belakang khusus dosen (2 area bila gedung punya 4 area)
    const r = hash(g.id + i);
    lots.push({
      id: g.id + "-" + HURUF[i], gedung: g.id, nama: "Parkir " + HURUF[i], dosen,
      ket: KET[i] + " (sisi " + arah(OFFSET[i]) + ")",
      lat: g.lat + OFFSET[i][0], lng: g.lng + OFFSET[i][1],
      // dosen lebih sedikit populasinya, jadi petak area dosen lebih kecil
      kap: dosen ? { motor: 15 + Math.round(r * 25), mobil: 15 + Math.round(r * 25) }
                 : { motor: 70 + Math.round(r * 130), mobil: 20 + Math.round(r * 40) }
    });
  }
  if (g.id === "FT") { // fokus demo: 3 area mahasiswa (A, B, C) dan 1 area dosen (D) dengan koordinat sebenarnya
    const FT = [["Depan Gedung Utama", 5.567450785935153, 95.36793175624591, 120, 30], ["RBFT", 5.56721671589606, 95.37029872316546, 160, 40],
                ["Lapangan Upacara", 5.566340840084135, 95.36825038640815, 90, 55], ["Khusus dosen", 5.567364682841421, 95.36788660658063, 30, 25]];
    lots.forEach((l, i) => { l.dosen = i === 3; l.ket = FT[i][0]; l.lat = FT[i][1]; l.lng = FT[i][2]; l.kap = { motor: FT[i][3], mobil: FT[i][4] }; });
  }
  tentukanProfil(g, lots);
  if (g.id === "FT") { // kepadatan dibuat berbeda-beda: motor penuh di A, mobil penuh di B, sisanya padat atau lengang
    const P = [["penuh", "padat"], ["lengang", "penuh"], ["padat", "lengang"], ["lengang", "padat"]];
    lots.forEach((l, i) => l.profil = { motor: P[i][0], mobil: P[i][1] });
  }
  AREA.push(...lots);
});

// Menentukan kondisi tiap area untuk motor dan mobil: "penuh", "padat", atau "lengang".
// Aturan: satu area tidak pernah penuh untuk motor dan mobil sekaligus, dan tiap gedung punya area penuh
// supaya rekomendasi parkir bisa dipakai. Sisanya acak (padat atau lengang) dan berbeda di tiap area.
function tentukanProfil(g, lots) {
  const r = k => hash(g.id + k);
  const sisa = k => r(k) < 0.5 ? "padat" : "lengang";
  const bagi = (grup, kunci, wajib) => {
    const L = grup.length, ada = wajib || r(kunci) < 0.5, motor = r(kunci + "t") < 0.5;
    const adaM = wajib || r(kunci + "a") < 0.5, adaC = wajib || r(kunci + "b") < 0.5;
    let pm = -1, pc = -1;                                                           // area yang penuh untuk motor / mobil
    if (L > 1) {
      if (adaM) pm = Math.floor(r(kunci + "m") * L);
      if (adaC) pc = pm >= 0 ? (pm + 1) % L : Math.floor(r(kunci + "c") * L);       // area LAIN dari yang penuh untuk motor
    } else if (ada) { if (motor) pm = 0; else pc = 0; }
    grup.forEach((a, i) => { a.profil = { motor: i === pm ? "penuh" : sisa(a.id + "m"), mobil: i === pc ? "penuh" : sisa(a.id + "c") }; });
  };
  bagi(lots.filter(a => !a.dosen), "s", true);
  bagi(lots.filter(a => a.dosen), "d", false);
}
