// ============================================================
// js/data/daftar-gedung.js
// DAFTAR GEDUNG KAMPUS
// Data mentah semua gedung USK: kode, nama, lintang, bujur, dan jumlah area parkir.
// Gedung Fakultas Teknik (FT) punya 4 area parkir: A, B, C untuk mahasiswa dan D untuk dosen.
// ============================================================

// ---------- DATA GEDUNG (koordinat WGS 84, format: kode|nama|lintang|bujur|jumlah area parkir) ----------
const GEDUNG_RAW = `KPA|Kantor Pusat Administrasi (Rektorat)|5.57075|95.36988|3
AAC|Gedung AAC Prof. Dr. Dayan Dawood|5.57091|95.36855|4
FEB|Fakultas Ekonomi dan Bisnis|5.57120|95.37120|4
FKH|Fakultas Kedokteran Hewan|5.56650|95.37180|4
FH|Fakultas Hukum|5.56980|95.36650|4
FT|Fakultas Teknik|5.56782|95.36863|4
FP|Fakultas Pertanian|5.56820|95.37150|4
FKIP|Fakultas Keguruan dan Ilmu Pendidikan|5.56870|95.37080|4
FK|Fakultas Kedokteran|5.56427|95.37005|4
FMIPA|Fakultas Matematika dan Ilmu Pengetahuan Alam|5.56810|95.36720|4
FISIP|Fakultas Ilmu Sosial dan Ilmu Politik|5.56640|95.36990|4
FKP|Fakultas Kelautan dan Perikanan|5.56880|95.36950|3
FKEP|Fakultas Keperawatan|5.56530|95.37060|3
FKG|Fakultas Kedokteran Gigi|5.56480|95.36920|3
PASCA|Sekolah Pascasarjana|5.57450|95.36860|3
ULT|Unit Layanan Terpadu (ULT)|5.57030|95.36960|2
KUI|Kantor Urusan Internasional (KUI)|5.57050|95.36920|2
BPB|Badan Pengembangan Bisnis (BPB)|5.57110|95.36890|2
IKA|Gedung Ikatan Alumni (IKA USK)|5.56720|95.37160|2
RKU1|Gedung RKU 1|5.56940|95.37020|2
RKU2|Gedung RKU 2|5.56950|95.36937|2
RKU3|Gedung RKU 3|5.56890|95.36840|2
PERPUS|UPT Perpustakaan dan E-Learning|5.57010|95.36790|3
ICT|ICT Center (UPT TIK)|5.56970|95.36750|2
BAHASA|UPT Bahasa|5.56950|95.36810|2
TDMRC|UPT Mitigasi Bencana (TDMRC)|5.56580|95.36740|2
GELANGGANG|Gelanggang Mahasiswa|5.57160|95.36780|3
RSP|Rumah Sakit Pendidikan (RSP) USK|5.56320|95.37140|4
RSHP|Rumah Sakit Hewan Pendidikan (RSHP)|5.57750|95.36330|3
KLINIK|Klinik Pratama USK|5.56400|95.37090|2
PRESS|Gedung USK Press|5.57040|95.36880|2
ASRAMA|Kompleks Asrama Mahasiswa|5.56600|95.37450|4
MASJID|Masjid Jamik Darussalam|5.57240|95.36970|3`;

const GEDUNG = GEDUNG_RAW.split("\n").map(l => {
  const [id, nama, lat, lng, n] = l.split("|");
  return { id, nama, lat: +lat, lng: +lng, n: +n };
});
