# Diagram Sistem POS Warung Wongkito

Semua diagram ditulis sebagai kode **PlantUML** dan disusun dari kode aplikasi sebenarnya
(`prisma/schema.prisma`, API, dan halaman kasir/dashboard).
Kalau aplikasinya berubah, cukup edit teksnya lalu render ulang, tanpa menggambar dari awal.

| File | Diagram | Biasanya dipakai di laporan untuk |
|---|---|---|
| `01-use-case.puml` | Use Case Diagram | Analisis kebutuhan: siapa aktornya dan apa yang bisa dilakukan |
| `02-erd.puml` | ERD (notasi Chen) | Rancangan basis data konseptual |
| `03-lrs.puml` | LRS (Logical Record Structure) | Rancangan tabel: kolom, tipe data, PK/FK, relasi |
| `04-class-diagram.puml` | Class Diagram (UML) | Struktur kelas/objek sistem |
| `05-activity-transaksi.puml` | Activity Diagram (UML) | Alur proses transaksi penjualan |
| `06-sequence-pembayaran.puml` | Sequence Diagram (UML) | Urutan interaksi saat pembayaran |

---

## Cara paling gampang: render online

1. Buka **https://www.plantuml.com/plantuml/uml/**
2. Hapus contoh yang ada, lalu **copy-paste seluruh isi** salah satu file `.puml`, dari `@start...` sampai `@end...`.
3. Gambar langsung muncul di bawahnya. Klik link **PNG** atau **SVG** untuk mengunduh.
4. Ulangi untuk file lainnya.

> Pakai situs resmi di atas untuk ERD (`02-erd.puml`), karena notasi Chen (`@startchen`) butuh PlantUML versi terbaru.
> Situs lain seperti planttext.com bisa dipakai untuk diagram selain ERD.
>
> SVG tetap tajam saat diperbesar di Word. PNG lebih gampang ditempel.

## Alternatif: langsung di VS Code

1. Install extension **PlantUML** (oleh *jebbs*).
2. Buka salah satu file `.puml`, lalu tekan **Alt + D** untuk preview.
3. Untuk menyimpan gambar: klik kanan di editor → **Export Current Diagram** → pilih PNG/SVG.

Kalau preview error karena Graphviz belum terpasang, buka Settings, cari `plantuml.render`, lalu ubah ke **PlantUMLServer**.

---

## Penjelasan singkat tiap diagram

### 1. Use Case
- **Aktor:** Pengunjung (website), Kasir, dan Admin.
- **Admin mewarisi semua use case Kasir** (garis panah segitiga), karena admin juga bisa membuka halaman kasir.
- `<<include>>`: *Memproses Pembayaran* selalu melibatkan *Mengelola Keranjang*.
- `<<extend>>`: *Mencetak Struk* dan *Ekspor Laporan* bersifat opsional.

### 2. ERD (Chen)
Empat entitas utama: **PENGGUNA, KATEGORI, PRODUK, TRANSAKSI**.

| Relasi | Kardinalitas | Arti |
|---|---|---|
| PENGGUNA – MELAYANI – TRANSAKSI | 1 : N | Satu kasir melayani banyak transaksi |
| KATEGORI – MENGELOMPOKKAN – PRODUK | 1 : N | Satu kategori berisi banyak produk |
| TRANSAKSI – BERISI – PRODUK | M : N | Satu transaksi berisi banyak produk, satu produk bisa ada di banyak transaksi |
| PENGGUNA – MENCATAT_STOK – PRODUK | M : N | Pengguna mencatat perubahan stok produk |

Relasi **M:N** punya atribut sendiri, dan di LRS keduanya menjadi tabel tersendiri:
- **BERISI** → tabel `OrderItem` (jumlah, harga, subtotal)
- **MENCATAT_STOK** → tabel `StockLog` (jumlah, tipe, catatan)

### 3. LRS
Transformasi ERD ke tabel database sebenarnya.

| Entitas / Relasi di ERD | Tabel di LRS |
|---|---|
| PENGGUNA | `User` |
| KATEGORI | `Category` |
| PRODUK | `Product` |
| TRANSAKSI | `Order` |
| BERISI | `OrderItem` |
| MENCATAT_STOK | `StockLog` |

Tanda `*` artinya Primary Key, dan tanda `#` artinya Foreign Key. Garis relasinya memakai notasi *crow's foot*,
jadi LRS ini bisa sekaligus dipakai sebagai "ERD versi crow's foot" kalau dosen meminta notasi itu.

### 4. Class Diagram
Enam kelas sesuai tabel, beserta atribut dan operasinya (tambah, ubah, hapus, hitung total, dll.),
ditambah dua enum: `OrderStatus` dan `StockLogType`.
Hubungan `Order` ke `OrderItem` memakai **komposisi** (belah ketupat hitam), karena detail item tidak bisa ada tanpa transaksinya.

### 5. Activity Diagram – Transaksi Penjualan
Alur dari kasir login, memilih produk (dengan cek stok), memilih metode bayar, sampai sistem menyimpan transaksi,
mengurangi stok, dan menampilkan struk. Diagram dibagi jalur (*swimlane*) **Kasir** dan **Sistem**.

### 6. Sequence Diagram – Pembayaran
Urutan pesan antara Kasir → Halaman Pembayaran → API → Auth → Database,
termasuk cabang gagal (belum login, stok tidak cukup) dan transaksi database (commit/rollback).

---

## Tips untuk laporan

- Beri nomor dan judul di bawah gambar, misalnya *Gambar 3.1 Use Case Diagram Sistem POS Warung Wongkito*.
- Lengkapi use case dengan **skenario/deskripsi use case** (aktor, kondisi awal, alur utama, alur alternatif) dalam bentuk tabel.
- Kalau dosen minta **activity diagram untuk setiap use case**, salin `05-activity-transaksi.puml` sebagai pola,
  lalu ubah langkahnya (misalnya login, kelola produk, kelola pengguna).
- Kalau isi database berubah (`prisma/schema.prisma`), perbarui juga `02-erd.puml`, `03-lrs.puml`, dan `04-class-diagram.puml`.
