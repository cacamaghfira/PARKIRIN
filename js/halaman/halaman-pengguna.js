// ============================================================
// js/halaman/halaman-pengguna.js
// HALAMAN PENGGUNA SETELAH LOGIN
// Tiga tab: Parkir (pilih kendaraan, plat, gedung, area, lalu check-in/out),
// Riwayat dan Statistik, serta Pengaduan kendaraan.
// ============================================================

function bootDashboard() {
// Halaman pengguna: parkir bertahap, riwayat, dan pengaduan
const db = muat();
const U = db.users[db.sesi];
if (!U) { location.hash = "masuk"; return; }

const dosen = U.peran === "dosen";
const boleh = a => a.dosen === dosen;           // mahasiswa hanya area mahasiswa, dosen hanya area dosen
const ikon = j => j === "motor" ? "🏍️" : "🚗";

let tab = "parkir";
let W = { step: 1, jenis: null, plat: "", gedung: "FT", dariTersimpan: false }; // data langkah parkir
let C = { gedung: "FT", area: "", jenis: "motor", plat: "", perlu: "Kendaraan menghalangi jalan", catatan: "" };   // data form pengaduan
let S = { err: "", ok: "" };
const PERLU = ["Kendaraan menghalangi jalan", "Terjadi kecelakaan atau benturan", "Lampu atau alarm menyala", "Lainnya"];
const sisaCari = () => 5 - (U.cari || []).filter(t => Date.now() - t < 36e5).length; // batas 5 pencarian per jam
function gedungFavorit() { // gedung yang paling sering dikunjungi menurut riwayat
  const f = {}; U.riwayat.forEach(x => { const a = areaDari(x.area); if (a) f[a.gedung] = (f[a.gedung] || 0) + 1; });
  return Object.keys(f).sort((a, b) => f[b] - f[a])[0];
}

$("user").textContent = U.peran[0].toUpperCase() + U.peran.slice(1) + " · " + U.nim;
$("keluar").onclick = () => { db.sesi = null; simpan(db); location.hash = "masuk"; };

// ---------- TAB PARKIR ----------
function tabParkir() {
  if (U.aktif) return kartuAktif();
  const nama = ["Kendaraan", "Plat Nomor", "Gedung Tujuan", "Area Parkir"];
  const fav = gedungFavorit(), k0 = U.kendaraan[0];
  let h = "";
  if (W.step === 1 && fav && k0) h += `<div class="card"><div class="row"><div><b>⚡ Parkir cepat</b><br><small class="mut">${ikon(k0.jenis)} ${esc(k0.plat)} ke ${esc(gedungDari(fav).nama)} (gedung yang paling sering kamu datangi)</small></div><button class="btn g" data-a="cepat">Lihat Area</button></div></div>`;
  h += `<div class="card"><h2>Mulai Parkir</h2>`;
  if (S.ok) h += `<p class="okm">${esc(S.ok)}</p>`;
  if (!bukaSekarang()) h += `<div class="ban"><b>Area parkir sedang tutup.</b> Dibuka setiap hari pukul ${JAM_BUKA}.00 sampai ${JAM_TUTUP}.00 WIB.</div>`;
  h += `<div class="steps">${nama.map((n, i) => `<span class="${i + 1 === W.step ? "on" : i + 1 < W.step ? "done" : ""}">${i + 1}. ${n}</span>`).join("")}</div>`;
  h += [null, langkah1, langkah2, langkah3, langkah4][W.step]();
  if (S.err) h += `<p class="err">${esc(S.err)}</p>`;
  return h + "</div>";
}
function langkah1() {
  let h = "";
  if (U.kendaraan.length) {
    h += `<h3>Kendaraan tersimpan</h3><p class="sub">Pilih kendaraan yang kamu bawa hari ini.</p>` + U.kendaraan.map((k, i) =>
      `<div class="pick"><span>${ikon(k.jenis)} <b>${esc(k.plat)}</b> <span class="mut">· ${k.jenis}</span></span>
       <span><button class="btn sm" data-a="tersimpan" data-i="${i}">Pakai</button> <button class="btn o sm" data-a="ubah" data-i="${i}">Ubah</button> <button class="btn o sm" data-a="hapusK" data-i="${i}">Hapus</button></span></div>`).join("") +
      `<h3 style="margin-top:22px">Atau pakai kendaraan lain</h3>`;
  } else h += `<h3>Kendaraan apa yang kamu bawa?</h3>`;
  return h + `<div class="seg" style="margin-top:10px"><button data-a="jenis" data-j="motor">🏍️ Motor</button><button data-a="jenis" data-j="mobil">🚗 Mobil</button></div>`;
}
function langkah2() {
  return `<h3>${ikon(W.jenis)} Plat nomor ${W.jenis}</h3><label for="plat">Plat nomor</label>
    <input id="plat" class="plat" maxlength="12" placeholder="BL 1234 AB" value="${esc(W.plat)}">
    <small class="mut">Plat dipakai untuk mencatat parkirmu dan agar kamu dapat menerima pengaduan bila terjadi sesuatu pada kendaraanmu.</small>
    <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="simp" style="width:auto" checked> Simpan kendaraan ini untuk parkir berikutnya</label>
    <div class="row" style="margin-top:18px"><button class="btn o" data-a="kembali">Kembali</button><button class="btn" data-a="lanjut2">Lanjut</button></div>`;
}
function langkah3() {
  return `<h3>Mau ke gedung mana?</h3><label for="gd">Gedung tujuan</label>
    <select id="gd">${GEDUNG.map(g => `<option value="${g.id}" ${g.id === W.gedung ? "selected" : ""}>${esc(g.nama)}</option>`).join("")}</select>
    <div class="row" style="margin-top:18px"><button class="btn o" data-a="kembali">Kembali</button><button class="btn" data-a="lanjut3">Lihat Area Parkir</button></div>`;
}
function langkah4() {
  const g = gedungDari(W.gedung), buka = bukaSekarang();
  const daftar = AREA.filter(a => a.gedung === g.id).sort((a, b) => jarak(g, a) - jarak(g, b));
  let terbaik = daftar.find(a => boleh(a) && terisi(a, W.jenis) < a.kap[W.jenis]), luar = false;
  if (!terbaik) { // semua area di gedung ini penuh: cari area terdekat dari gedung lain
    terbaik = AREA.filter(a => boleh(a) && terisi(a, W.jenis) < a.kap[W.jenis]).sort((a, c) => jarak(g, a) - jarak(g, c))[0];
    luar = !!terbaik;
  }
  // rekomendasi: area terdekat yang masih punya petak kosong
  const rec = terbaik ? `<div class="ban" style="background:#e6f5ec;border-color:#a9d9bd"><b>★ Rekomendasi: ${terbaik.nama}${luar ? " - " + esc(gedungDari(terbaik.gedung).nama) : ""}</b> · ${terbaik.ket}<br>±${Math.round(jarak(g, terbaik))} m dari gedung · sisa ${terbaik.kap[W.jenis] - terisi(terbaik, W.jenis)} petak
      ${luar ? "<br><small>Semua area di gedung ini penuh, ini area terdekat yang masih tersedia.</small>" : terbaik !== daftar.find(boleh) ? "<br><small>Area yang lebih dekat sudah penuh.</small>" : ""}<br><button class="btn sm" style="margin-top:8px" data-a="checkin" data-id="${terbaik.id}" ${buka ? "" : "disabled"}>Parkir di sini</button> <a class="btn o sm" style="margin-top:8px" target="_blank" rel="noopener" href="${rute(terbaik)}">Rute di Google Maps</a></div>`
    : `<div class="ban"><b>Semua area ${U.peran} di gedung ini penuh.</b> Coba gedung tujuan lain yang berdekatan.</div>`;
  return `<h3>Area parkir di ${esc(g.nama)}</h3><p class="sub">${ikon(W.jenis)} ${esc(W.plat)}. Diurutkan dari yang terdekat.</p>${rec}` + daftar.map(a => {
    const isi = terisi(a, W.jenis), kap = a.kap[W.jenis], s = status(isi, kap), kunci = !boleh(a);
    return `<div class="pick ${kunci ? "lock" : ""}"><div><b>${a.nama}</b> <span class="tag ${a.dosen ? "warn" : "ok"}">${a.dosen ? "Khusus Dosen" : "Mahasiswa"}</span>
      ${a === terbaik ? `<span class="tag ok">★ Terdekat tersedia</span>` : ""}<br><small class="mut">${a.ket}<br>±${Math.round(jarak(g, a))} m dari gedung · sisa ${kap - isi} dari ${kap} petak</small></div>
      <div>${kunci ? `<small class="bad">Bukan untuk ${U.peran}</small>` : `<span class="tag ${s.c}">${s.t}</span> <button class="btn sm" data-a="checkin" data-id="${a.id}" ${isi >= kap || !buka ? "disabled" : ""}>Pilih</button>`}</div></div>`;
  }).join("") + `<button class="btn o" style="margin-top:16px" data-a="kembali">Kembali</button>`;
}
const hms = ms => { const s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, "0")).join(":"); };
function kartuAktif() {
  const a = areaDari(U.aktif.area);
  return `<div class="card"><div class="row"><h2>Parkir Aktif</h2><span class="tag ok">Sedang parkir</span></div>
    <p class="mut">${esc(namaArea(a))}<br>${a.ket}</p>
    <div class="row"><span>${ikon(U.aktif.jenis)} <b>${esc(U.aktif.plat)}</b></span><span class="mut">Mulai ${new Date(U.aktif.mulai).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span></div>
    <div class="big" id="tmr">${hms(Date.now() - U.aktif.mulai)}</div>
    <p class="mut" style="font-size:.85rem">Bila lupa check-out, sistem otomatis check-out pukul ${JAM_TUTUP}.00 saat area tutup.</p>
    <a class="btn o full" style="margin-bottom:10px" target="_blank" rel="noopener" href="${lokasi(a)}">Lihat lokasi parkir di Google Maps</a>
    <button class="btn full" data-a="checkout">Check-out</button></div>`;
}

