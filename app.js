const daftarNomorSurat = [
  { no: 78, nama: "An-Naba'" }, { no: 79, nama: "An-Nazi'at" }, { no: 80, nama: "'Abasa" },
  { no: 81, nama: "At-Takwir" }, { no: 82, nama: "Al-Infitar" }, { no: 83, nama: "Al-Mutaffifin" },
  { no: 84, nama: "Al-Insyiqaq" }, { no: 85, nama: "Al-Buruj" }, { no: 86, nama: "At-Tariq" },
  { no: 87, nama: "Al-A'la" }, { no: 88, nama: "Al-Ghasyiyah" }, { no: 89, nama: "Al-Fajr" },
  { no: 90, nama: "Al-Balad" }, { no: 91, nama: "Asy-Syams" }, { no: 92, nama: "Al-Lail" },
  { no: 93, nama: "Ad-Duha" }, { no: 94, nama: "Asy-Syarh" }, { no: 95, nama: "At-Tin" },
  { no: 96, nama: "Al-'Alaq" }, { no: 97, nama: "Al-Qadr" }, { no: 98, nama: "Al-Bayyinah" },
  { no: 99, nama: "Az-Zalzalah" }, { no: 100, nama: "Al-'Adiyat" }, { no: 101, nama: "Al-Qari'ah" },
  { no: 102, nama: "At-Takasur" }, { no: 103, nama: "Al-'Asr" }, { no: 104, nama: "Al-Humazah" },
  { no: 105, nama: "Al-Fil" }, { no: 106, nama: "Quraisy" }, { no: 107, nama: "Al-Ma'un" },
  { no: 108, nama: "Al-Kausar" }, { no: 109, nama: "Al-Kafirun" }, { no: 110, nama: "An-Nasr" },
  { no: 111, nama: "Al-Lahab" }, { no: 112, nama: "Al-Ikhlas" }, { no: 113, nama: "Al-Falaq" },
  { no: 114, nama: "An-Nas" }
];

let progresTikrar = JSON.parse(localStorage.getItem('progres_quran_juz30')) || {};
let progresKuis = JSON.parse(localStorage.getItem('progres_kuis_juz30')) || {};
let totalDetikBelajar = Number(localStorage.getItem('total_detik_quran')) || 0;

let suratAktif = null, dataAyatAktif = [];
let intervalTimer = null, detikSesiIni = 0, modeHafalanAktif = false;
let kataAcak = [], indeksTerpilih = [], ayatKuisAktif = "";
let pemutarAudio = new Audio(), sedangPutarAudio = false, indeksAudioAyat = 0;

const btnTerjemahLama = document.getElementById('btn-toggle-terjemahan');
if (btnTerjemahLama) btnTerjemahLama.remove();

const tombolAudio = document.createElement('button');
tombolAudio.id = "btn-audio";
tombolAudio.className = "btn-mode-hafalan";
tombolAudio.style.cssText = "background:#dcfce7;color:#166534;border-color:#bbf7d0;";
tombolAudio.innerText = "🔊 Putar Audio Murottal";
tombolAudio.onclick = toggleAudioMurottal;
const btnHafalanEl = document.getElementById('btn-toggle-hafalan');
btnHafalanEl.parentNode.insertBefore(tombolAudio, btnHafalanEl);

const infoKlikAyat = document.createElement('div');
infoKlikAyat.style.cssText = "font-size:11px;color:#94a3b8;margin-top:-8px;margin-bottom:12px;";
infoKlikAyat.innerText = "💡 Klik pada ayat mana saja untuk melihat/menutup terjemahannya";
const judulMateriEl = document.getElementById('judul-materi');
judulMateriEl.parentNode.insertBefore(infoKlikAyat, judulMateriEl.nextSibling);

const infoSkorKuis = document.createElement('div');
infoSkorKuis.id = "info-skor-kuis";
infoSkorKuis.style.cssText = "background:#fef9c3;border:1px solid #fde047;border-radius:10px;padding:8px 12px;margin-bottom:12px;font-size:13px;font-weight:bold;color:#854d0e;text-align:center;";
const kotakJawabanEl = document.getElementById('kotak-jawaban');
kotakJawabanEl.parentNode.insertBefore(infoSkorKuis, kotakJawabanEl);

