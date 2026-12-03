# Audit produksi Cerita Budi

## Referensi di workspace

Tidak ada berkas video yang diberi nama khusus sebagai referensi. Saya memakai [versi Cerita Budi yang sudah ada](../video/out/SehatWarga-Cerita-Budi.mp4) sebagai pembanding karakter dan cerita, serta [Motion Graphic](../video/out/SehatWarga-Motion-Graphic.mp4) dan [Demonstrasi](../video/SehatWarga-Demonstrasi.mp4) sebagai pembanding UI dan perpindahan fitur. Saya memeriksa frame video, waktu dan teks takarir, metadata audio/video, serta source gerak yang tersedia. Audio referensi didekode. Takarir menunjukkan sekitar 94 kata per menit selama teks Cerita Budi tampil, dan sekitar 113 untuk demonstrasi. Versi ini memakai 342 kata dalam 38 takarir, dengan sekitar 144 kata per menit selama takarir tampil dan jeda antarkalimat serta antaradegan.

| Aspek | Temuan dari referensi workspace | Penerapan dalam video |
| --- | --- | --- |
| Pembukaan dan ritme | Cerita Budi memakai bunyi HP dan pengingat kontrol sebagai pemicu. Demonstrasi membuka dengan sambutan dan tujuan proyek. Potongan kalimat memiliki cukup waktu untuk membaca. | Ketidaknyamanan Budi terlihat lebih dulu. Tiga pertanyaan pendek dan reaksi Budi mengantar penonton sebelum portal muncul. |
| Ekspresi dan proporsi | Karakter referensi berkepala besar dengan bentuk tubuh dan mulut sederhana. Perubahan ekspresi terutama lewat mulut, posisi badan, dan telepon. | Siluet konsisten, mata bergerak dan berkedip, alis serta mulut punya ekspresi, dan gesture bisa diatur per adegan. |
| Outline dan palet | Figur referensi memakai blok warna tanpa garis tebal merata. Panel berwarna putih tulang, hijau gelap, dan mint. | Karakter dan properti baru memakai outline navy tebal membulat. Latar hangat memakai krem, terakota, kayu, dan aksen teal. |
| Gerak dan kamera | Gerak karakter referensi berupa ayunan pendek dalam panel. Mayoritas tampilan UI ditahan cukup lama. | Latar ruang tamu dibuka lebar, kamera mendekat saat Budi bereaksi, dan pergantian shot memakai potongan serta pudar singkat. Pointer mengarahkan perhatian dalam shot aplikasi. |
| Visual, narasi, takarir | Teks narasi, judul, dan UI mengulas tindakan yang sama. Takarir ada di area bawah dengan bidang kontras gelap. | Takarir maksimal dua baris mengikuti waktu rekaman frasa. Ruang bawah disisihkan untuk teks. Gambar dipotong saat tindakan yang disebut narator berganti. |

## Keadaan aplikasi yang diperiksa

Pembacaan dilakukan pada source yang ada di checkout, termasuk perubahan lokal. Perekaman ulang memakai halaman desktop aktual pada aplikasi Flask dengan SQLite demo terisolasi. Preferensi pop-up akun demo dimatikan untuk menjaga area UI tetap terbaca. Tidak ada perubahan produksi pada kode aplikasi atau data pengguna.

| Fitur | Verifikasi dan penggunaan di video |
| --- | --- |
| Registrasi dan login | Route dan formulir registrasi tersedia. Screenshot registrasi disimpan. Login akun warga dan petugas dijalankan. Cerita memakai akun Budi yang sudah terdaftar. |
| Profil, kartu, dan keluarga | Halaman profil, kartu digital, dan keluarga diperiksa dan direkam dari akun yang sama. Identitas berasal dari data demo. |
| Pencarian dan peta fasilitas | Source memiliki input nama/wilayah, filter, izin lokasi, pencarian Mapbox, koordinat penanda, dan detail fasilitas. Peta dan penanda ditampilkan dari [rekaman uji yang tersedia](../video/media/map.mp4). Screenshot detail memakai katalog demo saat ini. Layanan Mapbox langsung tidak dipanggil ulang pada produksi video. |
| Pengajuan dan riwayat | Browser mengirim formulir dengan penerima diri sendiri, fasilitas, layanan umum, tanggal, dan sesi demo. Nomor pengajuan dan perubahan status direkam pada pengajuan yang sama. |
| Dasbor petugas | Petugas membuka pengajuan yang dibuat, memverifikasi data dan menetapkan jadwal. Warga melihat status terjadwal lewat riwayat. |
| Iuran dan kuitansi | Browser membuka tagihan, memilih metode pada form simulasi, menyetujui simulasi, dan membuka bukti bayar dari transaksi yang baru dicatat. |
| Pengaduan | Browser membuat satu tiket. Petugas memproses dan mengisi tanggapan. Browser warga membuka kembali tiket yang sama. |
| Asisten | Dua pertanyaan navigasi, jawaban, dan riwayat percakapan diperiksa dalam browser. Perekaman memakai jawaban panduan lokal. Provider AI eksternal bergantung pada konfigurasi yang sesuai dan tidak dipanggil dalam produksi ini. |
| Scan obat | Endpoint OCR, koreksi, dan konfirmasi tersedia pada backend. Tes endpoint termasuk OCR lokal lulus. Template chat aktif tidak memiliki kontrol unggah atau konfirmasi, sehingga video memperagakan pertanyaan dan riwayat percakapan asisten. |
| Notifikasi web | Route kotak masuk dan preferensi tersedia di checkout. Video mengikuti jalur status melalui riwayat pengajuan. Cerita dan visual tidak menjanjikan perubahan antrean fisik atau layanan langsung. |

