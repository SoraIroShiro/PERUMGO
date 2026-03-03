# Backend Perumgo (NestJS + Prisma + MariaDB)

Backend ini adalah REST API untuk operasional iuran lingkungan perumahan: data rumah, data warga, histori okupansi rumah, tagihan/iuran bulanan, pengeluaran kas, dan laporan keuangan.

README ini menjelaskan isi backend secara menyeluruh: arsitektur, struktur database, teknologi yang dipakai, alasan pemilihan, keunggulan, endpoint, dan catatan implementasi saat ini.

## 1. Gambaran Sistem

Fitur domain yang diimplementasikan:

- Manajemen `houses` (rumah)
- Manajemen `residents` (warga)
- Manajemen `house_occupancies` (riwayat penghuni rumah)
- Manajemen `payments` (tagihan/pembayaran iuran)
- Manajemen `fee_types` (jenis iuran)
- Manajemen `expenses` (pengeluaran kas)
- Laporan `reports` (summary tahunan dan detail bulanan)

## 2. Arsitektur Aplikasi

Arsitektur menggunakan pola modular NestJS:

- `Controller`: layer HTTP route dan parsing request.
- `Service`: layer bisnis, validasi domain, transaksi.
- `PrismaService`: data access ke MariaDB/MySQL melalui Prisma Client.
- `DatabaseModule` (global): menyediakan `PrismaService` ke semua module.

Alur request standar:

1. Request masuk ke controller.
2. Controller meneruskan payload/query ke service.
3. Service menjalankan rule bisnis.
4. Service query/update database via Prisma.
5. Response JSON dikirim kembali.

Contoh penerapan arsitektur yang penting:

- Operasi sensitif data memakai transaksi (`$transaction`) pada proses okupansi:
  - menutup okupansi aktif lama,
  - membuat okupansi baru,
  - sinkronkan flag `houses.isOccupied`.
- Reporting memakai query agregasi (`groupBy`) untuk ringkasan pemasukan.

## 3. Teknologi yang Dipakai dan Alasannya

### Runtime dan Framework

- Node.js + TypeScript
  - Alasan: ekosistem matang, typing kuat, cocok untuk API bisnis.
- NestJS v11
  - Alasan: struktur modular jelas, dependency injection, maintainable untuk tim.

### Data Layer

- Prisma ORM (`@prisma/client`, `prisma`)
  - Alasan: type-safe query, schema terpusat, migrasi database terkontrol.
- `@prisma/adapter-mariadb` + `mariadb`
  - Alasan: runtime koneksi langsung ke MariaDB dengan pool config eksplisit.
- MariaDB/MySQL
  - Alasan: relational database kuat untuk data transaksional dan relasi antar entitas.

### Validasi dan Quality

- `class-validator` + DTO
  - Alasan: kontrak payload lebih jelas dan konsisten.
- ESLint + Prettier
  - Alasan: standar kualitas dan konsistensi code style.
- Jest + Supertest
  - Alasan: unit/e2e testing untuk endpoint.

## 4. Struktur Folder Inti

```text
backend-nest/
  prisma/
    schema.prisma
    migrations/
  src/
    app.module.ts
    main.ts
    shared/database/
      database.module.ts
      prisma.service.ts
    features/
      houses/
      residents/
      occupancies/
      payments/
      fee-types/
      expenses/
      reports/
  test/
```

## 5. Struktur Database

Skema utama ada di `prisma/schema.prisma`.

### Entity dan Relasi

```text
House (1) ------< HouseOccupancy >------ (1) Resident
House (1) ------< Payment >------------- (1) Resident
FeeType (1) ----< Payment
Expense (standalone, dipakai untuk laporan)
```

### Enum

- `OccupantStatus`: `CONTRACT`, `PERMANENT`
- `MaritalStatus`: `SINGLE`, `MARRIED`
- `PaymentStatus`: `PAID`, `UNPAID`

### Tabel dan Tujuan

1. `houses`
- Menyimpan master data rumah.
- Kunci unik: `houseCode`.
- Flag `isOccupied` untuk status hunian cepat baca.

2. `residents`
- Menyimpan data warga (nama, telepon, foto KTP, status).
- Index pada `fullName` dan `phone` untuk pencarian.

3. `house_occupancies`
- Menyimpan histori penghuni per rumah (mulai/akhir).
- Relasi:
  - `houseId -> houses.id` (`ON DELETE CASCADE`)
  - `residentId -> residents.id` (`ON DELETE RESTRICT`)
- Menjadi sumber kebenaran histori perpindahan penghuni.

4. `fee_types`
- Master jenis iuran (contoh: satpam, kebersihan).
- Kode unik `code`, nominal default `defaultAmount`.

5. `payments`
- Menyimpan tagihan/pembayaran per rumah dan periode.
- `id` bertipe `BIGINT` (aman untuk data transaksi besar).
- Constraint unik:
  - `(houseId, feeTypeId, periodYear, periodMonth)`
  - Mencegah duplikasi tagihan jenis iuran pada periode yang sama.

6. `expenses`
- Menyimpan pengeluaran kas.
- Dipakai untuk komponen laporan (income vs expense).

### Kenapa desain ini kuat untuk domain iuran perumahan

