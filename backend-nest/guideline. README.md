# Guideline Setup Backend (NestJS)

Dokumen ini berisi langkah ringkas untuk menyiapkan dependency dan menjalankan backend di folder `backend-nest`.

## Prasyarat
1. Node.js LTS dan npm terpasang (disarankan Node.js 20 atau 22).
2. MariaDB atau MySQL sudah terpasang dan service berjalan.
3. Akses user database sesuai kredensial di `.env`.

## Konfigurasi Environment
Pastikan file `.env` terisi dengan benar. Backend memakai dua set konfigurasi:
1. `DATABASE_URL` dipakai Prisma untuk migrasi dan generate client.
2. `DATABASE_HOST`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`, `DATABASE_PORT` dipakai runtime adapter MariaDB di `src/shared/database/prisma.service.ts`.

Contoh nilai `.env` yang sudah ada:
```env
DATABASE_URL="mysql://nama_user:password_user@localhost:3306/nama_database"
DATABASE_USER="nama_user"
DATABASE_PASSWORD="password_user"
DATABASE_NAME="nama_database"
DATABASE_HOST="localhost"
DATABASE_PORT=3306
```

Opsional:
1. `PORT` untuk mengubah port server (default 3000).

## Setup Dependency
Jalankan di folder `backend-nest`:
```bash
npm install
```

## Setup Database
1. Buat database sesuai `DATABASE_NAME` (contoh `perumgo`).
2. Buat user sesuai `DATABASE_USER` dan beri hak akses ke database tersebut.

Contoh SQL (sesuaikan dengan nilai `.env`):
```sql
CREATE DATABASE perumgo;
CREATE USER 'nama_user'@'localhost' IDENTIFIED BY 'password_user';
GRANT ALL PRIVILEGES ON perumgo.* TO 'nama_user'@'localhost';
FLUSH PRIVILEGES;
```

## Prisma: Generate dan Migrasi
```bash
npx prisma generate
npx prisma migrate dev
```

Catatan:
1. Untuk environment production, gunakan `npx prisma migrate deploy` setelah build.
2. Pastikan `DATABASE_URL` konsisten dengan `DATABASE_*` agar migrasi dan runtime mengarah ke database yang sama.

## Menjalankan Backend
Mode development (watch):
```bash
npm run start:dev
```

Mode production:
```bash
npm run build
npm run start:prod
```

## Testing (opsional)
```bash
npm run test
npm run test:e2e
```
