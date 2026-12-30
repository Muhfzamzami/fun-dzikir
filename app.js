const daftarDoa = [
  { id: "doa1", nomor: "01", judul: "Doa Sebelum Tidur", arab: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", arti: "Dengan nama-Mu ya Allah, aku mati dan aku hidup." },
  { id: "doa2", nomor: "02", judul: "Doa Bangun Tidur", arab: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ", arti: "Segala puji bagi Allah yang telah menghidupkan kami setelah mematikan kami." },
  { id: "doa3", nomor: "03", judul: "Doa Sebelum Makan", arab: "بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ", arti: "Dengan nama Allah dan atas berkah Allah." },
  { id: "doa4", nomor: "04", judul: "Doa Keluar Rumah", arab: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", arti: "Dengan nama Allah, aku bertawakal kepada Allah, tiada daya dan upaya kecuali dengan pertolongan Allah." }
];

let progresTikrar = JSON.parse(localStorage.getItem('progres_fun_dzikir')) || {};
let totalDetikBelajar = Number(localStorage.getItem('total_detik_dzikir')) || 0;
let indexMateriAktif = 0, intervalTimer = null, detikSesiIni = 0, modeHafalanAktif = false;
let kataAcak = [], indeksTerpilih = [];

renderMenuGrid();

function formatWaktu(d) {
  return String(Math.floor(d / 60)).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
}

function renderMenuGrid() {
  const wadah = document.getElementById('wadah-grid');
  wadah.innerHTML = "";
  let totalBintang = 0;
  daftarDoa.forEach((doa, index) => {
    const jml = progresTikrar[doa.id] || 0;
    const selesai = jml >= 3;
    if (selesai) totalBintang++;
    const kotak = document.createElement('div');
    kotak.className = selesai ? 'kotak-materi selesai' : 'kotak-materi';
    kotak.onclick = () => bukaMateri(index);
    kotak.innerHTML = `<div class="nomor-materi">${doa.nomor}</div><div class="nama-materi">${doa.judul}</div><div class="status-tikrar">${selesai ? '⭐ Selesai' : '☆☆☆'} • ${jml}x tikrar</div>`;
    wadah.appendChild(kotak);
  });
  document.getElementById('total-bintang').innerText = totalBintang;
  document.getElementById('total-waktu-menu').innerText = formatWaktu(totalDetikBelajar);
}

function bukaMateri(index) {
  indexMateriAktif = index;
  const doa = daftarDoa[index];
  document.getElementById('judul-materi').innerText = doa.judul;
  document.getElementById('teks-arab').innerText = doa.arab;
  document.getElementById('arti-doa').innerText = `"${doa.arti}"`;
  document.getElementById('angka-tikrar').innerText = progresTikrar[doa.id] || 0;
  modeHafalanAktif = false;
  terapkanStatusBlur(false);
  detikSesiIni = 0;
  document.getElementById('timer-sesi').innerText = "00:00";
  clearInterval(intervalTimer);
  intervalTimer = setInterval(() => {
    detikSesiIni++; totalDetikBelajar++;
    document.getElementById('timer-sesi').innerText = formatWaktu(detikSesiIni);
    localStorage.setItem('total_detik_dzikir', totalDetikBelajar);
  }, 1000);
  document.getElementById('layar-menu').classList.add('tersembunyi');
  document.getElementById('layar-baca').classList.remove('tersembunyi');
}

function kembaliKeMenu() {
  clearInterval(intervalTimer);
  document.getElementById('layar-baca').classList.add('tersembunyi');
  document.getElementById('layar-menu').classList.remove('tersembunyi');
  renderMenuGrid();
}

function toggleModeHafalan() {
  modeHafalanAktif = !modeHafalanAktif;
  terapkanStatusBlur(modeHafalanAktif);
}

function terapkanStatusBlur(blur) {
  const arab = document.getElementById('teks-arab');
  const btn = document.getElementById('btn-toggle-hafalan');
  const info = document.getElementById('info-intip');
  arab.classList.toggle('teks-blur', blur);
  btn.innerText = blur ? "👁️ Matikan Mode Hafalan (Tampilkan Teks)" : "🙈 Mode Hafalan (Sembunyikan Teks)";
  info.classList.toggle('tersembunyi', !blur);
}

function intipTeks() {
  if (modeHafalanAktif) document.getElementById('teks-arab').classList.toggle('teks-blur');
}

function tambahTikrar() {
  const doa = daftarDoa[indexMateriAktif];
  const baru = (progresTikrar[doa.id] || 0) + 1;
  progresTikrar[doa.id] = baru;
  localStorage.setItem('progres_fun_dzikir', JSON.stringify(progresTikrar));
  document.getElementById('angka-tikrar').innerText = baru;
  if (baru === 3) alert(`MasyaAllah! "${doa.judul}" selesai dihafal (3x tikrar). Dapat 1 Bintang ⭐`);
}

function resetMateriIni() {
  const doa = daftarDoa[indexMateriAktif];
  progresTikrar[doa.id] = 0;
  localStorage.setItem('progres_fun_dzikir', JSON.stringify(progresTikrar));
  document.getElementById('angka-tikrar').innerText = 0;
}

function mulaiKuisSusunKata() {
  const doa = daftarDoa[indexMateriAktif];
  document.getElementById('judul-kuis').innerText = doa.judul;
  kataAcak = doa.arab.split(" ").sort(() => Math.random() - 0.5);
  indeksTerpilih = [];
  renderTampilanKuis();
  document.getElementById('layar-baca').classList.add('tersembunyi');
  document.getElementById('layar-kuis').classList.remove('tersembunyi');
}

function tutupKuis() {
  document.getElementById('layar-kuis').classList.add('tersembunyi');
  document.getElementById('layar-baca').classList.remove('tersembunyi');
}

function renderTampilanKuis() {
  const jawaban = document.getElementById('kotak-jawaban');
  const pilihan = document.getElementById('wadah-pilihan');
  jawaban.innerHTML = ""; pilihan.innerHTML = "";
  indeksTerpilih.forEach((idx, pos) => {
    const btn = document.createElement('button');
    btn.className = "tombol-kata di-jawaban";
    btn.innerText = kataAcak[idx];
    btn.onclick = () => { indeksTerpilih.splice(pos, 1); renderTampilanKuis(); };
    jawaban.appendChild(btn);
  });
  kataAcak.forEach((kata, idx) => {
    const btn = document.createElement('button');
    btn.className = indeksTerpilih.includes(idx) ? 'tombol-kata terpakai' : 'tombol-kata';
    btn.innerText = kata;
    btn.onclick = () => { indeksTerpilih.push(idx); renderTampilanKuis(); };
    pilihan.appendChild(btn);
  });
}

function cekJawabanKuis() {
  const doa = daftarDoa[indexMateriAktif];
  const hasil = indeksTerpilih.map(idx => kataAcak[idx]).join(" ");
  if (hasil === doa.arab) {
    alert("Mumtaz! Susunan doamu 100% BENAR 🎉");
    tutupKuis();
  } else {
    alert("Belum tepat, coba periksa kembali urutan katanya.");
  }
}