// ---------- TAB RIWAYAT ----------
function tabRiwayat() {
  const R = U.riwayat, n = R.length, perHari = [0, 0, 0, 0, 0, 0, 0];
  const fa = {}; R.forEach(x => { fa[x.area] = (fa[x.area] || 0) + 1; perHari[new Date(x.t).getDay()]++; });
  const fav = Object.keys(fa).sort((a, b) => fa[b] - fa[a])[0], af = fav && areaDari(fav);
  const mx = Math.max(...perHari, 1), urut = [1, 2, 3, 4, 5, 6, 0];
  return `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">
    <div class="card stat"><b>${n}</b><span class="mut">Total parkir</span></div>
    <div class="card stat"><b>${n ? durasi(R.reduce((s, x) => s + x.dur, 0) / n) : "-"}</b><span class="mut">Rata-rata durasi</span></div>
    <div class="card stat"><b>${af ? af.nama.replace("Parkir ", "") + " · " + af.gedung : "-"}</b><span class="mut">Area favorit</span></div>
    <div class="card stat"><b>${n ? HARI[perHari.indexOf(Math.max(...perHari))] : "-"}</b><span class="mut">Hari tersering</span></div></div>
    <div class="card" style="margin-top:14px"><h3>Frekuensi parkir per hari</h3>
      <div class="bars">${urut.map(d => `<div class="${perHari[d] === mx ? "nw" : ""}" style="height:${Math.max(3, perHari[d] / mx * 100)}%" title="${HARI[d]}: ${perHari[d]}x"></div>`).join("")}</div>
      <div class="lb">${urut.map(d => `<span>${HARI[d].slice(0, 3)}</span>`).join("")}</div></div>
    <div class="card"><div class="row"><h3>Riwayat terbaru</h3>${n ? (S.konfirm ? '<span>Yakin hapus semua? <button class="btn sm" data-a="hapusSemua">Ya, hapus</button> <button class="btn o sm" data-a="batal">Batal</button></span>' : '<button class="btn o sm" data-a="tanyaSemua">Hapus semua</button>') : ""}</div>${S.ok ? `<p class="okm">${esc(S.ok)}</p>` : ""}${n ? "" : '<p class="mut">Belum ada riwayat parkir.</p>'}${R.slice(0, 10).map((x, i) => `<div class="pick"><div><b>${esc(namaArea(areaDari(x.area)))}</b><br>
      <small class="mut">${new Date(x.t).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}, ${new Date(x.t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small></div>
      <div style="text-align:right">${ikon(x.jenis)} ${esc(x.plat)}<br><small class="mut">${durasi(x.dur)}${x.otomatis ? " · otomatis" : ""}</small><br><button class="btn o sm" style="margin-top:6px" data-a="hapusR" data-i="${i}">Hapus</button></div></div>`).join("")}</div>`;
}

// ---------- TAB PENGADUAN ----------
const platSaya = () => U.kendaraan.map(k => k.plat).concat(U.aktif ? [U.aktif.plat] : []);
const aduanMasuk = () => (db.pengaduan || []).filter(p => platSaya().includes(p.plat)).sort((a, b) => b.t - a.t);
const jumlahBaru = () => aduanMasuk().filter(p => p.status === "baru").length;
const tgl = t => new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) + ", " + new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
function kartuAduan(p, aksi) {
  const a = areaDari(p.area), baru = p.status === "baru";
  return `<div class="pick"><div><b>${esc(p.perlu)}</b> <span class="tag ${baru ? "bad" : "ok"}">${baru ? "Baru" : "Ditangani"}</span><br><small class="mut">${ikon(p.jenis)} ${esc(p.plat)} · ${esc(namaArea(a))}<br>${tgl(p.t)}${p.catatan ? "<br>“" + esc(p.catatan) + "”" : ""}</small></div>${aksi && baru ? `<button class="btn sm" data-a="selesai" data-id="${p.id}">Sudah ditangani</button>` : ""}</div>`;
}
function kotakAduan() { // tampil di beranda pengguna (tab Parkir) bila ada pengaduan baru
  const b = aduanMasuk().filter(p => p.status === "baru");
  if (!b.length) return "";
  return `<div class="card" style="border-color:#e3a8a1;background:#fff4f2"><div class="row"><h3>⚠ Pengaduan untuk kendaraanmu</h3><span class="tag bad">${b.length} baru</span></div>
    <p class="sub">Pengguna lain melaporkan kendaraanmu. Identitas pelapor tidak dibagikan.</p>${b.slice(0, 3).map(p => kartuAduan(p, true)).join("")}
    <button class="btn o sm" style="margin-top:10px" data-a="keAduan">Lihat semua pengaduan</button></div>`;
}
function tabAduan() {
  const masuk = aduanMasuk(), kirim = (db.pengaduan || []).filter(p => p.dari === U.nim).sort((a, b) => b.t - a.t).slice(0, 5);
  const terkirim = `<div class="card"><h3>Pengaduan yang kamu kirim</h3>${kirim.length ? kirim.map(p => `<div class="pick"><div><b>${esc(p.perlu)}</b><br><small class="mut">${ikon(p.jenis)} ${esc(p.plat)} · ${esc(namaArea(areaDari(p.area)))}<br>${tgl(p.t)}</small></div><span class="tag ${p.status === "baru" ? "warn" : "ok"}">${p.status === "baru" ? "Terkirim" : "Ditangani"}</span></div>`).join("") : '<p class="mut">Belum ada pengaduan yang kamu kirim.</p>'}</div>`;
  const diterima = `<div class="card"><h2>Pengaduan untuk Kendaraanmu</h2><p class="sub">Laporan dari pengguna lain tentang kendaraanmu. Identitas pelapor tidak ditampilkan.</p>${masuk.length ? masuk.map(p => kartuAduan(p, true)).join("") : '<p class="mut">Belum ada pengaduan untuk kendaraanmu.</p>'}</div>`;
  if (!U.aktif) return diterima + `<div class="card"><h2>Buat Pengaduan</h2><div class="ban"><b>Fitur ini untuk pengguna yang sedang parkir di kampus.</b> Check-in dulu supaya pengaduan hanya dibuat oleh orang yang benar-benar berada di area parkir.</div><button class="btn" data-a="keParkir">Mulai Parkir</button></div>` + terkirim;
  const areas = AREA.filter(a => a.gedung === C.gedung);
  if (!areas.some(a => a.id === C.area)) C.area = areas[0].id;
  return diterima + `<div class="card"><h2>Buat Pengaduan</h2><p class="sub">Kendaraan menghalangi jalan atau terjadi sesuatu? Pilih lokasi parkirnya dan masukkan plat nomor. Pengaduan diteruskan ke beranda pemilik kendaraan.</p>
    <div class="g2"><div><label for="cg">Gedung</label><select id="cg">${GEDUNG.map(g => `<option value="${g.id}" ${g.id === C.gedung ? "selected" : ""}>${esc(g.nama)}</option>`).join("")}</select>
      <label for="ca">Area parkir</label><select id="ca">${areas.map(x => `<option value="${x.id}" ${x.id === C.area ? "selected" : ""}>${x.nama} - ${esc(x.ket)}</option>`).join("")}</select>
      <label for="cj">Jenis kendaraan</label><select id="cj"><option value="motor" ${C.jenis === "motor" ? "selected" : ""}>🏍️ Motor</option><option value="mobil" ${C.jenis === "mobil" ? "selected" : ""}>🚗 Mobil</option></select></div>
    <div><label for="cp">Plat nomor kendaraan</label><input id="cp" class="plat" maxlength="12" placeholder="BL 1234 AB" value="${esc(C.plat)}">
      <label for="ck">Keperluan</label><select id="ck">${PERLU.map(x => `<option ${x === C.perlu ? "selected" : ""}>${x}</option>`).join("")}</select>
      <label for="cn">Catatan (opsional)</label><input id="cn" maxlength="120" placeholder="Contoh: parkir di depan pintu keluar" value="${esc(C.catatan)}">
      <button class="btn full" style="margin-top:14px" data-a="kirim" ${sisaCari() > 0 ? "" : "disabled"}>Kirim Pengaduan</button>
      <small class="mut">Identitasmu tidak terlihat oleh pemilik. Sisa pengaduan jam ini: ${Math.max(0, sisaCari())} dari 5.</small>${S.err ? `<p class="err">${esc(S.err)}</p>` : ""}${S.ok ? `<p class="okm">${esc(S.ok)}</p>` : ""}</div></div></div>` + terkirim;
}

// ---------- AKSI ----------
const AK = {
  jenis(d) { W.jenis = d.j; W.plat = ""; W.dariTersimpan = false; W.step = 2; },
  tersimpan(d) { const k = U.kendaraan[+d.i]; W.jenis = k.jenis; W.plat = k.plat; W.dariTersimpan = true; W.step = 3; },
  ubah(d) { const k = U.kendaraan[+d.i]; W.jenis = k.jenis; W.plat = k.plat; W.dariTersimpan = false; W.step = 2; },
  hapusK(d) { U.kendaraan.splice(+d.i, 1); simpan(db); },
  kembali() { W.step = (W.step === 3 && W.dariTersimpan) ? 1 : W.step - 1; },
  lanjut2() {
    W.plat = $("plat").value;   // supaya isian tidak hilang bila ada error
    const p = normalPlat(W.plat);
    if (!p) { S.err = "Format plat tidak valid. Contoh: BL 1234 AB"; return; }
    W.plat = p;
    const ada = U.kendaraan.find(k => k.plat === p);
    if (ada) ada.jenis = W.jenis;
    else if ($("simp").checked) U.kendaraan.push({ jenis: W.jenis, plat: p });
    simpan(db); W.step = 3;
  },
  lanjut3() { W.gedung = $("gd").value; W.step = 4; },
  checkin(d) {
    const a = areaDari(d.id);
    if (!bukaSekarang()) { S.err = "Area parkir sedang tutup."; return; }
    if (!boleh(a)) { S.err = "Area ini bukan untuk " + U.peran + "."; return; }
    if (terisi(a, W.jenis) >= a.kap[W.jenis]) { S.err = a.nama + " sudah penuh. Pilih area lain."; return; }
    U.aktif = { area: a.id, jenis: W.jenis, plat: W.plat, mulai: Date.now() };
    simpan(db);
    W = { step: 1, jenis: null, plat: "", gedung: W.gedung, dariTersimpan: false };
  },
  checkout() {
    const a = U.aktif, dur = Date.now() - a.mulai;
    U.riwayat.unshift({ t: a.mulai, area: a.area, jenis: a.jenis, plat: a.plat, dur });
    U.aktif = null; simpan(db);
    S.ok = "Check-out berhasil. Durasi parkir " + durasi(dur) + ".";
  },
  hapusR(d) { U.riwayat.splice(+d.i, 1); simpan(db); S.ok = "Riwayat dihapus."; },
  tanyaSemua() { S.konfirm = true; },
  batal() { },
  hapusSemua() { U.riwayat = []; simpan(db); S.ok = "Semua riwayat dihapus."; },
  cepat() { const k = U.kendaraan[0]; W.jenis = k.jenis; W.plat = k.plat; W.gedung = gedungFavorit(); W.dariTersimpan = true; W.step = 4; },
  keParkir() { tab = "parkir"; },
  keAduan() { tab = "aduan"; },
  kirim() { // pengaduan disimpan lalu muncul di beranda pemilik kendaraan yang platnya sama
    C.plat = $("cp").value; C.catatan = $("cn").value.trim();
    const p = normalPlat(C.plat);
    if (!p) { S.err = "Format plat tidak valid. Contoh: BL 1234 AB"; return; }
    if (platSaya().includes(p)) { S.err = "Itu plat kendaraanmu sendiri."; return; }
    if (sisaCari() <= 0) { S.err = "Batas 5 pengaduan per jam sudah tercapai. Coba lagi nanti."; return; }
    U.cari = (U.cari || []).filter(t => Date.now() - t < 36e5); U.cari.push(Date.now());
    (db.pengaduan = db.pengaduan || []).unshift({ id: "p" + Date.now() + Math.floor(Math.random() * 1000), t: Date.now(), plat: p, area: C.area, jenis: C.jenis, perlu: C.perlu, catatan: C.catatan.slice(0, 120), dari: U.nim, status: "baru" });
    simpan(db);
    S.ok = "Pengaduan terkirim. Jika kendaraan itu terdaftar di PARKIRIN, pemiliknya akan melihatnya di berandanya.";
    C.plat = ""; C.catatan = "";
  },
  selesai(d) {
    const p = (db.pengaduan || []).find(x => x.id === d.id);
    if (p) { p.status = "ditangani"; p.tTangani = Date.now(); simpan(db); S.ok = "Pengaduan ditandai sudah ditangani."; }
  }
};

function render() {
  const nb = jumlahBaru(), TABS = [["parkir", "Parkir"], ["riwayat", "Riwayat dan Statistik"], ["aduan", "Pengaduan" + (nb ? " (" + nb + ")" : "")]];
  $("tabs").innerHTML = TABS.map(t => `<button data-tab="${t[0]}" class="${t[0] === tab ? "on" : ""}">${t[1]}</button>`).join("");
  $("isi").innerHTML = { parkir: () => kotakAduan() + tabParkir(), riwayat: tabRiwayat, aduan: tabAduan }[tab]();
}
$("tabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; S = { err: "", ok: "" }; render(); } };
$("isi").onclick = e => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  S.err = ""; S.ok = ""; S.tab = ""; S.konfirm = false;
  AK[b.dataset.a](b.dataset);
  render();
};
$("isi").oninput = e => { if (e.target.id === "plat" || e.target.id === "cp") e.target.value = e.target.value.toUpperCase(); }; // plat selalu huruf kapital
$("isi").onchange = e => {
  const kunci = { cg: "gedung", ca: "area", cj: "jenis", ck: "perlu" }[e.target.id];
  if (kunci) { C[kunci] = e.target.value; C.plat = $("cp").value; C.catatan = $("cn").value; S = { err: "", ok: "" }; render(); }
};

// ---------- PEMERIKSAAN BERKALA: check-out otomatis ----------
function cekOtomatis() {
  if (!U.aktif) return;
  const tutup = new Date(U.aktif.mulai); tutup.setHours(JAM_TUTUP, 0, 0, 0);
  if (Date.now() < tutup.getTime()) return;
  const a = U.aktif;
  U.riwayat.unshift({ t: a.mulai, area: a.area, jenis: a.jenis, plat: a.plat, dur: Math.max(60000, tutup - a.mulai), otomatis: true });
  U.aktif = null; simpan(db);
  S.ok = "Parkirmu di-check-out otomatis pukul " + JAM_TUTUP + ".00 karena area parkir tutup.";
  if (tab === "parkir") render();
}
const periksa = () => { cekOtomatis(); };

cekOtomatis();
render();
clearInterval(window.__chk);
window.__chk = setInterval(periksa, 10000);
clearInterval(window.__tmr);
window.__tmr = setInterval(() => { const t = $("tmr"); if (t && U.aktif) t.textContent = hms(Date.now() - U.aktif.mulai); }, 1000);

}