const boxMedaliPerak = document.createElement('div');
boxMedaliPerak.id = "box-medali-perak";
boxMedaliPerak.className = "tersembunyi";
boxMedaliPerak.style.cssText = "background:#f1f5f9;border:2px solid #94a3b8;border-radius:16px;padding:18px;text-align:center;margin-bottom:16px;";
kotakJawabanEl.parentNode.insertBefore(boxMedaliPerak, infoSkorKuis);

renderMenuGrid();
function formatWaktu(d) {
  return String(Math.floor(d / 60)).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
}

function keAngkaArab(angka) {
  const digitArab = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(angka).replace(/[0-9]/g, function(w) { return digitArab[Number(w)]; });
}

function getDataKuis(id) {
  return progresKuis[id] || { benar: 0, bintang: 0, medali: false };
}

function renderMenuGrid() {
  const wadah = document.getElementById('wadah-grid');
  wadah.innerHTML = "";
  let totalBintang = 0;
  daftarNomorSurat.forEach((surat) => {
    const id = "qs_" + surat.no;
    const jml = progresTikrar[id] || 0;
    const kuis = getDataKuis(id);
    const selesaiTikrar = jml >= 3;
    if (selesaiTikrar) totalBintang++;
    totalBintang += kuis.bintang;
    const ikonMedali = kuis.medali ? "🥈 " : "";
    const infoBintangKuis = kuis.bintang > 0 ? " • " + kuis.bintang + "⭐ kuis" : "";
    const kotak = document.createElement('div');
    kotak.className = (selesaiTikrar || kuis.medali) ? 'kotak-materi selesai' : 'kotak-materi';
    kotak.onclick = () => bukaSurat(surat);
    kotak.innerHTML = '<div class="nomor-materi">' + ikonMedali + 'QS. ' + surat.no + '</div>' +
                      '<div class="nama-materi">' + surat.nama + '</div>' +
                      '<div class="status-tikrar">' + jml + 'x tikrar' + infoBintangKuis + '</div>';
    wadah.appendChild(kotak);
  });
  document.getElementById('total-bintang').innerText = totalBintang;
  document.getElementById('total-waktu-menu').innerText = formatWaktu(totalDetikBelajar);
}

async function bukaSurat(surat) {
  suratAktif = surat;
  const id = "qs_" + surat.no;
  document.getElementById('judul-materi').innerText = "QS. " + surat.no + ": " + surat.nama;
  document.getElementById('teks-arab').innerText = "⏳ Memuat ayat...";
  document.getElementById('angka-tikrar').innerText = progresTikrar[id] || 0;
  modeHafalanAktif = false; terapkanStatusBlur(false);
  hentikanAudio();
  document.getElementById('layar-menu').classList.add('tersembunyi');
  document.getElementById('layar-baca').classList.remove('tersembunyi');
  try {
    const urlTeks = "https://" + "api.alquran.cloud/v1/surah/" + surat.no + "/editions/quran-simple-enhanced,ar.alafasy,id.indonesian";
    const res = await fetch(urlTeks);
    const json = await res.json();
    const ayatArab = json.data[0].ayahs, ayatAudio = json.data[1].ayahs, ayatIndo = json.data[2].ayahs;
    let adaBismillah = false;
    dataAyatAktif = ayatArab.map((a, i) => {
      let teksAyat = a.text;
      if (i === 0 && teksAyat.startsWith("بِسْمِ")) {
        adaBismillah = true;
        teksAyat = teksAyat.split(" ").slice(4).join(" ");
      }
      return { teks: teksAyat, audio: ayatAudio[i].audio, arti: ayatIndo[i].text, nomor: a.numberInSurah };
    });

    const wadahArab = document.getElementById('teks-arab');
    wadahArab.innerHTML = "";
    if (adaBismillah) {
      wadahArab.innerHTML += '<div style="text-align:center;font-size:26px;margin-bottom:14px;color:#1e3a5f;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
    }

    dataAyatAktif.forEach((a) => {
      const spanAyat = document.createElement('span');
      spanAyat.style.cssText = "cursor:pointer;border-radius:6px;padding:2px 4px;transition:background 0.2s;";
      spanAyat.innerHTML = a.teks + ' <span style="font-size:20px;color:#856404;">﴿' + keAngkaArab(a.nomor) + '﴾</span> ';

      const boxTerjemah = document.createElement('span');
      boxTerjemah.className = "tersembunyi";
      boxTerjemah.style.cssText = "display:none;font-family:'Segoe UI',sans-serif;font-size:13px;line-height:1.5;direction:ltr;text-align:left;background:#f1f5f9;color:#334155;padding:10px 12px;border-radius:10px;margin:8px 0 12px;border-left:3px solid #1e3a5f;";
      boxTerjemah.innerHTML = '<strong>(' + a.nomor + ')</strong> ' + a.arti;

      spanAyat.onclick = function(e) {
        if (modeHafalanAktif) return;
        e.stopPropagation();
        const sedangTersembunyi = boxTerjemah.classList.contains('tersembunyi');
        if (sedangTersembunyi) {
          boxTerjemah.classList.remove('tersembunyi');
          boxTerjemah.style.display = "block";
          spanAyat.style.background = "#fef9c3";
        } else {
          boxTerjemah.classList.add('tersembunyi');
          boxTerjemah.style.display = "none";
          spanAyat.style.background = "transparent";
        }
      };

      wadahArab.appendChild(spanAyat);
      wadahArab.appendChild(boxTerjemah);
    });
  } catch (err) {
    document.getElementById('teks-arab').innerText = "Gagal memuat data. Pastikan internet aktif.";
  }
  detikSesiIni = 0; document.getElementById('timer-sesi').innerText = "00:00";
  clearInterval(intervalTimer);
  intervalTimer = setInterval(() => {
    detikSesiIni++; totalDetikBelajar++;
    document.getElementById('timer-sesi').innerText = formatWaktu(detikSesiIni);
    localStorage.setItem('total_detik_quran', totalDetikBelajar);
  }, 1000);
}
function toggleAudioMurottal() {
  if (dataAyatAktif.length === 0) return;
  if (sedangPutarAudio) { hentikanAudio(); }
  else { sedangPutarAudio = true; indeksAudioAyat = 0; document.getElementById('btn-audio').innerText = "⏹️ Hentikan Audio Murottal"; putarAyatBerikutnya(); }
}

