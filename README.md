# PARKIRIN: Sistem Informasi Parkir Kampus USK

Aplikasi web untuk melihat kondisi parkir kampus Universitas Syiah Kuala, memilih area parkir terdekat, mencatat riwayat parkir, dan membuat pengaduan kendaraan. Versi ini berfokus pada **parkiran Fakultas Teknik**.

> **Catatan:** ini prototipe demo. Kepadatan parkir dihitung dari rumus (jadwal kuliah dan jam), bukan dari sensor atau data sungguhan. Data pengguna hanya tersimpan di browser masing-masing.

## Fitur

- Kondisi parkir per gedung (Penuh, Padat, Lengang) untuk motor dan mobil
- Analisis jam sibuk dan rekomendasi area parkir terdekat
- Login mahasiswa dan dosen (NIM atau ID minimal 10 digit)
- Check-in dan check-out parkir
- Riwayat dan statistik parkir
- Pengaduan kendaraan tanpa membagikan data pribadi

## Teknologi

HTML, CSS, dan JavaScript biasa. Tidak ada framework, library, atau server. Data disimpan di `localStorage` browser.

## Cara menjalankan

1. Buka folder ini di VS Code.
2. Klik kanan `index.html`, lalu pilih **Open with Live Server**.

Jika sebelumnya pernah membuka versi lama di browser yang sama, hapus data situs (localStorage) atau pakai akun baru agar data demo terbaru terbentuk.

## Area parkir Fakultas Teknik

| Area | Lokasi | Untuk | Koordinat |
|---|---|---|---|
| A | Depan Gedung Utama | Mahasiswa | 5.567450785935153, 95.36793175624591 |
| B | RBFT | Mahasiswa | 5.56721671589606, 95.37029872316546 |
| C | Lapangan Upacara | Mahasiswa | 5.566340840084135, 95.36825038640815 |
| D | Khusus dosen | Dosen | 5.567364682841421, 95.36788660658063 |

## Struktur folder

```
parkirin/
├── index.html                 Kerangka halaman (beranda, login, halaman pengguna)
├── README.md                  Panduan ini
├── assets/
│   └── css/
│       └── style.css          Seluruh tampilan (warna, tata letak, tombol, kartu)
└── js/
    ├── alat-bantu/            Fungsi kecil pendukung
    │   ├── pintasan-dom.js        Singkatan $("id") untuk mengambil elemen HTML
    │   ├── fungsi-bantu.js        Jarak, format durasi, rapikan plat, pengaman teks
    │   └── link-google-maps.js    Membuat link Google Maps dari koordinat
    ├── data/                  Data mentah, tanpa logika
    │   ├── daftar-gedung.js           Semua gedung USK dan jumlah area parkirnya
    │   └── jadwal-kuliah-dan-jam-buka.js   Jumlah kelas per hari dan jam, jam buka parkir
    ├── logika/                Aturan dan perhitungan aplikasi
    │   ├── area-parkir.js         Membuat area parkir beserta koordinat dan kondisi
    │   ├── kepadatan-parkir.js    Menghitung petak terisi dan status Penuh, Padat, Lengang
    │   └── penyimpanan-data.js    localStorage dan akun demo beserta riwayatnya
    ├── halaman/               Kode untuk tiap layar
    │   ├── halaman-beranda.js     Kondisi parkir dan jam sibuk (sebelum login)
    │   ├── halaman-login.js       Form login
    │   └── halaman-pengguna.js    Tab Parkir, Riwayat dan Statistik, Pengaduan
    └── pengatur-halaman.js    Pindah layar berdasarkan #beranda, #masuk, #app
```

## Alur kerja kode

```
data  →  logika  →  halaman  →  pengatur halaman
```

Urutan tag `<script>` di `index.html` mengikuti alur ini dan **tidak boleh diubah**, karena file yang di bawah memakai fungsi dari file di atasnya.

## Mau ubah apa, buka file mana

| Yang ingin diubah | File |
|---|---|
| Koordinat, nama, kapasitas, kepadatan area FT | `js/logika/area-parkir.js` |
| Riwayat demo (hari, durasi, area) | `js/logika/penyimpanan-data.js` |
| Aturan login | `js/halaman/halaman-login.js` |
| Daftar gedung | `js/data/daftar-gedung.js` |
| Warna dan tampilan | `assets/css/style.css` |

## Pengembangan selanjutnya

Agar kepadatan benar-benar real time, perlu sumber data nyata (check-in/out, QR, atau sensor), database bersama (misalnya Firebase atau Supabase), login sungguhan, dan hosting.
