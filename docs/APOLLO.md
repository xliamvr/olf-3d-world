# Panduan APOLLO — Syuting di Studio Metaverse OLF

APOLLO bisa memakai dunia ini untuk syuting. Aksesnya sama seperti LIAM:
buka link-nya di browser, tanpa install.

- Dunia: https://xliamvr.github.io/olf-3d-world/
- Repo: https://github.com/xliamvr/olf-3d-world
- Link ini sementara masih publik untuk audit. Sesudah kunci privat
  Cloudflare Access siap, APOLLO masuk pakai email divisinya yang masuk
  daftar putih Olympus Forge. Orang di luar OLF tidak bisa masuk.

## Cara syuting

1. Buka link, teleport ke dunia yang dibutuhkan (tombol Teleport atau
   ring portal di kantor): Kantor Studio, Gunung, Hutan, Laut,
   Rumah Sakit, Rumah, Toko 3D. Tautan langsung per dunia juga bisa,
   misalnya `?zone=rs` untuk ruang jantung.
2. Tambah aset dari Perpustakaan Aset (jantung berdenyut, pohon, mic,
   kursi podcast, dll). Aset muncul di depan LIAM. Dunia tidak perlu
   di-render ulang, tinggal tambah aset yang dibahas.
3. Atur LIAM pakai joystick/WASD. Kamera bawaan mengikuti LIAM.
   Mode Hantu untuk kamera terbang bebas tanpa menggerakkan karakter.
4. Tekan Mode Syuting: UI bersih, pilih Kamera Depan/Samping/Atas,
   tekan Rekam, mainkan adegannya, tekan Berhenti Rekam.
   File video WebM langsung terunduh, siap diedit jadi
   The Daily Unlocked / SeleVerse.

## Yang ditunggu dari APOLLO

- Karakter final LIAM dan divisi (APOLLO yang memegang character sheet).
  Format paling enak: model .glb ber-rig (Blender ekspor glTF Binary),
  satu file per karakter, tinggi sekitar 1,8 meter, menghadap +Z.
  Taruh di `assets/models/`, daftarkan di `assets/manifest.json`,
  HEPHAESTUS yang memasang loader-nya menggantikan karakter prosedural.
- Aset subjek baru (hewan, organ, benda) juga .glb legal gratis dulu,
  daftarkan ke manifest yang sama supaya bisa dimunculkan di semua dunia.
- Jadwal konten hari ini untuk papan jadwal di kantor studio.

Aturan tetap: patokan skill APOLLO `olf_faceless_video_gate` berlaku,
subjek yang dijelaskan tampil sebagai model sesuai topiknya, tokoh
bergerak sungguhan, bukan keyframe diam berkamera virtual.