function putarAyatBerikutnya() {
  if (!sedangPutarAudio || indeksAudioAyat >= dataAyatAktif.length) { hentikanAudio(); return; }
  pemutarAudio.src = dataAyatAktif[indeksAudioAyat].audio; pemutarAudio.play();
  pemutarAudio.onended = () => { indeksAudioAyat++; putarAyatBerikutnya(); };
}

function hentikanAudio() {
  sedangPutarAudio = false; pemutarAudio.pause(); pemutarAudio.currentTime = 0;
  document.getElementById('btn-audio').innerText = "🔊 Putar Audio Murottal";
}

function kembaliKeMenu() {
  clearInterval(intervalTimer); hentikanAudio();
  document.getElementById('layar-baca').classList.add('tersembunyi');
  document.getElementById('layar-kuis').classList.add('tersembunyi');
  document.getElementById('layar-menu').classList.remove('tersembunyi');
  renderMenuGrid();
}

function toggleModeHafalan() { modeHafalanAktif = !modeHafalanAktif; terapkanStatusBlur(modeHafalanAktif); }

function terapkanStatusBlur(b) {
  document.getElementById('teks-arab').classList.toggle('teks-blur', b);
  document.getElementById('btn-toggle-hafalan').innerText = b ? "👁️ Matikan Mode Hafalan (Tampilkan Teks)" : "🙈 Mode Hafalan (Sembunyikan Teks)";
  document.getElementById('info-intip').classList.toggle('tersembunyi', !b);
}

function intipTeks() { if (modeHafalanAktif) document.getElementById('teks-arab').classList.toggle('teks-blur'); }

function tambahTikrar() {
  const id = "qs_" + suratAktif.no, baru = (progresTikrar[id] || 0) + 1;
  progresTikrar[id] = baru; localStorage.setItem('progres_quran_juz30', JSON.stringify(progresTikrar));
  document.getElementById('angka-tikrar').innerText = baru;
  if (baru === 3) alert("MasyaAllah! QS. " + suratAktif.nama + " selesai 3x tikrar. Dapat 1 Bintang ⭐");
}

function resetMateriIni() {
  const id = "qs_" + suratAktif.no; progresTikrar[id] = 0;
  localStorage.setItem('progres_quran_juz30', JSON.stringify(progresTikrar));
  document.getElementById('angka-tikrar').innerText = 0;
}

function perbaruiHeaderKuis() {
  const id = "qs_" + suratAktif.no, data = getDataKuis(id);
  const bintangVisual = "⭐".repeat(data.bintang) + "☆".repeat(Math.max(0, 5 - data.bintang));
  const teksMedali = data.medali ? " | 🥈 Medali Perak" : "";
  infoSkorKuis.innerText = "Benar: " + data.benar + "x | Bintang: " + bintangVisual + " (" + data.bintang + "/5)" + teksMedali;
}

