// ============================================================
// js/halaman/halaman-login.js
// HALAMAN LOGIN
// Form masuk untuk mahasiswa dan dosen. NIM minimal 10 digit, password sama dengan NIM.
// ============================================================

function bootLogin() {
// Halaman login: mahasiswa dan dosen memakai ID minimal 10 digit (password sama dengan ID)
let peran = "mahasiswa";
const db = muat();
if (db.sesi && db.users[db.sesi]) { location.hash = "app"; return; }

const LABEL = { mahasiswa: "NIM", dosen: "NIP / ID Dosen" };
document.querySelectorAll("#peran button").forEach(b => b.onclick = () => {
  peran = b.dataset.p;
  document.querySelectorAll("#peran button").forEach(x => x.classList.toggle("on", x === b));
  $("lNim").textContent = LABEL[peran];
  $("pesan").hidden = true;
});
$("nim").oninput = e => e.target.value = e.target.value.replace(/\D/g, ""); // hanya angka

function masuk() {
  const p = $("pesan");
  p.hidden = false;
  const nim = $("nim").value, pw = $("pw").value;
  if (!/^\d{10,}$/.test(nim)) { p.textContent = "NIM / ID tidak valid."; return; }
  if (pw !== nim) { p.textContent = "Password salah."; return; }
  if (!db.users[nim]) db.users[nim] = buatUser(nim, peran);
  db.users[nim].peran = peran;
  db.sesi = nim;
  simpan(db);
  location.hash = "app";
}
$("masuk").onclick = masuk;
$("nim").onkeydown = $("pw").onkeydown = e => { if (e.key === "Enter") masuk(); };
}
