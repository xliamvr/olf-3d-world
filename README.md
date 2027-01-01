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
- Kamera bawaan mengikuti kontroler karakter LIAM (third person):
  joystick sentuh di HP / WASD di laptop menggerakkan LIAM, kamera ikut,
  geser layar memutar kamera mengelilingi LIAM, cubit untuk zoom.
  Satu-satunya pengecualian Mode Hantu: kamera terbang bebas
  (joystick/WASD + Q/E naik-turun) tanpa menggerakkan karakter.
- Ruang podcast: meja bundar, dua kursi, dua mic boom, layar latar
  The Daily Unlocked.
- Papan jadwal konten di dinding kanan, terisi jadwal Jumat 1 Januari 2027
  dari APOLLO (06.30 kopi & alarm ngantuk, 13.00 warna kembang api dari
  logam, 19.00 Way Kambas).

Semua aset prosedural buatan sendiri, legal, tanpa unduhan model.
Wordmark dinding masih teks; file logo resmi Olympus Forge belum dipasang.
Karakter LIAM v3 kiriman APOLLO (`assets/models/karakter-liam.glb`, 1,2 MB,
Blender glTF) sudah terpasang untuk uji loader dan gerak sendi, status
menunggu penilaian LIAM, belum final dan belum diklaim mirip. Tombol
Karakter v3 APOLLO membandingkan dengan karakter prosedural. File berisi
varian outfit tumpang tindih (Hoodie/Polo, Jeans/Kargo, Sepatu Hitam/Merah,
banyak mulut) tanpa skin/animasi bawaan; yang ditampilkan satu set sesuai
character sheet atas ACC APOLLO (Polo putih OLFORGE STUDIO + Jeans gelap +
Sepatu Merah Putih + mulut senyum; Hoodie, Kargo, Sepatu Hitam varian
modular saja), gerak jalan diputar dari
node sendi bernama. Karakter divisi menyusul dari APOLLO.

## Kantor hub + dunia konten siap pakai

Kantor Studio adalah hub. Empat ring portal di dinding depan (atau tombol
Teleport di layar) memindahkan LIAM ke dunia yang asetnya sudah jadi,
tinggal nonten di sana, tidak membangun ulang dunia tiap konten:

- Gunung Olympus: puncak bersalju, pinus, bendera OLF.
- Hutan: pepohonan, kabin kayu berlampu, batu.
- Laut & Pantai: air berombak, perahu layar bergoyang, palem.
- Rumah Sakit: ruang jantung, jantung 3D besar berdenyut sebagai subjek
  explainer, monitor ECG, ranjang pasien, palang merah.
- Rumah: bangunan rumah, taman bunga, bangku, pepohonan.

Gedung/kantor adalah pusat kontrolnya: layar Pusat Kontrol OLF di studio
memantau semua dunia, ring portal isekai di dinding depan untuk teleport.

## Perpustakaan Aset

Aset dikumpulkan sekali di `assets/manifest.json` (+ model .glb dari
Blender/3ds di `assets/models/`). Di dalam dunia, tombol Perpustakaan Aset
memunculkan aset di depan LIAM di dunia mana pun: jantung berdenyut, pohon,
batu, kursi/mic podcast, bendera OLF, tanaman, sofa. APOLLO tinggal tambah
aset yang dibahas (mis. jantung), dunia tidak di-render ulang.

Tiap dunia punya portal pulang ke Kantor. Tautan langsung per dunia:
`?zone=gunung`, `?zone=hutan`, `?zone=laut`, `?zone=rs`, `?zone=rumah`.

## Domain dan toko 3D publik

Bisa di-hosting di domain sendiri. Rencana alamat sesudah domain
`olforgestudio.com` dibeli (keputusan LIAM: Maret 2027, jangan ditagih
sebelum itu), satu domain tiga pintu:

- `olforgestudio.com` — website 2D publik yang sudah live
  (profil, portofolio, katalog).
- `toko.olforgestudio.com` — Toko 3D publik untuk banyak pembeli:
  etalase produk per kategori (Excel, Katalog, Website, Template, Sosmed),
  pengunjung jalan-jalan di toko, checkout diarahkan ke Lynk.id sesudah
  LIAM mengunci produk, harga, dan akun Lynk-nya. Prototipe zonanya sudah
  ada di dunia ini (tombol Teleport: Toko 3D, atau `?zone=toko`), tanpa
  harga karangan.
- `studio.olforgestudio.com` — Studio Metaverse OLF privat, hanya
  Olympus Forge lewat Cloudflare Access.

Semuanya di Cloudflare Pages yang sama, subdomain tinggal diarahkan.

## Bentuk yang dipilih

Website 3D, bukan aplikasi native dulu: masuk cukup klik link dari HP,
tanpa install dan tanpa review store, update langsung ke-push. Aplikasi
native dipertimbangkan nanti bila butuh performa puncak, offline, atau
AR iPhone penuh. Jalur WebXR disiapkan untuk headset Quest dari browser.

Akses privat (keputusan LIAM 1 Jan 2027): hanya Olympus Forge yang bisa
masuk, orang lain tidak. Target hosting Cloudflare Pages + Cloudflare
Access (login email daftar putih divisi). GitHub Pages saat ini publik dan
hanya untuk audit prototipe sementara; sesudah Access siap, Pages publik
dimatikan dan repo dijadikan privat.

## Tahap 2 (rencana)

Multiplayer ringan, voice chat podcast, rekam adegan jadi video,
ganti outfit lebih banyak, ruangan divisi lain
(HEPHAESTUS, ARES, ORPHEUS, HERMES), event penonton, WebXR Quest.

## Jalan lokal

```text
python3 -m http.server 8000
```
