// =====================================================
// DATA: tempat menyimpan dan mengambil data (Simpan Data)
// Semua data (jumlah kendaraan tiap zona, pengguna yang login, parkir aktif)
// disimpan di browser lewat localStorage, jadi tidak butuh server maupun internet.
// =====================================================
import { ZONA_AWAL } from "./logika.js";

const salin = (x) => JSON.parse(JSON.stringify(x));

export async function buatPenyimpanan() {
  // Nama penyimpanan ikut berubah jika ZONA_AWAL diubah, sehingga data lama di browser
  // otomatis tidak dipakai lagi (tanpa perlu menghapus manual).
  const tanda = JSON.stringify(ZONA_AWAL).split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const KZ = "parkirin_zona_" + tanda;
  const KU = "parkirin_user";
  const KA = "parkirin_aktif_";
  const baca = (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  };
  const tulis = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
  const pendengar = new Set();
  const zonas = () => baca(KZ, null) || salin(ZONA_AWAL);
  const kabari = () => pendengar.forEach((f) => f(zonas()));
  const ubahJumlah = (zonaId, jenis, delta) => {
    const z = zonas();
    const t = z.find((x) => x.id === zonaId);
    t.isi[jenis] = Math.max(0, Math.min(t.kap[jenis], t.isi[jenis] + delta));
    tulis(KZ, z);
    kabari();
  };

  return {
    async masuk(npm) {
      const u = { id: npm, npm };
      tulis(KU, u);
      return u;
    },
    async keluar() {
      localStorage.removeItem(KU);
    },
    async userSaatIni() {
      const u = baca(KU, null);
      return u ? { id: u.id, npm: u.id } : null;
    },
    async ambilAktif(uid) {
      return baca(KA + uid, null);
    },
    langgananZona(cb) {
      pendengar.add(cb);
      cb(zonas());
      return () => pendengar.delete(cb);
    },
    async checkIn(uid, zonaId, jenis) {
      if (baca(KA + uid, null)) throw new Error("Anda sudah check-in. Check-out dulu.");
      const z = zonas().find((x) => x.id === zonaId);
      if (z.isi[jenis] >= z.kap[jenis]) throw new Error("Zona ini penuh. Pilih zona lain.");
      ubahJumlah(zonaId, jenis, +1);
      tulis(KA + uid, { zona: zonaId, jenis, mulai: Date.now() });
    },
    async checkOut(uid) {
      const a = baca(KA + uid, null);
      if (!a) throw new Error("Anda belum check-in.");
      ubahJumlah(a.zona, a.jenis, -1);
      localStorage.removeItem(KA + uid);
      return { zona: a.zona, jenis: a.jenis, durasi: Date.now() - a.mulai };
    },
  };
}
