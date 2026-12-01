// ============================================================
// js/halaman/halaman-beranda.js
// HALAMAN BERANDA (SEBELUM LOGIN)
// Menampilkan kondisi parkir per gedung, grafik jam sibuk, dan tabel kepadatan.
// ============================================================

(function(){
// Halaman beranda: kondisi parkir langsung dan analisis jam sibuk
let gedungPilih = "FT";
$("gedung").innerHTML = GEDUNG.map(g => `<option value="${g.id}">${esc(g.nama)}</option>`).join("");
$("gedung").value = gedungPilih;
$("gedung").onchange = e => { gedungPilih = e.target.value; render(); };

function baris(nama, isi, kap, buka) {
  const s = buka ? status(isi, kap) : { t: "Tutup", c: "bad" }, p = Math.round(isi / kap * 100);
  return `<div class="vr ${s.c}"><div class="row"><b style="color:var(--ink)">${nama}</b><span class="tag">${s.t}</span></div>
    <div class="bar"><i style="width:${buka ? p : 0}%"></i></div><small class="mut">${buka ? p + "% terisi · sisa " + (kap - isi) + " petak" : "Dibuka pukul 06.00"}</small></div>`;
}

function garis(data, warna) { // grafik garis SVG
  const W = 520, H = 230, L = 42, R = 16, T = 26, B = 56, mx = Math.max(...data.map(d => d.v)) * 1.15 || 1;
  const x = i => L + i * (W - L - R) / (data.length - 1), y = v => T + (H - T - B) * (1 - v / mx);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="lc">`;
  for (let k = 0; k <= 3; k++) {
    const v = mx * k / 3, yy = y(v);
    s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" class="gl"/><text x="${L - 6}" y="${yy + 4}" text-anchor="end" class="ax">${Math.round(v).toLocaleString("id-ID")}</text>`;
  }
  s += `<path d="M${data.map((d, i) => x(i) + "," + y(d.v)).join("L")}" fill="none" stroke="${warna}" stroke-width="3"/>`;
  data.forEach((d, i) => {
    s += `<circle cx="${x(i)}" cy="${y(d.v)}" r="${d.now ? 7 : 4}" fill="${d.now ? warna : "#fff"}" stroke="${warna}" stroke-width="2"/>
      <text x="${x(i)}" y="${H - B + 18}" transform="rotate(-35 ${x(i)} ${H - B + 18})" text-anchor="end" class="ax">${d.l}</text>`;
  });
  return s + "</svg>";
}

function tabel(judul, data, iNow) {
  return `<tr><th>${judul}</th><th>JUMLAH KELAS</th><th>JUMLAH MAHASISWA</th></tr>` +
    data.map((d, i) => `<tr class="${i === iNow ? "now" : ""}"><td>${d.l}</td><td>${d.k.toLocaleString("id-ID")}</td><td>${d.m === null ? "-" : d.m.toLocaleString("id-ID")}</td></tr>`).join("");
}

function render() {
  const d = new Date(), buka = bukaSekarang(d), h = d.getDay(), j = d.getHours();
  $("waktu").textContent = HARI[h] + ", " + String(j).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + " WIB";
  $("buka").textContent = buka ? "Dibuka" : "Tutup";
  $("buka").className = "tag " + (buka ? "ok" : "bad");

  const g = gedungDari(gedungPilih);
  $("area").innerHTML = AREA.filter(a => a.gedung === g.id).map(a => `<div class="card">
    <div class="row"><h3>${a.nama}</h3><span class="tag ${a.dosen ? "warn" : "ok"}">${a.dosen ? "Khusus Dosen" : "Mahasiswa"}</span></div>
    <small class="mut">${a.ket}<br>±${Math.round(jarak(g, a))} m dari gedung · <a href="${rute(a)}" target="_blank" rel="noopener" style="color:var(--navy);font-weight:700">Rute</a></small>
    ${baris("🏍️ Motor", terisi(a, "motor", d), a.kap.motor, buka)}${baris("🚗 Mobil", terisi(a, "mobil", d), a.kap.mobil, buka)}</div>`).join("");

  // perkiraan kepadatan hari ini, per jam
  const jams = []; for (let k = JAM_BUKA; k < JAM_TUTUP; k++) jams.push(k);
  const nilai = jams.map(k => beban(h, k)), puncak = Math.max(...nilai);
  $("hari-ini").innerHTML = `<div class="bars">${nilai.map((v, i) => `<div class="${v === puncak && puncak > 0.5 ? "pk" : ""} ${jams[i] === j ? "nw" : ""}" style="height:${Math.max(3, Math.round(v * 100))}%" title="${jams[i]}:00 - ${Math.round(v * 100)}%"></div>`).join("")}</div>
    <div class="lb">${jams.map(k => `<span>${k}</span>`).join("")}</div>`;
  const lengang = jams.filter(k => k >= 8 && k < 18).sort((a, b) => beban(h, a) - beban(h, b))[0];
  $("saran").innerHTML = KELAS_HARI[h] === 0 ? "Hari Minggu tidak ada perkuliahan, kampus relatif lengang."
    : `Puncak hari ini sekitar pukul <b>${jams[nilai.indexOf(puncak)]}:00</b> (batang merah). Waktu paling lengang pukul <b>${lengang}:00</b>. Batang biru gelap adalah jam sekarang.`;

  // analisis dari data jadwal kuliah
  const iHari = (h + 6) % 7, iJam = (j >= 8 && j < 18) ? Math.floor((j - 8) / 2) : 5;
  $("cHari").innerHTML = garis(DATA_HARI.map((x, i) => ({ l: x.l.toUpperCase(), v: x.k, now: i === iHari })), "#10a37f");
  $("cJam").innerHTML = garis(DATA_JAM.map((x, i) => ({ l: x.l.toUpperCase(), v: x.k, now: i === iJam })), "#f59e0b");
  $("tHari").innerHTML = tabel("HARI", DATA_HARI, iHari);
  $("tJam").innerHTML = tabel("WAKTU", DATA_JAM, iJam);
}
render();
setInterval(render, 60000);

})();
