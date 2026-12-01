// ============================================================
// js/pengatur-halaman.js
// PENGATUR PERPINDAHAN HALAMAN
// Membaca alamat setelah # (#beranda, #masuk, #app) lalu menampilkan halaman yang sesuai.
// ============================================================

function route() {
  const h = location.hash.slice(1), v = (h === "masuk" || h === "app") ? h : "beranda";
  ["beranda", "masuk", "app"].forEach(x => $("v-" + x).hidden = x !== v);
  if (v === "masuk") bootLogin();
  else if (v === "app") bootDashboard();
  else if (h && $(h)) $(h).scrollIntoView({ behavior: "smooth" });
  else window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
