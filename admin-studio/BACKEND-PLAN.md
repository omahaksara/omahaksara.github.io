# Admin Studio — rencana backend aman

## Status sekarang

`index.html` adalah prototipe penyusun draft yang berjalan di browser. Ia dapat membaca registry tema aktif, menampilkan pratinjau tema demo, mengompres gambar, memilih musik berlisensi untuk pelanggan, dan mengekspor JSON/media. Draft formulir disimpan pada browser lokal.

Halaman GitHub Pages bersifat publik. **Jangan menambahkan password, token GitHub, atau kredensial Google ke JavaScript, HTML publik, maupun localStorage.** Mode lokal bukan login admin dan belum mengunggah atau menerbitkan undangan.

## Arsitektur produksi yang disarankan

1. Pertahankan katalog GitHub Pages sebagai etalase publik.
2. Buat **proyek Google Apps Script admin yang terpisah** dari `invitation/backend/Code.gs`. Jangan menambahkan fungsi admin ke deployment RSVP/buku tamu produksi.
3. Sajikan panel admin melalui Apps Script HTML Service dan panggil server dengan `google.script.run`. Ini menghindari ketergantungan pada CORS lintas domain Apps Script.
4. Batasi deployment ke akun Google pemilik/admin saja. Login akun Google lebih aman daripada password bersama yang diperiksa oleh JavaScript.
5. Simpan token GitHub hanya pada Script Properties proyek admin. Gunakan fine-grained token yang dibatasi ke satu repositori `omahaksara/invitation` dan izin Contents minimum yang diperlukan.
6. Server admin memvalidasi seluruh payload, slug, tema aktif, skema V2, ukuran/jenis file, serta path sebelum menulis ke GitHub.

## Alur data

- Buat slug unik; tolak `demo-katalog`, slug invalid, dan slug klien yang sudah ada.
- Simpan gambar terkompresi ke `clients/<slug>/assets/`.
- Simpan musik upload ke folder aset klien; musik katalog menggunakan path resmi dari `assets/music/library/manifest.json` hanya jika `customerUse: true` dan lisensinya terkonfirmasi.
- Susun `data.json` dengan `schemaVersion: 2`, tema dari registry aktif, status awal `draft`, dan path relatif yang benar.
- Jalankan validasi data dan referensi aset sebelum status dapat diubah menjadi `published`.
- Untuk publikasi, siapkan perubahan pada branch khusus klien dan buat Pull Request. Merge hanya setelah pemeriksaan tema, aset, URL, RSVP, buku tamu, dan tampilan selesai.

## Pengamanan wajib

- Jangan mengubah atau mengganti `backend/Code.gs` yang melayani RSVP dan buku tamu.
- Jangan pernah mengubah data klien lama tanpa menampilkan diff dan meminta konfirmasi eksplisit.
- Jangan menimpa slug yang sudah ada; untuk revisi klien, baca versi sekarang dan tampilkan perbedaan.
- Upload media harus dibatasi ukuran, MIME type, ekstensi, nama file aman, dan jumlah file.
- Tolak path traversal, nama file duplikat tanpa konfirmasi, serta payload yang melebihi batas.
- Jangan menaruh endpoint privat, token, kata sandi, atau isi spreadsheet di JSON undangan.
- Catat siapa melakukan tindakan, slug, waktu, dan commit SHA tanpa mencatat password/token.
- Sediakan backup dan cara rollback sebelum tombol publish diaktifkan.

## Kriteria selesai sebelum dipakai pelanggan

- Login diuji dari akun admin yang benar; akun lain ditolak.
- Upload banyak foto, kompresi, penamaan, dan path relatif diuji.
- JSON lolos `npm run test:static` pada repositori invitation.
- Seluruh tema aktif diuji dengan draft uji, bukan data klien nyata.
- Preview desktop/mobile lulus.
- RSVP dan buku tamu tetap menggunakan endpoint lama dan lulus tes pada lingkungan uji.
- Publish dan rollback diuji pada slug uji terisolasi.
