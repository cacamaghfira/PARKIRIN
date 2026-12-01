# PARKIRIN - Sistem Informasi Parkir Kampus USK

Jalankan: buka folder ini di VS Code, klik kanan `index.html`, pilih **Open with Live Server**.

## Struktur
```
index.html                  kerangka halaman (beranda, login, halaman pengguna)
assets/css/style.css        semua tampilan (warna, tata letak, tombol, kartu)
js/
  alat-bantu/               fungsi kecil pendukung
    pintasan-dom.js           singkatan $("id") untuk mengambil elemen HTML
    fungsi-bantu.js           jarak, format durasi, rapikan plat, pengaman teks
    link-google-maps.js       membuat link Google Maps dari koordinat
  data/                     data mentah, tanpa logika
    daftar-gedung.js          semua gedung USK dan jumlah area parkirnya
    jadwal-kuliah-dan-jam-buka.js   jumlah kelas per hari/jam dan jam buka parkir
  logika/                   aturan dan perhitungan aplikasi
    area-parkir.js            membuat area parkir (A, B, C, D) beserta koordinat dan kondisi
    kepadatan-parkir.js       menghitung petak terisi dan status Penuh/Padat/Lengang
    penyimpanan-data.js       localStorage dan akun demo beserta riwayatnya
  halaman/                  kode untuk tiap layar
    halaman-beranda.js        kondisi parkir dan jam sibuk (sebelum login)
    halaman-login.js          form login
    halaman-pengguna.js       tab Parkir, Riwayat dan Statistik, Pengaduan
  pengatur-halaman.js       pindah layar berdasarkan #beranda / #masuk / #app
```
Urutan `<script>` di `index.html` penting: alat bantu, data, logika, halaman, lalu pengatur halaman.

## Mau ubah apa, buka file mana
- Koordinat, nama, kapasitas, kepadatan area FT: `js/logika/area-parkir.js`
- Riwayat demo (hari, durasi, area): `js/logika/penyimpanan-data.js`
- Aturan login: `js/halaman/halaman-login.js`
- Daftar gedung: `js/data/daftar-gedung.js`
- Warna dan tampilan: `assets/css/style.css`
