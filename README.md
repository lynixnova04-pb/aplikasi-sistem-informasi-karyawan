# 🏢 Sistem Informasi Karyawan (SIK)

Aplikasi manajemen data karyawan berbasis Node.js dengan tampilan modern.

## Fitur

- **Dashboard** — Statistik ringkasan, distribusi departemen, daftar karyawan terbaru
- **Data Karyawan** — Tabel lengkap dengan pencarian & filter real-time
- **Tambah / Edit** — Form input data karyawan dengan validasi
- **Detail Modal** — Tampilan detail informasi karyawan
- **Hapus Karyawan** — Konfirmasi sebelum menghapus
- **Penyimpanan JSON** — Data tersimpan di file `data/employees.json`
- **Responsive** — Tampilan mobile friendly

## Cara Menjalankan

### 1. Pastikan Node.js sudah terinstal

```bash
node --version   # minimal v14
```

### 2. Install dependensi

```bash
npm install
```

### 3. Jalankan server

```bash
npm start
```

### 4. Buka browser

```
http://localhost:3000
```

## Struktur Proyek

```
employee-system/
├── server.js              # Backend Express.js
├── package.json
├── data/
│   └── employees.json     # Database JSON (auto-generated)
└── public/
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        └── app.js
```

## API Endpoints

| Method | Endpoint              | Deskripsi              |
|--------|-----------------------|------------------------|
| GET    | /api/employees        | Semua karyawan         |
| GET    | /api/employees/:id    | Satu karyawan          |
| POST   | /api/employees        | Tambah karyawan        |
| PUT    | /api/employees/:id    | Update karyawan        |
| DELETE | /api/employees/:id    | Hapus karyawan         |
| GET    | /api/stats            | Statistik dashboard    |

## Query Parameters

- `GET /api/employees?search=budi` — Cari berdasarkan nama/NIP/jabatan
- `GET /api/employees?departemen=Teknologi` — Filter departemen
- `GET /api/employees?status=Aktif` — Filter status
