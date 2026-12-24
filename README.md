# Studio Shorts

Studio video pendek di browser: ide, naskah, adegan, narasi, ekspor, dan publikasi ke YouTube, ditambah Clipper dan Podcast. Semua berjalan di satu halaman HTML dengan modul di folder `ev/`, dan bridge Python kecil untuk fitur yang butuh komputer sendiri.

## Isi repo

| Bagian | Fungsi |
|---|---|
| `studio-shorts.html` | Aplikasi utama, tanpa API key |
| `ev/*.js` | Modul fitur: Buat video (`kk.js`), Podcast (`pod.js`), Teks ke video (`t2v.js`), Kode animasi (`sps.js`), Publikasi (`soc.js`), Qwen3 TTS (`qwen.js`), dan lainnya |
| `ev/gaya/` | Gambar contoh untuk 76 gaya visual |
| `ev/s/`, `ev/rt/`, `ev/three/` | Gaya dan runtime Explainer 3D |
| `ev/rem/` | Bundel pemutar video dan font |
| `studio-bridge.py` | Server lokal di `http://127.0.0.1:8765`: menyajikan aplikasi dan menjembatani Edge TTS, ComfyUI (gambar dan Wan 2.2), Ollama, cover buku |
| `studio_social.py` | Unggah ke YouTube dan media sosial (OAuth, jadwal, playlist, subtitle) |
| `studio_autoclip.py` | Potong klip otomatis dari video panjang |
| `studio_qwen.py`, `studio_qwen_worker.py` | Qwen3-TTS (MLX) di Mac |
| `Buka Studio Shorts.command` | Klik dua kali di Mac untuk menyalakan semuanya |
| `buat-lokal.py` | Membuat `studio-shorts-lokal.html` dengan API key dari `kunci.local.json` |

## Menjalankan di Mac

1. Clone repo ini.
2. Klik dua kali **Buka Studio Shorts.command**. Pertama kali, ia memasang `edge-tts` ke folder `.venv-studio`.
3. Browser terbuka di `http://127.0.0.1:8765`.

### API key (opsional)

Ada dua cara:

- Isi langsung di aplikasi: **Clipper › Setelan › AI**. Key tersimpan di browser.
- Atau salin `kunci.example.json` menjadi `kunci.local.json`, isi key-nya, lalu jalankan:

  ```
  python3 buat-lokal.py
  ```

  Hasilnya `studio-shorts-lokal.html`, yang otomatis dipakai bridge.

`kunci.local.json` dan `studio-shorts-lokal.html` sudah masuk `.gitignore`. Jangan pernah meng-commit atau membagikan keduanya.

Token YouTube dan akun sosial disimpan bridge di `~/.studio-shorts/`, di luar repo.

## Fitur yang butuh aplikasi lain di komputer

| Fitur | Yang dibutuhkan |
|---|---|
| Suara Edge | `edge-tts` (dipasang otomatis) |
| Qwen3 TTS | Model Qwen3-TTS MLX di `~/.cache/huggingface`, mlx-audio (tombol pasang tersedia di aplikasi) |
| Gambar lokal, Wan 2.2 | ComfyUI di port 8188 atau 8000 (terdeteksi otomatis). Di Mac 16 GB pakai model GGUF |
| AI offline | Ollama |
| Unggah YouTube | Client ID OAuth Google sendiri, diisi di aplikasi |

## Mengembangkan

- Ubah `studio-shorts.html` atau file di `ev/`, lalu muat ulang browser. Tidak ada proses build.
- Modul dimuat oleh `ev/pub.js` dan mengakses isi aplikasi lewat `window.__SSI`.
- Setelah mengubah file `.py`, tutup lalu buka lagi **Buka Studio Shorts.command**.
- Sebelum commit, pastikan tidak ada key:

  ```
  git grep -nE "sk-[0-9a-f]{20,}|AQ\.[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}" || echo aman
  ```

## Lisensi

Kode Studio Shorts dirilis dengan **PolyForm Noncommercial 1.0.0** (lihat `LICENSE`).

- **Boleh:** dipakai, dipelajari, diubah, dan dibagikan untuk keperluan non-komersial: pribadi, hobi, belajar, riset, sekolah, lembaga amal, dan instansi pemerintah.
- **Tidak boleh tanpa izin:** dijual, dijadikan layanan berbayar, atau dipakai untuk kegiatan komersial.
- Saat membagikan ulang, sertakan file `LICENSE` dan baris `Required Notice` di dalamnya.

Untuk lisensi komersial, hubungi pemilik repo lewat GitHub: [@awangharyadi](https://github.com/awangharyadi).

## Komponen pihak ketiga

Komponen di bawah ini tetap memakai lisensinya masing-masing, bukan lisensi Studio Shorts:

- `ev/three/`: three.js, lisensi MIT (`ev/three/LICENSE-three.txt`).
- `ev/s/`, `ev/rt/`: gaya Explainer dari doorlessai/explainer-video, lisensi MIT (`ev/s/LICENSE-explainer-video.txt`).
- `ev/rem/`: bundel pemutar berbasis Remotion, dengan lisensi Remotion sendiri. Gratis untuk perorangan dan perusahaan sampai 3 orang. Perusahaan yang lebih besar perlu Company License; aplikasi pembuat video dan penyematan Remotion Player masuk paket "Remotion for Automators". Syarat lengkap: [remotion.dev/license](https://www.remotion.dev/license).
- Font Anton dan Plus Jakarta Sans di `ev/rem/`: SIL Open Font License 1.1 (`ev/rem/LISENSI.txt`).
