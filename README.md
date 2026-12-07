# POS Warung Wongkito

Aplikasi kasir (Point of Sale) dan website untuk **Warung Wongkito – Pempek Palembang Premium Asli Tenggiri**.
Isinya landing page untuk pelanggan, halaman kasir untuk transaksi harian, dan dashboard admin untuk produk, stok, laporan, dan pengguna.

Dibangun dengan **Next.js 14 (App Router)**, **Prisma**, **MySQL**, dan **NextAuth**.

---

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Kebutuhan](#kebutuhan)
- [Instalasi](#instalasi)
- [Akun Default](#akun-default)
- [Perintah yang Sering Dipakai](#perintah-yang-sering-dipakai)
- [Struktur Folder](#struktur-folder)
- [Hak Akses & API](#hak-akses--api)
- [Tampilan & Branding](#tampilan--branding)
- [Deploy ke Production](#deploy-ke-production)
- [Troubleshooting](#troubleshooting)

---

## Fitur

**Landing page (`/`)**
- Profil usaha, menu pempek, info halal, alamat, dan tombol pesan via WhatsApp
- Navigasi scroll halus ke setiap bagian

**Kasir (`/cashier`) – role KASIR & ADMIN**
- Daftar produk dengan pencarian, filter kategori, dan pagination
- Keranjang belanja dengan pengecekan stok
- Pembayaran tunai (hitung kembalian otomatis), kartu debit, dan kartu kredit
- Struk siap cetak
- QRIS: _masih dalam pengembangan_

**Dashboard admin (`/dashboard`) – role ADMIN**
- Ringkasan pendapatan, jumlah transaksi, grafik penjualan 7 hari, dan produk terlaris
- Kelola produk (termasuk upload gambar), kategori, dan pengguna
- Riwayat transaksi dengan filter dan detail pesanan
- Laporan penjualan dan profit, ekspor ke **Excel** dan **PDF**
- Log stok (masuk, keluar, penyesuaian), ekspor ke **Excel**

Semua harga ditampilkan dalam format Rupiah, contoh `Rp 15.000`.

---

## Teknologi

| Bagian | Teknologi |
|---|---|
| Framework | Next.js 14 (App Router), React 18, TypeScript |
| Database | MySQL + Prisma ORM 5 |
| Login | NextAuth v4 (username & password, session JWT) |
| Tampilan | Tailwind CSS, Framer Motion, Lucide Icons, Recharts |
| Upload gambar | UploadThing |
| Laporan | jsPDF + jspdf-autotable (PDF), SheetJS via CDN (Excel) |

---

## Kebutuhan

- **Node.js 18.17 atau lebih baru** (disarankan versi LTS terbaru)
- **MySQL 8** (atau MariaDB yang kompatibel), misalnya lewat XAMPP / Laragon
- Akun **UploadThing** (gratis) jika ingin upload gambar produk

---

## Instalasi

### 1. Clone repository

```bash
git clone https://github.com/Midoryan01/POS-Master.git
cd POS-Master
```

### 2. Install dependency

```bash
npm install
```

Prisma Client otomatis di-generate setelah install.

### 3. Siapkan file `.env`

Salin contoh lalu isi nilainya:

```bash
cp .env.example .env
```

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | Ya | Koneksi MySQL, contoh `mysql://root:password@localhost:3306/db_pos` |
| `NEXTAUTH_SECRET` | Ya | Kunci rahasia session. Buat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `UPLOADTHING_TOKEN` | Untuk upload gambar | Ambil dari dashboard UploadThing |
| `NEXTAUTH_URL` | Saat production | Alamat publik aplikasi, contoh `https://pos.contoh.com` |

> File `.env` berisi rahasia dan sudah diabaikan oleh Git. Jangan di-commit.

### 4. Buat database

Buat database kosong di MySQL (contoh nama `db_pos`), lalu jalankan migrasi:

```bash
npx prisma migrate deploy
```

### 5. Isi data awal (seed)

```bash
npx prisma db seed
```

Seed membuat akun default, kategori dan menu pempek, stok awal, serta 2 transaksi contoh.
Harga di data seed **hanya contoh**. Sesuaikan lewat dashboard.

### 6. Jalankan aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

---

## Akun Default

Dibuat oleh seed:

| Role | Username | Password | Halaman setelah login |
|---|---|---|---|
| ADMIN | `admin` | `admin123` | `/dashboard` |
| KASIR | `kasir01` | `kasir123` | `/cashier` |
| KASIR | `kasir02` | `kasir123` | `/cashier` |

> ⚠️ **Segera ganti semua password default** lewat menu *Pengguna* di dashboard sebelum aplikasi dipakai sungguhan.

---

## Perintah yang Sering Dipakai

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan mode development |
| `npm run build` | Build untuk production (termasuk `prisma generate`) |
| `npm start` | Jalankan hasil build |
| `npx prisma studio` | Lihat dan edit isi database lewat browser |
| `npx prisma migrate dev --name <nama>` | Buat migrasi baru setelah mengubah `prisma/schema.prisma` |
| `npx prisma db seed` | Jalankan seed |
| `npx prisma migrate reset` | **Hapus semua data**, jalankan ulang migrasi, lalu seed |

> Di Windows, jika `prisma migrate reset` gagal karena file terkunci saat `npm run dev` berjalan, tambahkan `--skip-generate`.

---

## Struktur Folder

```
POS-Master/
├── app/
│   ├── page.tsx              # Landing page
│   ├── login/                # Halaman login
│   ├── cashier/              # Halaman kasir, pembayaran, struk
│   ├── dashboard/            # Dashboard admin (views & components)
│   ├── api/                  # REST API (route handlers)
│   ├── components/           # Komponen bersama
│   └── utils/                # formatRupiah, generator PDF
├── lib/
│   ├── auth.ts               # Konfigurasi NextAuth
│   ├── prisma.ts             # Prisma client
│   ├── requireRole.ts        # Pengecekan login & role untuk API
│   └── uploadthing*.ts       # Konfigurasi upload gambar
├── prisma/
│   ├── schema.prisma         # Skema database
│   ├── migrations/           # Riwayat migrasi
│   └── seed.ts               # Data awal
├── public/                   # Logo & foto produk
├── middleware.ts             # Proteksi halaman /dashboard & /cashier
└── tailwind.config.ts        # Warna brand
```

---

## Hak Akses & API

Halaman dilindungi oleh `middleware.ts`:
- `/dashboard` hanya untuk **ADMIN**
- `/cashier` untuk **ADMIN** dan **KASIR**

Semua endpoint API mewajibkan login. Request tanpa login dibalas `401`, role yang tidak sesuai dibalas `403`.
ID kasir dan user pencatat stok selalu diambil dari session login, bukan dari data yang dikirim browser.

| Endpoint | Method | Akses |
|---|---|---|
| `/api/products` | GET | Admin, Kasir |
| `/api/products` | POST | Admin |
| `/api/products/[id]` | GET | Admin, Kasir |
| `/api/products/[id]` | PATCH, DELETE | Admin |
| `/api/products/image/[id]` | GET | Admin, Kasir |
| `/api/products/image/[id]` | POST | Admin |
| `/api/category` | GET | Admin, Kasir |
| `/api/category` | POST | Admin |
| `/api/category/[id]` | GET | Admin, Kasir |
| `/api/category/[id]` | PATCH, DELETE | Admin |
| `/api/orders` | GET | Admin |
| `/api/orders` | POST (buat transaksi) | Admin, Kasir |
| `/api/orders/[id]` | GET, PATCH, DELETE | Admin |
| `/api/ordersItems`, `/api/ordersItems/[id]` | semua | Admin |
| `/api/stocklog`, `/api/stocklog/[id]` | semua | Admin |
| `/api/users`, `/api/users/[id]` | semua | Admin |
| `/api/dashboard/summary` | GET | Admin |
| `/api/uploadthing` | GET, POST | Admin (dicek di file router UploadThing) |
| `/api/auth/*` | – | Login / logout NextAuth |

`GET /api/products` mendukung query `page`, `limit` (maks. 1000), `search`, `categoryId`, `sortBy`, dan `order` (`asc`/`desc`).

---

## Tampilan & Branding

Warna diambil dari logo Warung Wongkito dan didefinisikan di `tailwind.config.ts`:

| Nama | Dipakai untuk | Warna utama |
|---|---|---|
| `navy` | Aksen utama landing page, login, dan dashboard | `navy-900` = `#1d3f64` |
| `brand` | Aksen halaman kasir (merah logo) | `brand-600` = `#d32f2f` |

Format harga ada di satu tempat, `app/utils/formatRupiah.ts`. Ubah file itu jika ingin mengganti gaya penulisan harga.

Gambar landing page dan produk contoh ada di folder `public/`.

---

## Deploy ke Production

1. Siapkan database MySQL yang bisa diakses dari server.
2. Isi semua variabel di `.env`, termasuk `NEXTAUTH_URL` dengan alamat publik (HTTPS).
3. Jalankan:
   ```bash
   npm install
   npx prisma migrate deploy
   npm run build
   npm start
   ```
4. Jalankan `npx prisma db seed` **hanya sekali** di database baru, lalu segera ganti password akun default.
5. Tambahkan domain production di pengaturan aplikasi UploadThing jika upload gambar dipakai.

---

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Dashboard menampilkan banner "Sebagian data gagal dimuat" | Biasanya sementara saat dev server compile ulang, dan akan hilang sendiri. Jika terus muncul, logout lalu login ulang. |
| Setelah `prisma migrate reset`, data di dashboard aneh atau kosong | Logout lalu login ulang, karena session lama dibuat sebelum database direset. |
| `EPERM` / file terkunci saat menjalankan Prisma di Windows | Hentikan `npm run dev`, atau tambahkan `--skip-generate`. |
| Ekspor Excel gagal | Library Excel dimuat dari CDN, jadi pastikan ada koneksi internet. |
| Upload gambar gagal | Cek `UPLOADTHING_TOKEN` dan pastikan login sebagai ADMIN. Ukuran maks. 2 MB (JPG, PNG, WEBP). |
| Muncul kursor ketik saat mengklik teks di mana saja | Fitur *Caret Browsing* di browser sedang aktif. Tekan **F7** untuk mematikannya. |
