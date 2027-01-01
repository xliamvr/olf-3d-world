# Studio Metaverse Olympus Forge — 3D World OLF

Visi LIAM 1 Jan 2027: studio metaverse Olympus Forge, dunia 3D tempat LIAM dan
divisi OLF hidup dan bikin konten. Konten dari dunia ini jadi video
The Daily Unlocked dan SeleVerse.

## Tahap 1 (prototipe ini)

Website 3D (Three.js), buka dari browser HP/laptop tanpa install.
Jalur WebXR disiapkan untuk headset Quest dari browser pada tahap berikut.

- Satu ruangan studio: lantai marmer gelap, dinding, kolom, jendela,
  pencahayaan siang dan senja (tombol Senja/Siang), wordmark Olympus Forge.
- Karakter LIAM low poly jenjang sesuai character sheet terkoreksi
  (puffer hitam garis putih di lengan, celana hitam, sepatu putih,
  rambut hitam acak, tanpa kacamata), outfit modular 3 varian,
  gerak jalan smooth, kedip, lip sync (tombol Bicara).
- APOLLO (konten) idle menyapa di panggung SeleVerse,
  ATHENA (COO) idle cek tablet di meja kerja.
- Kamera orbit (geser + cubit zoom) dan mode Ikuti LIAM.
  Jalan: joystick sentuh di HP, WASD di laptop.
- Ruang podcast: meja bundar, dua kursi, dua mic boom, layar latar
  The Daily Unlocked.
- Papan jadwal konten hari ini di dinding kanan. Jam tayang menunggu
  data produksi APOLLO, tidak dikarang.

Semua aset prosedural buatan sendiri, legal, tanpa unduhan model.
Wordmark dinding masih teks; file logo resmi Olympus Forge belum dipasang.
Karakter di prototipe ini prosedural sementara: karakter final LIAM dan
divisi dikirim APOLLO (ia yang memegang character sheet-nya), lalu dipasang
menggantikan yang ini tanpa mengubah dunianya.

## Kantor hub + dunia konten siap pakai

Kantor Studio adalah hub. Empat ring portal di dinding depan (atau tombol
Teleport di layar) memindahkan LIAM ke dunia yang asetnya sudah jadi,
tinggal nonten di sana, tidak membangun ulang dunia tiap konten:

- Gunung Olympus: puncak bersalju, pinus, bendera OLF.
- Hutan: pepohonan, kabin kayu berlampu, batu.
- Laut & Pantai: air berombak, perahu layar bergoyang, palem.
- Rumah Sakit: ruang jantung, jantung 3D besar berdenyut sebagai subjek
  explainer, monitor ECG, ranjang pasien, palang merah.

Tiap dunia punya portal pulang ke Kantor. Tautan langsung per dunia:
`?zone=gunung`, `?zone=hutan`, `?zone=laut`, `?zone=rs`.

## Bentuk yang dipilih

Repo GitHub + GitHub Pages (website 3D), bukan aplikasi native dulu:
LIAM dan penonton masuk cukup klik link dari HP, tanpa install dan tanpa
review store, update langsung ke-push. Aplikasi native dipertimbangkan
nanti bila butuh performa puncak, offline, atau AR iPhone penuh.
Jalur WebXR disiapkan untuk headset Quest dari browser.

## Tahap 2 (rencana)

Multiplayer ringan, voice chat podcast, rekam adegan jadi video,
ganti outfit lebih banyak, ruangan divisi lain
(HEPHAESTUS, ARES, ORPHEUS, HERMES), event penonton, WebXR Quest.

## Jalan lokal

```text
python3 -m http.server 8000
```