function mulaiKuisSusunKata() {
  if (dataAyatAktif.length === 0) return;
  hentikanAudio(); boxMedaliPerak.classList.add('tersembunyi');
  const ayatAcakObj = dataAyatAktif[Math.floor(Math.random() * dataAyatAktif.length)];
  ayatKuisAktif = ayatAcakObj.teks.trim();
  document.getElementById('judul-kuis').innerText = "QS. " + suratAktif.nama + " - Ayat " + ayatAcakObj.nomor;
  kataAcak = ayatKuisAktif.split(" ").sort(() => Math.random() - 0.5);
  indeksTerpilih = [];
  perbaruiHeaderKuis(); renderTampilanKuis();
  document.getElementById('layar-baca').classList.add('tersembunyi');
  document.getElementById('layar-kuis').classList.remove('tersembunyi');
}

function tutupKuis() {
  boxMedaliPerak.classList.add('tersembunyi');
  document.getElementById('layar-kuis').classList.add('tersembunyi');
  document.getElementById('layar-baca').classList.remove('tersembunyi');
}

function renderTampilanKuis() {
  const jawaban = document.getElementById('kotak-jawaban'), pilihan = document.getElementById('wadah-pilihan');
  jawaban.innerHTML = ""; pilihan.innerHTML = "";
  indeksTerpilih.forEach((idx, pos) => {
    const btn = document.createElement('button');
    btn.className = "tombol-kata di-jawaban"; btn.innerText = kataAcak[idx];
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
  const hasil = indeksTerpilih.map(idx => kataAcak[idx]).join(" ");
  if (hasil !== ayatKuisAktif) { alert("Belum tepat, coba periksa kembali urutan katanya."); return; }
  const id = "qs_" + suratAktif.no, data = getDataKuis(id);
  data.benar += 1;
  let dapatBintangBaru = false;
  if (data.benar % 3 === 0) { data.bintang += 1; dapatBintangBaru = true; }
  if (data.bintang >= 5 && !data.medali) { data.medali = true; }
  progresKuis[id] = data; localStorage.setItem('progres_kuis_juz30', JSON.stringify(progresKuis));
  perbaruiHeaderKuis();
  if (data.bintang >= 5) { tampilkanPilihanMedaliPerak(); }
  else if (dapatBintangBaru) { alert("Mumtaz! Benar ke-" + data.benar + " 🎉\nKamu mendapat +1 Bintang ⭐ (Total: " + data.bintang + "/5 ⭐)"); mulaiKuisSusunKata(); }
  else { alert("Benar (" + data.benar + "x)! Kurang " + (3 - (data.benar % 3)) + "x benar lagi untuk +1 Bintang ⭐"); mulaiKuisSusunKata(); }
}

function tampilkanPilihanMedaliPerak() {
  boxMedaliPerak.innerHTML = '<div style="font-size:42px;margin-bottom:6px;">🥈</div>' +
    '<div style="font-size:17px;font-weight:bold;color:#1e3a5f;margin-bottom:6px;">Selamat! Medali Perak Diraih!</div>' +
    '<div style="font-size:13px;color:#475569;margin-bottom:14px;">Kamu telah mengumpulkan 5 Bintang ⭐ (15x benar) pada <strong>QS. ' + suratAktif.nama + '</strong>.</div>' +
    '<button onclick="ulangiKuisDariAwal()" style="width:100%;padding:12px;margin-bottom:8px;font-weight:bold;color:#1e3a5f;background:#e0f2fe;border:1px solid #bae6fd;border-radius:10px;cursor:pointer;">🔄 Ulangi dari Awal</button>' +
    '<button onclick="kembaliKeMenu()" style="width:100%;padding:12px;font-weight:bold;color:#fff;background:#1e3a5f;border:none;border-radius:10px;cursor:pointer;">📚 Pindah ke Surat Lainnya</button>';
  boxMedaliPerak.classList.remove('tersembunyi');
}

function ulangiKuisDariAwal() {
  const id = "qs_" + suratAktif.no;
  progresKuis[id] = { benar: 0, bintang: 0, medali: false };
  localStorage.setItem('progres_kuis_juz30', JSON.stringify(progresKuis));
  mulaiKuisSusunKata();
}
