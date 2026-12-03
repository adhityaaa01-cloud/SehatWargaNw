# Cerita Budi · SehatWarga

Animasi pengantar proyek tugas kuliah. Timeline 10 adegan berdurasi 2 menit 50 detik pada 30 fps. Cerita mengikuti Budi dari ruang tamu, saat mencari fasilitas dan mengajukan layanan, sampai ia siap berangkat. Data akun, pengajuan, jadwal, dan transaksi yang ditampilkan berasal dari demonstrasi akademik.

## Berkas hasil

| Berkas | Isi |
| --- | --- |
| [SehatWarga-Cerita-Budi-1080p.mp4](out/SehatWarga-Cerita-Budi-1080p.mp4) | Master desktop Full HD, AVC/AAC, subtitle tertanam |
| [SehatWarga.srt](out/SehatWarga.srt) | Subtitle Bahasa Indonesia yang bisa diimpor atau diedit |
| [Storyboard-dan-Naskah.md](Storyboard-dan-Naskah.md) | Durasi aktual, visual, dan naskah per adegan |
| [public/audio](public/audio/) | Sepuluh WAV narator per adegan, musik dan efek, serta campuran akhir |
| [Audit.md](Audit.md) | Audit referensi, hasil audit aplikasi, batas integrasi, sumber, dan lisensi |

## Preview dan render ulang

Jalankan dari folder `video-sehatwarga`. Proyek dikembangkan dengan Node.js 26, npm 12, dan Remotion 4.0.546. Di dalam checkout asli, npm juga dapat memakai dependensi Remotion yang sudah terpasang di folder induk. Jalankan `npm ci` untuk menyiapkan dependensi jika folder digunakan terpisah.

```sh
npm ci
npm run studio -- --port=3057
```

Buka `http://localhost:3057` dan pilih **CeritaBudi1080**. Studio menampilkan komposisi master dengan bahan lokal dari `public/`.

```sh
npm run final
```

Remotion memakai Chrome Headless Shell lokal. Jika unduhan otomatis untuk render perdana belum tersedia, tambahkan `-- --browser-executable=/path/ke/chrome-headless-shell` pada perintah render. Setelah browser dan dependensi terpasang, pembuatan MP4 memakai gambar, font, dan audio dari disk.

## Titik lanjut dan pengeditan

1. **Audit** disimpan di [Audit.md](Audit.md). [scripts/capture.py](scripts/capture.py) dapat mengambil ulang screenshot dari aplikasi di checkout induk dengan database demo SQLite yang dibuang setelah selesai. Jalankan `.venv/bin/python video-sehatwarga/scripts/capture.py` dari akar aplikasi. Dua frame Mapbox memakai rekaman uji yang dicatat di audit.
2. **Naskah dan penanda waktu** tersimpan di [src/story.json](src/story.json) dan [src/timing.json](src/timing.json). [scripts/audio.py](scripts/audio.py) menghasilkan WAV, SRT, dan storyboard dengan waktu potong yang sudah ditandai. WAV yang sudah ada cukup untuk mengulang render.
3. **Karakter dan latar** adalah SVG di [src/Character.jsx](src/Character.jsx) dan [src/Art.jsx](src/Art.jsx). Ekspresi, mata, kepala, bahu, tangan, badan, dan kaki bisa diedit langsung. Arah gerak, durasi shot, crop UI, pointer, serta transisi diatur lewat [src/Scenes.jsx](src/Scenes.jsx).
4. **Uji gerak** awal dilakukan pada 10 detik pembuka. Setelah mengubah narasi atau gambar, periksa komposisi di Studio dan jalankan `npm run final` untuk membuat master 1080p.

### Membuat ulang narasi

Pembuatan suara berlangsung lokal memakai Python, ONNX Runtime, SentencePiece, dan FFmpeg dengan filter Rubber Band. Unduh bundel ONNX Pocket TTS Indonesian. Untuk `scripts/audio.py` diperlukan `flow_lm_main_int8.onnx`, `mimi_encoder.onnx`, `mimi_decoder_int8.onnx`, `text_conditioner.onnx`, `flow_lm_flow_int8.onnx`, `tokenizer.model`, dan `bos_before_voice.npy` dalam satu folder. Sampel suara CC0 yang digunakan sudah ada di `public/audio/referensi-common-voice.mp3`. [Bundel ONNX Pocket TTS Indonesian](https://huggingface.co/anak10thn/pocket-tts-indonesian/tree/main/onnx).

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install numpy onnxruntime sentencepiece
python scripts/audio.py /path/ke/bundel-onnx
```

Gunakan `--scene asisten` untuk mengganti satu adegan dengan durasi yang sama dan memakai kembali WAV adegan lain. Jika durasi adegan berubah, sesuaikan jumlah frame dan batas takarir dalam `src/timing.json`, durasi di `src/story.json`, dan waktu potong di [src/Scenes.jsx](src/Scenes.jsx). Jalankan kembali generator suara, lalu periksa waktunya di Studio.
