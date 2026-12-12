# POS Warung Wongkito

Aplikasi **Point of Sale (kasir)** berbasis web untuk **Warung Wongkito – Pempek Palembang Asli Tenggiri**.
Aplikasi terdiri dari tiga bagian utama:

| Bagian | Alamat | Pengguna | Fungsi |
|---|---|---|---|
| 🌐 **Landing page** | `/` | Pengunjung umum | Profil usaha, menu, dan pemesanan via WhatsApp |
| 🛒 **Kasir** | `/cashier` | Kasir & Admin | Transaksi penjualan harian, pembayaran Tunai/QRIS, dan cetak struk |
| 📊 **Dashboard** | `/dashboard` | Admin | Kelola produk, kategori, stok, pengguna, serta laporan penjualan |

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

---

## Daftar Isi

1. [Mulai Cepat](#1-mulai-cepat)
2. [Fitur & Tampilan Halaman](#2-fitur--tampilan-halaman)
3. [Alur Transaksi](#3-alur-transaksi)
4. [Pembayaran QRIS](#4-pembayaran-qris)
5. [Teknologi](#5-teknologi)
6. [Struktur Folder](#6-struktur-folder)
7. [Database](#7-database)
8. [Hak Akses](#8-hak-akses)
9. [Dokumentasi API](#9-dokumentasi-api)
10. [Instalasi Lengkap](#10-instalasi-lengkap)
11. [Deploy ke Production](#11-deploy-ke-production)
12. [Troubleshooting](#12-troubleshooting)
13. [Dokumentasi Tambahan](#13-dokumentasi-tambahan)

---

## 1. Mulai Cepat

Kebutuhan: **Node.js 18.17+** dan **MySQL 8** (misalnya lewat XAMPP atau Laragon).

```bash
git clone https://github.com/Midoryan01/POS-Master.git
cd POS-Master
npm install                 # install dependency + generate Prisma Client
cp .env.example .env        # lalu isi DATABASE_URL dan NEXTAUTH_SECRET
npx prisma migrate deploy   # buat tabel di database
npx prisma db seed          # isi akun default, produk, dan data contoh
npm run dev                 # buka http://localhost:3000
```

**Akun default** (dibuat oleh seed):

| Role | Username | Password | Diarahkan ke |
|---|---|---|---|
| ADMIN | `admin` | `admin123` | `/dashboard` |
| KASIR | `kasir01` | `kasir123` | `/cashier` |
| KASIR | `kasir02` | `kasir123` | `/cashier` |

> ⚠️ Ganti semua password default melalui menu **Pengguna** di dashboard sebelum aplikasi dipakai sungguhan.

Panduan lengkap ada di [Instalasi Lengkap](#10-instalasi-lengkap).

---

## 2. Fitur & Tampilan Halaman

### Peta halaman

```mermaid
flowchart LR
    A["/ <br/> Landing page"] -->|Login| B["/login"]
    B -->|role ADMIN| D["/dashboard"]
    B -->|role KASIR| C["/cashier"]
    C -->|Bayar| P["/cashier/payment"]
    P -->|Berhasil| S["Struk & Transaksi Baru"]
    S --> C
    D -.->|tombol Buka Kasir| C
    C -.->|tombol Dashboard, khusus Admin| D
```

### 🌐 Landing Page — `/`

Halaman publik, tidak perlu login.

| Bagian | Isi |
|---|---|
| Header | Logo, menu navigasi (Menu, Tentang Kami, Kontak) dengan scroll halus |
| Hero | Foto produk dan tombol ajakan melihat menu |
| Menu (`#produk`) | Daftar menu pempek |
| Tentang Kami (`#tentang-kami`) | Profil usaha |
| Kontak (`#kontak`) | Alamat dan tombol pesan via **WhatsApp** |

### 🔐 Login — `/login`

- Login memakai **username dan password**.
- Setelah berhasil, pengguna diarahkan sesuai role: **ADMIN** ke `/dashboard`, **KASIR** ke `/cashier`.
- Akun yang **dinonaktifkan** tidak bisa login.
- Pengguna yang sudah login dan membuka `/login` akan langsung diarahkan ke halamannya.

### 🛒 Kasir — `/cashier`

| Area | Fungsi |
|---|---|
| Header | Nama kasir, tombol **Dashboard** (khusus Admin), dan tombol **Logout** |
| Filter | Pencarian nama produk dan filter kategori |
| Grid produk | 16 produk per halaman. Warna label stok: hijau untuk > 10, oranye untuk 1–10, merah untuk habis. Tombol **Tambah** nonaktif bila stok habis. |
| Keranjang | Tambah/kurangi jumlah (tidak bisa melebihi stok), total belanja, tombol **Bayar** |

### 💳 Pembayaran — `/cashier/payment`

| Area | Fungsi |
|---|---|
| Nama pelanggan | Opsional. Jika kosong, dicatat sebagai `PELANGGAN`. |
| Metode **CASH** | Input uang diterima, kembalian dihitung otomatis, tombol bayar terkunci bila uang kurang |
| Metode **QRIS** | QR dengan **nominal otomatis** sesuai total belanja, ditambah checkbox konfirmasi kasir (lihat [Pembayaran QRIS](#4-pembayaran-qris)) |
| Ringkasan pesanan | Daftar item, total, uang tunai, dan kembalian |
| Halaman sukses | Nomor order, tombol **Cetak Struk** (format printer thermal lebar 72 mm), dan **Transaksi Baru** |

### 📊 Dashboard Admin — `/dashboard`

Navigasi berada di sidebar kiri. Setiap menu adalah satu tampilan (*view*):

| Menu | File | Fitur |
|---|---|---|
| **Dashboard** | `views/DashboardView.tsx` | Kartu total pendapatan, total transaksi, dan produk terlaris. Grafik tren penjualan 7 hari dan grafik 5 produk terlaris. |
| **Produk** | `views/ProductManagementView.tsx` | Tambah/edit/hapus produk, upload gambar, pencarian (nama, SKU, kategori), sorting, dan pagination. SKU dibuat otomatis (`SKU-000001`). |
| **Kategori** | `views/CategoryManagementView.tsx` | Tambah/edit/hapus kategori. Kategori yang masih punya produk tidak bisa dihapus. |
| **Transaksi** | `views/TransactionView.tsx` | Riwayat transaksi dengan pencarian (no. order, pelanggan, kasir), filter status, filter tanggal, dan detail pesanan. |
| **Laporan Penjualan** | `views/SalesReportView.tsx` | Item terjual dari transaksi `COMPLETED`, total pendapatan & **profit**, filter tanggal, ekspor **PDF** dan **Excel**. |
| **Log Stok** | `views/StockLogView.tsx` | Riwayat stok masuk/keluar dengan filter (kata kunci, tanggal, arah, jenis log), edit catatan, hapus log (stok otomatis dikembalikan), ekspor **Excel**. |
| **Pengguna** | `views/UserManagementView.tsx` | Tambah/edit/hapus pengguna, filter role & status aktif. |

Aturan penting di dashboard:

- **Mengubah stok** lewat form edit produk otomatis tercatat di Log Stok sebagai `ADJUSTMENT`.
- Produk yang **sudah pernah terjual** tidak bisa dihapus, agar riwayat transaksi tetap utuh.
- Pengguna yang **sudah punya riwayat** transaksi atau stok tidak bisa dihapus. Nonaktifkan saja.
- Admin **tidak bisa** menghapus, menonaktifkan, atau menurunkan role akunnya sendiri.

---

## 3. Alur Transaksi

```mermaid
sequenceDiagram
    actor K as Kasir
    participant UI as Halaman Kasir
    participant API as POST /api/orders
    participant DB as Database (MySQL)

    K->>UI: Pilih produk ke keranjang
    K->>UI: Klik Bayar, pilih CASH / QRIS
    UI->>API: items, paymentMethod, amountPaid
    API->>API: Cek login & role (KASIR/ADMIN)
    API->>DB: Mulai transaksi database
    DB-->>API: Harga & stok terbaru tiap produk
    alt Stok kurang / uang kurang
        API-->>UI: Error, transaksi dibatalkan (rollback)
    else Valid
        API->>DB: Simpan Order (COMPLETED, ORD-00001)
        API->>DB: Simpan OrderItem (snapshot harga beli & jual)
        API->>DB: Kurangi stok + catat StockLog SALE
        API-->>UI: Data order
        UI-->>K: Halaman sukses & cetak struk
    end
```

Poin penting:

- **Total dihitung ulang di server** dari harga di database, bukan dari angka yang dikirim browser.
- **ID kasir diambil dari session login**, bukan dari data yang dikirim browser.
- Semua langkah berjalan dalam **satu transaksi database**. Jika satu langkah gagal, semuanya dibatalkan.
- Harga beli dan jual **disalin ke `OrderItem`**, sehingga laporan profit lama tidak berubah walaupun harga produk diubah.
- Isi keranjang disimpan sementara di `localStorage` browser (`frozenFoodCart`) saat berpindah ke halaman pembayaran.

---

## 4. Pembayaran QRIS

Aplikasi memakai **QRIS statis GoPay Merchant** milik toko, lalu mengubahnya menjadi **QRIS dengan nominal terkunci** sesuai total belanja. Fitur ini **tidak memerlukan payment gateway maupun biaya tambahan**.

```mermaid
flowchart LR
    A[QRIS statis toko] --> B[Ubah tag 01: 11 menjadi 12<br/>Sisipkan tag 54: nominal<br/>Hitung ulang CRC16]
    B --> C[QR tampil di layar kasir]
    C --> D[Pelanggan scan & bayar<br/>tanpa mengetik nominal]
    D --> E[Kasir cek GoPay Merchant<br/>lalu centang konfirmasi]
    E --> F[Transaksi tersimpan]
```

| Hal | Keterangan |
|---|---|
| Kode | [`lib/qris.ts`](lib/qris.ts) |
| Sumber QR | `QRIS_STATIC` di `lib/qris.ts`, hasil decode dari `public/QRIS WARUNG WONGKITO.jpg` |
| Yang diubah | Tag `01` (statis → dinamis), tag `54` (nominal), tag `63` (checksum CRC16-CCITT) |
| Yang tidak diubah | Data merchant (tag 26–51), sehingga dana tetap masuk ke akun GoPay Merchant toko |
| Konfirmasi | **Manual.** Tombol bayar baru aktif setelah kasir mencentang "pembayaran sudah masuk". |

**Mengganti QRIS toko:** scan gambar QRIS baru dengan aplikasi pemindai QR (misalnya Google Lens), salin teksnya, lalu ganti nilai `QRIS_STATIC` di `lib/qris.ts`.

> Konfirmasi otomatis hanya bisa dilakukan lewat payment gateway (misalnya Midtrans atau Xendit) yang mengirim notifikasi pembayaran ke server.

---

## 5. Teknologi

| Bagian | Teknologi |
|---|---|
| Framework | Next.js 14 (App Router), React 18, TypeScript |
| Database | MySQL + Prisma ORM 5 |
| Autentikasi | NextAuth v4 (username & password, session JWT, password di-hash dengan bcrypt) |
| Tampilan | Tailwind CSS, Framer Motion, Lucide Icons |
| Grafik | Recharts |
| QR Code | qrcode.react |
| Upload gambar | UploadThing (maks. 2 MB per gambar) |
| Laporan | jsPDF + jspdf-autotable (PDF), SheetJS dimuat via CDN (Excel) |

---

## 6. Struktur Folder

```
POS-Master/
├── app/                              # Halaman & API (Next.js App Router)
│   ├── page.tsx                      # Landing page (/)
│   ├── layout.tsx                    # Layout utama, font, metadata SEO
│   ├── providers.tsx                 # SessionProvider NextAuth
│   ├── globals.css                   # CSS global (Tailwind)
│   │
│   ├── login/
│   │   └── page.tsx                  # Halaman login (/login)
│   │
│   ├── cashier/                      # Aplikasi kasir (/cashier)
│   │   ├── page.tsx                  # Grid produk + keranjang
│   │   ├── payment/page.tsx          # Pembayaran CASH/QRIS + struk
│   │   ├── components/               # Header, FilterBar, ProductGrid, ProductCard,
│   │   │                             # CartSidebar, Pagination, LoadingSpinner
│   │   └── types.ts                  # Tipe data kasir (CartItem, TransactionDetails)
│   │
│   ├── dashboard/                    # Dashboard admin (/dashboard)
│   │   ├── page.tsx                  # Pengatur tampilan + pengambilan data
│   │   ├── views/                    # Satu file per menu sidebar
│   │   │   ├── DashboardView.tsx
│   │   │   ├── ProductManagementView.tsx
│   │   │   ├── CategoryManagementView.tsx
│   │   │   ├── TransactionView.tsx
│   │   │   ├── SalesReportView.tsx
│   │   │   ├── StockLogView.tsx
│   │   │   └── UserManagementView.tsx
│   │   ├── components/               # Sidebar, Header, modal form, tabel, pagination
│   │   └── types.ts                  # Tipe data dashboard
│   │
│   ├── api/                          # REST API (lihat bagian Dokumentasi API)
│   │   ├── auth/[...nextauth]/       # Login & logout
│   │   ├── products/                 # Produk & gambar produk
│   │   ├── category/                 # Kategori
│   │   ├── orders/                   # Transaksi
│   │   ├── ordersItems/              # Item transaksi
│   │   ├── stocklog/                 # Log stok
│   │   ├── users/                    # Pengguna
│   │   ├── dashboard/summary/        # Ringkasan dashboard
│   │   └── uploadthing/              # Endpoint upload gambar
│   │
│   ├── components/                   # Komponen bersama (ProductImage, Spinner)
│   └── utils/
│       ├── formatRupiah.ts           # Format harga "Rp 15.000"
│       └── pdfGenerator.ts           # Generator laporan PDF
│
├── lib/                              # Logika bersama sisi server
│   ├── auth.ts                       # Konfigurasi NextAuth
│   ├── prisma.ts                     # Prisma Client (singleton)
│   ├── requireRole.ts                # Cek login & role di setiap API
│   ├── userFields.ts                 # Field user yang aman dikirim (tanpa password)
│   ├── qris.ts                       # Generator QRIS dengan nominal
│   ├── uploadthing.ts                # Helper upload (client)
│   └── uploadthing-server.ts         # Upload & hapus gambar (server)
│
├── prisma/
│   ├── schema.prisma                 # Skema database
│   ├── migrations/                   # Riwayat migrasi
│   └── seed.ts                       # Data awal
│
├── public/                           # Logo, foto produk, gambar QRIS
├── types/                            # Tipe global & perluasan tipe NextAuth
├── docs/diagram/                     # Diagram UML (PlantUML)
├── middleware.ts                     # Proteksi halaman /dashboard & /cashier
├── tailwind.config.ts                # Warna brand (navy & brand)
├── .env.example                      # Contoh konfigurasi environment
└── dokumen.md                        # Catatan evaluasi & rencana pengembangan
```

---

## 7. Database

### Relasi tabel

```mermaid
erDiagram
    User ||--o{ Order : "melayani"
    User ||--o{ StockLog : "mencatat"
    Category |o--o{ Product : "mengelompokkan"
    Product ||--o{ OrderItem : "dijual di"
    Product ||--o{ StockLog : "punya riwayat"
    Order ||--|{ OrderItem : "berisi"

    User {
        int id PK
        string username UK
        string password "hash bcrypt"
        string fullName
        string role "ADMIN / KASIR"
        boolean isActive
    }
    Category {
        int id PK
        string name UK
        string description
    }
    Product {
        int id PK
        string name
        string sku UK
        decimal buyPrice
        decimal sellPrice
        int stock
        datetime expiryDate
        string imageUrl
        int categoryId FK
    }
    Order {
        int id PK
        string orderNumber UK "ORD-00001"
        string customerName
        int cashierId FK
        enum status "PENDING / COMPLETED / CANCELLED"
        decimal totalAmount
        decimal amountPaid
        decimal changeAmount
        string paymentMethod "CASH / QRIS"
    }
    OrderItem {
        int id PK
        int orderId FK
        int productId FK
        int quantity
        decimal buyPrice "snapshot"
        decimal sellPrice "snapshot"
        decimal subtotal
    }
    StockLog {
        int id PK
        int productId FK
        int userId FK
        int quantity "+ masuk / - keluar"
        enum type
        decimal buyPrice
        string notes
    }
```

### Jenis log stok (`StockLogType`)

| Jenis | Kapan tercatat |
|---|---|
| `PURCHASE` | Stok awal produk baru, atau barang masuk (restock) |
| `SALE` | Otomatis setiap transaksi penjualan |
| `ADJUSTMENT` | Stok diubah dari form produk, transaksi dibatalkan atau dihapus, atau log stok dihapus |
| `SPOILAGE`, `RETURN_CUSTOMER`, `RETURN_SUPPLIER` | Sudah tersedia di skema, tetapi belum dipakai di aplikasi |

---

## 8. Hak Akses

| Halaman | Belum login | KASIR | ADMIN |
|---|---|---|---|
| `/` Landing page | ✅ | ✅ | ✅ |
| `/login` | ✅ | ↪ ke `/cashier` | ↪ ke `/dashboard` |
| `/cashier` | ↪ ke `/login` | ✅ | ✅ |
| `/dashboard` | ↪ ke `/login` | ↪ ke `/` | ✅ |

Halaman dilindungi oleh [`middleware.ts`](middleware.ts). Setiap endpoint API juga memeriksa login dan role sendiri melalui [`lib/requireRole.ts`](lib/requireRole.ts).

---

## 9. Dokumentasi API

### Aturan umum

| Hal | Keterangan |
|---|---|
| Base URL | `http://localhost:3000/api` |
| Autentikasi | Cookie session NextAuth. API dipanggil dari browser yang sudah login. |
| Format | JSON (kecuali upload gambar, yang memakai `multipart/form-data`) |
| `401` | Belum login, atau session tidak valid |
| `403` | Sudah login, tetapi role tidak diizinkan |
| Format error | `{ "message": "..." }` dan/atau `{ "error": "..." }` |

### Ringkasan endpoint

| Endpoint | Method | Akses | Fungsi |
|---|---|---|---|
| `/api/auth/*` | – | Publik | Login & logout (NextAuth) |
| `/api/products` | GET | Admin, Kasir | Daftar produk (pagination, pencarian, filter, sorting) |
| `/api/products` | POST | Admin | Tambah produk |
| `/api/products/[id]` | GET | Admin, Kasir | Detail produk |
| `/api/products/[id]` | PATCH | Admin | Ubah produk (perubahan stok tercatat di log) |
| `/api/products/[id]` | DELETE | Admin | Hapus produk (ditolak bila sudah pernah terjual) |
| `/api/products/image/[id]` | GET | Admin, Kasir | URL gambar produk |
| `/api/products/image/[id]` | POST | Admin | Upload/ganti gambar produk |
| `/api/category` | GET | Admin, Kasir | Daftar kategori |
| `/api/category` | POST | Admin | Tambah kategori |
| `/api/category/[id]` | GET | Admin, Kasir | Detail kategori + produknya |
| `/api/category/[id]` | PATCH, DELETE | Admin | Ubah / hapus kategori |
| `/api/orders` | GET | Admin | Semua transaksi beserta item dan kasir |
| `/api/orders` | POST | Admin, Kasir | **Buat transaksi penjualan** |
| `/api/orders/[id]` | GET | Admin | Detail transaksi |
| `/api/orders/[id]` | PATCH | Admin | Ubah transaksi. Status → `CANCELLED` mengembalikan stok. |
| `/api/orders/[id]` | DELETE | Admin | Hapus transaksi. Stok dikembalikan bila `COMPLETED`. |
| `/api/ordersItems`, `/api/ordersItems/[id]` | GET, POST, PATCH, DELETE | Admin | Kelola item transaksi |
| `/api/stocklog` | GET | Admin | Semua log stok |
| `/api/stocklog` | POST | Admin | Catat stok masuk/keluar |
| `/api/stocklog/[id]` | GET | Admin | Detail log stok |
| `/api/stocklog/[id]` | PATCH | Admin | Ubah catatan (hanya `notes`) |
| `/api/stocklog/[id]` | DELETE | Admin | Hapus log dan kembalikan stok |
| `/api/users` | GET, POST | Admin | Daftar / tambah pengguna |
| `/api/users/[id]` | GET, PATCH, DELETE | Admin | Detail / ubah / hapus pengguna |
| `/api/dashboard/summary` | GET | Admin | Data ringkasan dashboard |
| `/api/uploadthing` | GET, POST | Admin | Endpoint upload gambar UploadThing |

### Contoh request & response

<details>
<summary><b>GET /api/products</b>: daftar produk</summary>

Query parameter (semua opsional):

| Parameter | Default | Keterangan |
|---|---|---|
| `page` | `1` | Halaman |
| `limit` | `10` | Jumlah per halaman (maks. `1000`) |
| `search` | – | Cari berdasarkan nama produk |
| `categoryId` | – | Filter kategori |
| `sortBy` | `createdAt` | `createdAt`, `name`, `sellPrice`, `buyPrice`, `stock`, `expiryDate`, `sku` |
| `order` | `desc` | `asc` atau `desc` |

Contoh: `GET /api/products?page=1&limit=16&search=kapal&categoryId=1`

```json
{
  "data": [
    {
      "id": 2,
      "name": "Pempek Kapal Selam isi 2",
      "sku": "PMP-PKT-KAPAL-001",
      "buyPrice": "35000",
      "sellPrice": "50000",
      "stock": 50,
      "imageUrl": "/Pempek-KapalSelam.jpeg",
      "category": { "id": 1, "name": "Paket Pempek" }
    }
  ],
  "meta": { "total": 1, "page": 1, "limit": 16, "totalPages": 1 }
}
```
</details>

<details>
<summary><b>POST /api/products</b>: tambah produk</summary>

Bisa memakai JSON atau `multipart/form-data` (untuk menyertakan file `image`).

```json
{
  "name": "Pempek Adaan",
  "buyPrice": 8000,
  "sellPrice": 12000,
  "stock": 50,
  "expiryDate": "2027-06-30",
  "categoryId": 2,
  "supplier": "Dapur Pusat",
  "description": "Pempek bulat goreng",
  "imageUrl": "https://utfs.io/f/xxxx"
}
```

- **Wajib:** `name`, `buyPrice`, `sellPrice`, `expiryDate`.
- SKU dibuat otomatis (`SKU-000008`).
- Jika `stock` > 0, otomatis tercatat log stok `PURCHASE`.
- Response: `201` berisi data produk.
</details>

<details>
<summary><b>POST /api/orders</b>: buat transaksi penjualan</summary>

```json
{
  "customerName": "Budi",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 7, "quantity": 1 }
  ],
  "paymentMethod": "QRIS",
  "amountPaid": 252000
}
```

| Field | Keterangan |
|---|---|
| `items` | Wajib. `productId` dan `quantity` berupa bilangan bulat, `quantity` > 0. |
| `paymentMethod` | Wajib. Aplikasi memakai `CASH` atau `QRIS`. |
| `amountPaid` | Wajib. Harus ≥ total belanja. Kembalian = `amountPaid − total`. |
| `customerName` | Opsional |

Response `201`:

```json
{
  "id": 3,
  "orderNumber": "ORD-00003",
  "customerName": "Budi",
  "status": "COMPLETED",
  "totalAmount": "252000",
  "amountPaid": "252000",
  "changeAmount": "0",
  "paymentMethod": "QRIS",
  "orderDate": "2026-12-12T08:30:00.000Z",
  "items": [ { "productId": 1, "quantity": 2, "sellPrice": "120000", "subtotal": "240000" } ],
  "cashier": { "id": 2, "username": "kasir01", "fullName": "Budi Kasir" }
}
```

Jika stok tidak cukup atau pembayaran kurang, request ditolak dengan `message` berisi alasannya dan tidak ada data yang tersimpan.
</details>

<details>
<summary><b>POST /api/stocklog</b>: catat stok masuk/keluar</summary>

```json
{
  "productId": 1,
  "quantity": 20,
  "type": "PURCHASE",
  "buyPrice": 90000,
  "notes": "Restock dari dapur pusat"
}
```

- `quantity` positif untuk barang masuk dan negatif untuk barang keluar. Stok tidak boleh menjadi minus.
- `type` bernilai `PURCHASE`, `SALE`, atau `ADJUSTMENT`.
- `buyPrice` wajib untuk `PURCHASE`, dan otomatis memperbarui harga beli produk.
- Pengguna pencatat diambil dari session login.
</details>

<details>
<summary><b>POST /api/users</b>: tambah pengguna</summary>

```json
{
  "username": "kasir03",
  "password": "rahasia123",
  "fullName": "Citra Kasir",
  "role": "KASIR",
  "isActive": true
}
```

- **Wajib:** `username`, `password`, `role` (`ADMIN` atau `KASIR`).
- Password disimpan sebagai hash bcrypt dan tidak pernah dikirim balik di response.
- Username yang sudah dipakai menghasilkan `409`.
</details>

<details>
<summary><b>GET /api/dashboard/summary</b>: ringkasan dashboard</summary>

```json
{
  "data": {
    "summary": { "totalRevenue": 1250000, "totalTransactions": 42 },
    "salesTrend": [
      { "date": "2026-12-06", "totalSales": 180000 },
      { "date": "2026-12-12", "totalSales": 252000 }
    ],
    "topProducts": [
      { "name": "Pempek Family Pack", "quantitySold": 18 }
    ]
  }
}
```

Hanya menghitung transaksi berstatus `COMPLETED`. `salesTrend` berisi 7 hari terakhir dan `topProducts` berisi 5 produk teratas.
</details>

---

## 10. Instalasi Lengkap

### Kebutuhan

- **Node.js 18.17 atau lebih baru** (disarankan versi LTS terbaru)
- **MySQL 8** (atau MariaDB yang kompatibel)
- Akun **UploadThing** (gratis), jika ingin upload gambar produk

### Langkah instalasi

**1. Clone & install**

```bash
git clone https://github.com/Midoryan01/POS-Master.git
cd POS-Master
npm install
```

**2. Konfigurasi `.env`**

```bash
cp .env.example .env
```

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | Ya | Koneksi MySQL, contoh `mysql://root:password@localhost:3306/db_pos` |
| `NEXTAUTH_SECRET` | Ya | Kunci rahasia session. Buat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `UPLOADTHING_TOKEN` | Untuk upload gambar | Ambil dari dashboard UploadThing |
| `NEXTAUTH_URL` | Saat production | Alamat publik aplikasi, contoh `https://pos.contoh.com` |

> File `.env` berisi data rahasia dan sudah diabaikan oleh Git. Jangan di-commit.

**3. Siapkan database**

Buat database kosong (contoh: `db_pos`), lalu:

```bash
npx prisma migrate deploy   # buat semua tabel
npx prisma db seed          # isi data awal
```

Seed membuat 3 akun default, 4 kategori, 7 menu pempek beserta stoknya, dan 2 transaksi contoh. Harga di seed **hanya contoh** dan bisa disesuaikan lewat dashboard.

**4. Jalankan**

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

### Perintah yang sering dipakai

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan mode development |
| `npm run build` | Build untuk production (termasuk `prisma generate`) |
| `npm start` | Jalankan hasil build |
| `npm run lint` | Cek kualitas kode |
| `npx prisma studio` | Lihat dan edit isi database lewat browser |
| `npx prisma migrate dev --name <nama>` | Buat migrasi baru setelah mengubah `schema.prisma` |
| `npx prisma db seed` | Jalankan seed |
| `npx prisma migrate reset` | ⚠️ **Hapus semua data**, migrasi ulang, lalu seed |

---

## 11. Deploy ke Production

1. Siapkan database MySQL yang bisa diakses dari server.
2. Isi semua variabel `.env`, termasuk `NEXTAUTH_URL` dengan alamat publik (HTTPS).
3. Jalankan:
   ```bash
   npm install
   npx prisma migrate deploy
   npm run build
   npm start
   ```
4. Jalankan `npx prisma db seed` **hanya sekali** di database baru, lalu segera ganti password akun default.
5. Jika upload gambar dipakai, tambahkan domain production di pengaturan aplikasi UploadThing.

---

## 12. Troubleshooting

| Masalah | Solusi |
|---|---|
| QR tidak bisa di-scan / "QR tidak valid" | Pastikan `QRIS_STATIC` di `lib/qris.ts` tersalin utuh dari QRIS asli (tidak terpotong). |
| Nominal QRIS berbeda dengan total | Muat ulang halaman pembayaran. QR dibuat dari total keranjang saat ini. |
| Dashboard menampilkan banner "Sebagian data gagal dimuat" | Biasanya sementara saat dev server compile ulang. Jika terus muncul, logout lalu login ulang. |
| Data dashboard aneh setelah `prisma migrate reset` | Logout lalu login ulang, karena session lama dibuat sebelum database direset. |
| `EPERM` / file terkunci saat menjalankan Prisma di Windows | Hentikan `npm run dev`, atau tambahkan `--skip-generate`. |
| Ekspor Excel gagal | Library Excel dimuat dari CDN, jadi pastikan ada koneksi internet. |
| Upload gambar gagal | Cek `UPLOADTHING_TOKEN` dan pastikan login sebagai ADMIN. Maks. 2 MB (JPG, PNG, WEBP). |
| Muncul kursor ketik saat mengklik teks | Fitur *Caret Browsing* browser sedang aktif. Tekan **F7** untuk mematikannya. |

---

## 13. Dokumentasi Tambahan

| Dokumen | Isi |
|---|---|
| [`docs/diagram/`](docs/diagram/README.md) | Use Case, ERD, LRS, Class, Activity, dan Sequence Diagram (PlantUML) beserta cara render-nya |
| [`dokumen.md`](dokumen.md) | Evaluasi sistem, perbaikan yang sudah dilakukan, dan rencana fitur berikutnya |

**Fitur yang belum tersedia** (rencana pengembangan): cetak ulang struk dari dashboard, diskon/promo, input scanner barcode, rekap tutup kasir per shift, dan retur per item. Detailnya ada di `dokumen.md`.