- Relasional dan ter-normalisasi, sehingga integritas antar data terjaga.
- Histori okupansi dipisah dari master rumah/warga, jadi perubahan penghuni terdokumentasi.
- Pembayaran memakai unique per periode untuk mencegah double billing.
- Pemakaian `Decimal(12,2)` pada nilai uang menghindari error pembulatan float.

## 6. Endpoint API

### Endpoint aktif (terdaftar di `AppModule`)

1. Root
- `GET /` -> health sederhana (`Hello World!`)

2. Houses
- `GET /houses`
- `GET /houses/:id`
- `POST /houses`
- `PATCH /houses/:id`
- `DELETE /houses/:id`

3. Residents
- `GET /residents`
- `GET /residents/:id`
- `POST /residents`
- `PATCH /residents/:id`
- `DELETE /residents/:id`

4. Occupancies
- `POST /houses/:houseId/occupancies` (assign penghuni)
- `PATCH /occupancies/:id/checkout` (akhiri okupansi)

5. Payments
- `GET /payments?year=&month=&houseId=&feeTypeId=`
- `POST /payments`
- `POST /payments/bulk`
- `PATCH /payments/:id/status`
- `DELETE /payments/:id`

6. Reports
- `GET /reports/summary?year=`
- `GET /reports/monthly-detail?year=&month=`

### Endpoint tersedia di source, tapi belum aktif saat runtime default

Module berikut sudah ada implementasinya, namun belum di-import di `src/app.module.ts`: (soalnya ini masih beta hehe)

- `FeeTypesModule` (`/fee-types`)
- `ExpensesModule` (`/expenses`)

Artinya route `fee-types` dan `expenses` belum bisa diakses sampai module tersebut didaftarkan di `AppModule`.

## 7. Keunggulan Arsitektur Saat Ini

1. Modular dan scalable
- Pemisahan feature module memudahkan pengembangan paralel antar tim.

2. Konsistensi data baik
- Operasi multi-step penting memakai transaksi database.

3. Type-safety end-to-end
- Prisma schema + TypeScript DTO menekan bug dari mismatch tipe data.

4. Query laporan sudah terstruktur
- Sudah ada agregasi income, expense, dan net per bulan.

5. Siap produksi secara fondasi
- Sudah ada linting, build pipeline, migration, dan test framework.

## 8. Trade-off dan Catatan Implementasi

1. Validasi DTO belum diaktifkan global
- Decorator DTO sudah ada, tetapi `main.ts` belum memasang `ValidationPipe` global.
- Dampak: sebagian validasi tidak otomatis jalan di runtime jika pipe belum diaktifkan.

2. Logging Prisma cukup verbose
- `PrismaService` mengaktifkan log `query/info/warn/error`.
- Bagus untuk debug, tapi perlu disesuaikan di production agar tidak terlalu noisy.

3. Testing masih baseline
- Test yang ada masih contoh default (`Hello World`), belum mencakup fitur bisnis utama.

4. Belum ada auth/authorization
- API saat ini berfokus pada domain logic, belum ada lapisan keamanan akses endpoint.

## 9. Setup Lokal

### Prasyarat

1. Node.js LTS (disarankan v20/v22)
2. MariaDB/MySQL aktif
3. Database user dengan akses ke database target

### Environment

Copy contoh environment:

```bash
copy env.example .env
```

Isi variabel utama:

```env
DATABASE_URL="mysql://<user>:<password>@localhost:3306/<db_name>"
DATABASE_USER="<user>"
DATABASE_PASSWORD="<password>"
DATABASE_NAME="<db_name>"
DATABASE_HOST="localhost"
DATABASE_PORT=3306
PORT=3000
```

Catatan penting:

- `DATABASE_URL` dipakai Prisma CLI (migrasi/generate).
- `DATABASE_*` dipakai runtime adapter di `PrismaService`.
- Pastikan keduanya menunjuk database yang sama.

### Install dan Migrasi

```bash
npm install
npx prisma generate
npx prisma migrate dev
```

### Jalankan aplikasi

Development:

```bash
npm run start:dev
```

Production:

```bash
npm run build
npm run start:prod
```

### Test

```bash
npm run test
npm run test:e2e
```

## 10. Script NPM Penting

- `npm run start:dev` -> jalankan server mode watch.
- `npm run build` -> compile TypeScript ke `dist/`.
- `npm run start:prod` -> jalankan build production.
- `npm run lint` -> lint + auto-fix.
- `npm run test` -> unit test Jest.
- `npm run test:e2e` -> e2e test via Supertest.

## 11. Rekomendasi Pengembangan Lanjutan

1. Aktifkan `ValidationPipe` global di `main.ts`.
2. Daftarkan `FeeTypesModule` dan `ExpensesModule` di `AppModule` agar endpoint lengkap aktif.
3. Tambahkan auth (JWT/guard) + role management.
4. Tambahkan pagination/filter/sorting standar di endpoint list.
5. Tambahkan test untuk service transaksi (`occupancies`, `payments`, `reports`).

---

Jika backend ini dipakai sebagai fondasi produk RT/RW atau manajemen kompleks perumahan, arsitektur saat ini sudah cukup kuat untuk berkembang ke multi-user, dashboard admin, dan pelaporan yang lebih kaya dengan perubahan bertahap.