Pengujian aplikasi yang terkait menghasilkan **130 tes lulus**, mencakup akun, layanan, administrasi, asisten, sesi kunjungan, dan endpoint OCR. Browser rekaman memverifikasi perjalanan demo dengan transaksi baru di SQLite.

## Sumber dan lisensi

| Aset atau alat | Sumber dan ketentuan |
| --- | --- |
| Budi, karakter pendukung, latar, properti, musik, dan efek | Dibuat untuk proyek video ini. Ilustrasi berupa SVG yang bisa diedit. Audio musik dan efek disintesis lokal sebagai aset produksi. |
| Logo, tangkapan antarmuka, dan gambar di beranda | Aset yang sudah ada di proyek SehatWarga. Logo disalin dari `frontend/static/images/sehatwarga-logo.svg`. Screenshot menampilkan halaman proyek dengan data demo. |
| Peta pada detik 43–58 | Diambil dari `video/media/map.mp4` pada 1,0 dan 4,5 detik. Atribusi pada layar mempertahankan logo Mapbox dan kredit © Mapbox © OpenStreetMap. [Panduan atribusi Mapbox](https://docs.mapbox.com/help/dive-deeper/attribution/), [OpenStreetMap](https://www.openstreetmap.org/copyright). |
| Plus Jakarta Sans | Tokotype, SIL Open Font License 1.1. [Teks lisensi](public/fonts/Plus-Jakarta-Sans-OFL.txt). |
| Noto Serif Bold | Noto Project Authors, SIL Open Font License 1.1. [Teks lisensi](public/fonts/Noto-OFL.txt). |
| Suara narator | Pocket TTS Indonesian oleh anak10thn, CC BY 4.0. Model dijalankan lokal dengan sampel referensi pria dari Mozilla Common Voice 22.0, CC0, yang disertakan pengembang model untuk penggunaan ulang. Narasi disintesis per frasa, dipilih berdasarkan durasi dan kelengkapan keluaran, lalu diberi jeda, penyesuaian tempo dan level, serta dicampur lokal. Adapter ONNX mengikuti protokol Laras TTS, MIT. [Model](https://huggingface.co/anak10thn/pocket-tts-indonesian), [sampel suara CC0](https://huggingface.co/anak10thn/pocket-tts-indonesian/tree/main/voices), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [lisensi adapter](scripts/Laras-MIT.txt). |
| Produksi dan encoding | Remotion 4.0.546, React, Chrome Headless Shell, dan FFmpeg. Render dijalankan lokal untuk tugas akademik dengan jalur lisensi gratis Remotion. [Lisensi Remotion](https://www.remotion.dev/docs/license/faq), [panduan render](https://www.remotion.dev/docs/cli/render), [lisensi FFmpeg](https://ffmpeg.org/legal.html). |

Biaya produksi layanan **Rp0**. Uji lokal pada versi awal menemukan masalah artikulasi beberapa frasa. Mesin narasi diganti pada produksi akhir, dengan sampel pembanding untuk pembuka, pengaturan jeda, dan penyesuaian tempo per frasa. Suara final tetap merupakan TTS.

## Pemeriksaan master 1080p

FFprobe memverifikasi 5.100 frame pada 30 fps, resolusi 1920 × 1080, H.264 dengan format warna YUV 4:2:0, dan audio AAC stereo 48 kHz. Durasi kedua trek tepat 170 detik. Seluruh frame dan audio didekode sampai akhir. Pemindaian frame tidak menemukan interval hitam. Tingkat audio terukur −18,8 LUFS dengan puncak −2,7 dBTP. Seluruh 38 cue diperiksa terhadap energi suara pada WAV adegan, dan sampel frame dari setiap bagian diperiksa untuk komposisi, keterbacaan, dan posisi takarir.
