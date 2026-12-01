// ============================================================
// js/alat-bantu/link-google-maps.js
// LINK GOOGLE MAPS
// Membuat tautan Google Maps dari koordinat area parkir:
// rute() untuk petunjuk arah, lokasi() untuk melihat titik di peta.
// ============================================================

// ---------- LINK GOOGLE MAPS ----------
const rute = a => "https://www.google.com/maps/dir/?api=1&destination=" + a.lat + "," + a.lng;     // petunjuk arah
const lokasi = a => "https://www.google.com/maps/search/?api=1&query=" + a.lat + "," + a.lng;      // lihat titik lokasi
