// ============================================================
// js/alat-bantu/pintasan-dom.js
// PINTASAN DOM
// Membuat fungsi $("id") sebagai singkatan dari document.getElementById("id").
// Dipakai di hampir semua file untuk mengambil elemen HTML.
// ============================================================

const $ = id => document.getElementById(id);
