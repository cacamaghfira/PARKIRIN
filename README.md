# PARKIRIN

Aplikasi web informasi parkir kampus. Alurnya mengikuti flowchart:
Login NPM → Validasi → Pilih zona dan kendaraan → Check-in → Perbarui jumlah → Hitung indeks → Status → Check-out → Simpan → Selesai.

## Cara menjalankan

1. Ekstrak zip ke `C:\Proyek\parkirin`, lalu buka folder itu di VS Code (**File → Open Folder**).
2. Pasang ekstensi **Live Server**.
3. Klik kanan `index.html` → **Open with Live Server**.
4. Login: isi **NPM** (hanya angka, minimal 15 digit) dan **Password yang sama dengan NPM**.

Jangan buka `index.html` dengan klik ganda. Aplikasi memakai ES module, yang hanya jalan lewat alamat `http://` (Live Server atau GitHub Pages).

Tes logika: buka `tes.html` lewat Live Server. Harus tertulis **18 dari 18 tes lulus**.

## Peta kode

| File | Peran |
|---|---|
| `index.html` | Kerangka halaman |
| `css/style.css` | Warna, tata letak, responsif HP |
| `js/logika.js` | Rumus indeks, status, rekomendasi zona terdekat, validasi login |
| `js/data.js` | Menyimpan dan mengambil data di browser (localStorage) |
| `js/app.js` | Membaca input, mengganti layar, memanggil logika dan data |
| `js/tes.js`, `tes.html` | Pengujian logika |
| `manifest.json`, `icon.svg` | Nama dan ikon aplikasi |

Aturan emas: `logika.js` tidak boleh menyentuh HTML, sehingga bisa dites sendiri.

## Mempublikasikan lewat GitHub Pages

1. Unggah **isi** folder `parkirin` ke repo GitHub (Add file → Upload files → Commit changes).
2. Repo → **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
3. Tunggu 1 sampai 3 menit. Link: `https://username.github.io/nama-repo/`.

## Batasan

- Data tersimpan di browser masing-masing, jadi perubahan belum terlihat oleh pengguna lain.
- Kapasitas, jumlah terisi, dan jarak antar zona masih data contoh (`ZONA_AWAL` dan `JARAK` di `js/logika.js`).
- Password sama dengan NPM hanya cocok untuk prototipe dan belum terhubung ke akun kampus.
- Pengguna yang lupa check-out membuat angka zona lebih tinggi dari kenyataan.

## Bagian yang bisa diubah

- Batas status: `BATAS_LENGANG` di `js/logika.js` (Penuh = 100%).
- Data zona dan jarak: `ZONA_AWAL` dan `JARAK` di `js/logika.js`. Setelah diubah, data lama di browser otomatis diabaikan.
- Warna: variabel di bagian atas `css/style.css`.
