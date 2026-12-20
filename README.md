# NEXORA — ESC Research CMS

NEXORA adalah research management workspace untuk **Departemen Research East Side Central (ESC)**.
Repositori ini berisi implementasi **Fase 1 / Sprint 1 (MVP)** dan **Fase 2 / Sprint 2 (Workflow)**:
submission riset, review Director/Manager, revisi terstruktur, checklist Definition of Done, serta
manajemen ketersediaan Analyst.

![status](https://img.shields.io/badge/sprint-2%20workflow-4f46e5) ![next](https://img.shields.io/badge/Next.js-16.4.6-000000) ![prisma](https://img.shields.io/badge/Prisma-6.19.3-2D3748)

---

## Ringkasan Sprint 1

| Kebutuhan | Status | Implementasi |
| --- | --- | --- |
| **US-01** Manajemen topik riset | ✅ | Form create/edit: judul, deskripsi, tujuan, relevansi isu, referensi awal, status, prioritas, kategori |
| **US-02** Penugasan anggota | ✅ | Analyst utama + backup analyst per topik, riwayat penugasan aktif/nonaktif |
| **US-03** Timeline & deadline | ✅ | Tanggal mulai + deadline, indikator **On Track / Approaching Deadline / Overdue** di daftar & detail |
| Dashboard metrik | ✅ | Total Riset, Sedang Berjalan, Mendekati Deadline, Selesai (+ overdue & completion rate) |
| Autentikasi kredensial | ✅ | Login username/email + password, registrasi Analyst, RBAC Director/Manager/Analyst/Marketing, sesi iron-session |
| Validasi & error handling | ✅ | Zod di server, validasi klien, pesan error per field |
| Data realistis ESC | ✅ | 1 Director, 1 Manager, 3 Analyst, 1 Marketing, 6 kategori, 6 topik, referensi, riwayat status, template DOD |

## Ringkasan Sprint 2

| Kebutuhan | Status | Implementasi |
| --- | --- | --- |
| **US-04** Workspace tugas Analyst | ✅ | Halaman `/my-tasks`: ringkasan status, filter status/deadline/peran, tabel tugas Primary & Backup |
| **US-05** Workflow status | ✅ | Stepper To Do → In Progress → In Review → Done + aksi transisi cepat sesuai peran |
| **US-06** Submission hasil riset | ✅ | Form submission dengan ringkasan eksekutif, dokumen utama, hingga 5 lampiran tautan, riwayat versi |
| **US-07** Review & approval Director/Manager | ✅ | Panel review: setujui (`DONE`) atau minta revisi (`REVISION_NEEDED`) dengan catatan terstruktur per bagian |
| **US-08** Catatan revisi | ✅ | Catatan per section + severity (Low/Medium/High/Blocking), status Open/Resolved, resolve oleh Analyst/Director/Manager |
| **US-09** Checklist Definition of Done | ✅ | Toggle item interaktif, progres, validasi item wajib sebelum submit & approval, apply template oleh Director/Manager |
| **US-10** Ketersediaan Analyst | ✅ | Kontrol Available / Busy–Exam / Unavailable di dashboard, `/team`, dan peringatan saat menetapkan tugas |
| Indikator perhatian | ✅ | Banner & badge "menunggu review" untuk Director/Manager dan "perlu revisi" untuk Analyst di dashboard/daftar riset |

---

## Stack

- **Next.js 16.4.6** (App Router, Server Actions, `proxy.ts`)
- **React 19.3** + **TypeScript** (strict)
- **Tailwind CSS 4.3.3** (Turbopack)
- **PostgreSQL 18** + **Prisma 6.19.3**
- **Zod 4** untuk validasi, **iron-session 9** untuk sesi, **date-fns** untuk tanggal, **lucide-react** untuk ikon

---

## Prasyarat

- **Node.js 22.13+** (dibutuhkan iron-session 9)
- **PostgreSQL 18** (lokal atau remote)

Repositori menyertakan skrip pengelola cluster PostgreSQL dev khusus Windows
(`scripts/dev-db.ps1`) yang memakai binary PostgreSQL 18 di
`C:\Program Files\PostgreSQL\18\bin`.

> Jika Anda memakai PostgreSQL lain, cukup sesuaikan `DATABASE_URL` di `.env`
> lalu jalankan migrasi + seed. Skrip `db:start`/`db:stop` hanya diperlukan bila
> ingin memakai cluster dev bawaan proyek.
>
> Cluster dev dapat didaftarkan agar otomatis berjalan saat login Windows
> melalui Scheduled Task bernama **NEXORA Dev PostgreSQL** (lihat bagian
> [Auto-start database dev](#auto-start-database-dev)).

---

## Cara Menjalankan

```powershell
# 1. Masuk ke folder proyek
cd nexora

# 2. Install dependensi
npm install

# 3. Siapkan environment
Copy-Item .env.example .env
#    Edit .env bila perlu (DATABASE_URL & SESSION_PASSWORD)

# 4. Nyalakan PostgreSQL dev (Windows, port 5434, auth trust)
npm run db:start

# 5. Terapkan skema database
npm run db:migrate

# 6. Isi data contoh ESC
npm run db:seed

# 7. Jalankan aplikasi
npm run dev
```

Buka **http://localhost:3000** — Anda akan diarahkan ke halaman login.

### Auto-start database dev

Cluster PostgreSQL dev (port 5434) **tidak otomatis hidup setelah reboot**.
Agar langsung siap setiap kali login Windows, daftarkan Scheduled Task
(membutuhkan PowerShell; jalankan sekali saja):

```powershell
$taskName = "NEXORA Dev PostgreSQL"
$script = (Resolve-Path "scripts/dev-db.ps1").Path
$user = "$env:USERDOMAIN\$env:USERNAME"

$action = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`" start"
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $user
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew
$settings.ExecutionTimeLimit = "PT0S"
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited

Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger `
  -Settings $settings -Principal $principal `
  -Description "Menjalankan PostgreSQL dev NEXORA (port 5434) saat user login." -Force
```

Cek status database kapan saja:

```powershell
npm run db:status
```

Untuk menghapus auto-start:

```powershell
Unregister-ScheduledTask -TaskName "NEXORA Dev PostgreSQL" -Confirm:$false
```

### Kredensial Director & Manager

Akun Director dan Manager bawaan dibuat oleh `prisma/seed.ts`. Password disimpan
sebagai hash **scrypt** (`node:crypto`), bukan plain text.

| Field | Director | Manager |
| --- | --- | --- |
| Nama | Fauzan Aditya | Senopathi Barathayuda |
| Username | `fauzan` | `senopathi` |
| Email | `fauzan@eastsidecentral.org` | `senopathi@eastsidecentral.org` |
| Password | `NexoraManager2026!` | `NexoraManager2026!` |
| Role | **Director** | **Manager** |

Password keduanya dapat diganti sebelum seed dengan environment variable
`SEED_MANAGER_PASSWORD`. Akun Analyst contoh di seeder memakai password
`NexoraAnalyst2026!` (dapat diganti lewat `SEED_ANALYST_PASSWORD`), sedangkan
akun Analyst baru dapat mendaftar sendiri melalui `/register` dan otomatis
mendapat role **Analyst** dengan status **Available**.

### Kredensial Analyst contoh

| Nama | Username | Email | Password | Ketersediaan |
| --- | --- | --- | --- | --- |
| Abimanyu Hadi | `abimanyu` | `abimanyu@eastsidecentral.org` | `NexoraAnalyst2026!` | Available |
| Halilatunnisa | `halilatunnisa` | `halilatunnisa@eastsidecentral.org` | `NexoraAnalyst2026!` | Busy (ujian) |
| Maya Nafiiza | `maya` | `maya@eastsidecentral.org` | `NexoraAnalyst2026!` | Available |

### Kredensial Marketing contoh

Akun Marketing bersifat **view-only** dan hanya dibuat melalui seeder/admin.
Password dapat diganti lewat environment variable `SEED_MARKETING_PASSWORD`.

| Nama | Username | Email | Password | Role |
| --- | --- | --- | --- | --- |
| Divisi Marketing ESC | `marketing` | `marketing@eastsidecentral.org` | `NexoraMarketing2026!` | **Marketing** |

### Menggunakan PostgreSQL sendiri

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/nexora?schema=public"
SESSION_PASSWORD="string-acak-minimal-32-karakter"
```

Lalu:

```powershell
npm run db:migrate
npm run db:seed
npm run dev
```

---

## Deploy ke Neon + Vercel

Aplikasi siap di-deploy ke production: **Neon** untuk PostgreSQL, **Vercel** untuk hosting Next.js.

### 1. Siapkan database Neon

1. Buat project di [neon.tech](https://neon.tech), pilih region terdekat (mis. **AWS ap-southeast-1 / Singapore**).
2. Buka menu **Connect**, salin dua connection string:
   - **Pooled** (host mengandung `-pooler`) → `DATABASE_URL`
   - **Direct** (matikan toggle *Pooled connection*) → `DIRECT_URL`

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
```

> Jika Prisma memberi error *"prepared statement already exists"*, tambahkan
> `&pgbouncer=true&connection_limit=1` pada `DATABASE_URL`.

### 2. Migrasi & seed ke Neon

Jalankan dari lokal dengan `.env` sementara diarahkan ke Neon:

```powershell
npm run db:deploy   # prisma migrate deploy — memasang index & constraint
npm run db:seed
```

Gunakan `db:deploy` (bukan `db:push`) agar partial unique index dan
`CHECK (deadline >= start_date)` ikut terpasang.

### 3. Environment variables di Vercel

Set untuk **Production** dan **Preview**:

| Key | Nilai |
| --- | --- |
| `DATABASE_URL` | pooled Neon + `sslmode=require` |
| `DIRECT_URL` | direct Neon + `sslmode=require` |
| `SESSION_PASSWORD` | random 32+ karakter |
| `NEXT_PUBLIC_APP_NAME` | `NEXORA` |
| `SEED_MANAGER_PASSWORD` | password awal Director & Manager (opsional, dipakai saat seed) |
| `SEED_ANALYST_PASSWORD` | password awal Analyst contoh (opsional, dipakai saat seed) |
| `SEED_MARKETING_PASSWORD` | password awal akun Marketing contoh (opsional, dipakai saat seed) |

`SESSION_PASSWORD` **wajib ada saat build** — aplikasi menolak start di production
tanpa secret ini. Generate dengan:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Deploy

- Import repo GitHub di Vercel, root directory `/`, framework **Next.js**.
- Set **Node.js version 22.x** (lihat `engines` di `package.json`).
- `postinstall` menjalankan `prisma generate` otomatis saat build.
- Setelah mengubah environment variable, klik **Redeploy** agar berlaku.

### 5. Verifikasi pasca-deploy

- `GET /api/health` → `{"status":"ok"}`
- Login Director, Manager, dan Marketing dengan username/email + password,
  registrasi Analyst, dashboard sesuai role, create/edit/arsip riset, dan badge deadline.
- Cek **Vercel Logs** bila ada error koneksi Prisma.

### Catatan autentikasi production

- Ganti `SESSION_PASSWORD` dan password seed sebelum deployment production.
- Registrasi `/register` bersifat terbuka dan selalu membuat role **Analyst**.
- Akun **Marketing** tidak dapat mendaftar sendiri; akun dibuat lewat seeder/admin.
- Tidak ada akun atau profil demo yang ditampilkan di halaman login.
- Untuk deployment privat, nonaktifkan registrasi atau tambahkan verifikasi email
  dan rate limiting pada fase berikutnya.

---

## Peran & Hak Akses

`DIRECTOR` memiliki hak akses **identik** dengan `MANAGER`.

| Aksi | Director / Manager | Analyst | Marketing |
| --- | --- | --- | --- |
| Lihat dashboard & daftar riset | ✅ | ✅ (fokus "Tugas Saya") | ✅ (view-only) |
| Buat / edit / arsipkan topik | ✅ | ❌ (redirect + pesan) | ❌ (redirect `/dashboard?denied=1`) |
| Tetapkan analyst utama & backup | ✅ | ❌ | ❌ |
| Lihat detail, timeline, referensi | ✅ | ✅ | ✅ |
| Lihat riwayat submission & tautan hasil riset | ✅ | ✅ | ✅ |
| Lihat catatan revisi / ringkasan review internal | ✅ | ✅ | ❌ (disembunyikan) |
| Ubah status kerja (To Do ↔ In Progress, mulai revisi) | ✅ | ✅ hanya topik yang ditugaskan | ❌ |
| Kirim submission hasil riset | ❌ | ✅ hanya Primary/Backup aktif & status In Progress / Revision Needed | ❌ |
| Approve (`DONE`) atau minta revisi (`REVISION_NEEDED`) | ✅ | ❌ | ❌ |
| Toggle checklist DOD | ✅ (termasuk saat review) | ✅ hanya saat To Do / In Progress / Revision Needed | ❌ (hanya lihat) |
| Tandai catatan revisi selesai | ✅ | ✅ hanya topik yang ditugaskan | ❌ |
| Ubah ketersediaan | ✅ (semua Analyst + diri sendiri) | ✅ hanya akun sendiri | ❌ |
| Akses `/my-tasks` | ❌ (redirect `/team`) | ✅ | ❌ (redirect `/research`) |
| Akses `/team` | ✅ | ❌ (redirect `/dashboard?denied=1`) | ❌ (redirect `/dashboard?denied=1`) |

**Role Marketing (view-only):**
- Melihat semua topik non-archived, detail riset, dokumen/tautan hasil, riwayat submission, dan status publikasi.
- Tidak muncul sebagai pilihan Primary/Backup Analyst pada form penugasan maupun ringkasan kapasitas Analyst di `/team` dan dashboard.
- Section catatan revisi dan ringkasan review internal disembunyikan; yang tampil hanya riwayat submission dan status publikasi.
- Akses tulis ditolak di level Server Action/service, bukan hanya disembunyikan di UI.

Guard diterapkan di dua lapis: `proxy.ts` (cek cookie) dan `requireUser` /
`requireLeadershipPage` / `requireAnalystPage` di setiap halaman serta di dalam
setiap Server Action. Otorisasi role `MARKETING` tetap divalidasi di server
karena `proxy.ts` hanya memiliki akses ke cookie sesi, bukan role pengguna.

---

## Fitur & Aturan Bisnis

### Topik riset (US-01)
- Field: judul, deskripsi/latar belakang, tujuan, relevansi isu, status,
  prioritas, kategori, tanggal mulai, deadline, analyst, referensi awal.
- Status: `TO_DO`, `IN_PROGRESS`, `IN_REVIEW`, `REVISION_NEEDED`, `DONE`, `ARCHIVED`.
- Setiap perubahan status tercatat di `research_status_history`.
- Setiap create/update/archive tercatat di `audit_logs`.
- Form edit memakai **optimistic version** (`version` bertambah setiap update).

### Penugasan (US-02)
- Satu topik hanya boleh punya **satu PRIMARY aktif** (partial unique index).
- Satu user hanya boleh punya **satu assignment aktif per topik**.
- Saat penugasan berubah, assignment lama di-*soft close*
  (`is_active = false`, `unassigned_at` diisi) — riwayat tetap tersimpan.
- `backup_analyst_id` pada topik adalah pointer cepat yang disinkronkan dengan
  assignment role `BACKUP`.
- Dropdown backup otomatis mengecualikan analyst utama.

### Timeline & deadline (US-03)
- Disimpan sebagai `DATE`; tampilan & hitungan sisa hari memakai kalender lokal
  (Asia/Jakarta).
- Indikator:
  - **On Track** — lebih dari 3 hari.
  - **Approaching Deadline** — 0–3 hari.
  - **Overdue** — sudah melewati deadline dan status belum `DONE`.
  - **Selesai** — status `DONE`.
- Deadline **tidak boleh** lebih awal dari tanggal mulai, divalidasi di tiga
  lapis: klien, Zod, dan `CHECK` constraint PostgreSQL.

### Submission hasil riset (US-06)
- Hanya **Analyst aktif (Primary/Backup)** pada topik terkait yang dapat mengirim
  submission.
- Submission hanya dibuka saat status `IN_PROGRESS` atau `REVISION_NEEDED`.
- Semua item DOD **wajib** harus dicentang sebelum submission dikirim.
- Versi submission bertambah otomatis (`v1`, `v2`, ...) dengan unique constraint
  `(topic_id, version)`.
- Lampiran berupa **tautan** (`LINK`); kolom file sudah disiapkan tetapi upload
  file belum diaktifkan pada Sprint 2.
- Submission sukses mengubah status topik menjadi `IN_REVIEW`.

### Review & approval (US-07)
- Hanya **Director/Manager** yang dapat melakukan review.
- Syarat: topik berstatus `IN_REVIEW` dan submission berstatus `PENDING_REVIEW`.
- **Approve** menandai topik `DONE` + `completed_at`, serta memblokir approval
  bila masih ada item DOD wajib yang belum dicentang.
- **Minta revisi** mewajibkan minimal satu catatan terstruktur dan mengubah
  status topik menjadi `REVISION_NEEDED`.

### Catatan revisi (US-08)
- Setiap catatan memiliki `section` (Latar Belakang, Metodologi, Analisis &
  Temuan, Referensi & Sitasi, Struktur & Penulisan, Lainnya), `note`, dan
  `severity` (`LOW` / `MEDIUM` / `HIGH` / `BLOCKING`).
- Status catatan `OPEN` / `RESOLVED`; Analyst yang ditugaskan atau Director/Manager
  dapat menandai selesai/membuka kembali.
- Semua catatan tersimpan sebagai riwayat dan terhubung ke submission + review.

### Checklist Definition of Done (US-09)
- Template default **Standar Riset ESC** memiliki 5 item wajib.
- Director/Manager dapat menerapkan template ke topik yang belum punya checklist.
- Analyst hanya dapat mengubah checklist saat topik berada pada fase pengerjaan;
  checklist dikunci saat `IN_REVIEW` / `DONE` dan Director/Manager memverifikasi saat review.
- Setiap toggle dicatat di audit log (`DOD_ITEM_CHECKED` / `DOD_ITEM_UNCHECKED`).

### Ketersediaan Analyst (US-10)
- Nilai: `AVAILABLE`, `BUSY_EXAM` (label **Busy / Exam**), `UNAVAILABLE`, plus
  catatan singkat maksimal 280 karakter.
- Analyst dapat memperbarui statusnya sendiri; Director/Manager dapat memperbarui
  semua Analyst melalui `/team`.
- Dashboard dan form penugasan menampilkan peringatan bila Analyst yang dipilih
  sedang sibuk/tidak tersedia.

### Audit & konkurensi
- Perubahan status, submission, review, revisi, DOD, dan ketersediaan ditulis ke
  `audit_logs`.
- Transisi status memakai **optimistic version**; jika topik sudah diubah pengguna
  lain, aksi ditolak dan pengguna diminta memuat ulang.
- Perubahan status lewat form edit Director/Manager tetap dimungkinkan sebagai override
  administratif dan dicatat sebagai `RESEARCH_STATUS_OVERRIDDEN`.

---

## Skema Database (Fase 1–3)

Skema lengkap sudah disiapkan sejak awal agar migrasi sprint berikutnya tidak
memecahkan data.

| Area | Tabel |
| --- | --- |
| Organisasi & akun | `departments`, `users` |
| Riset inti | `research_topics`, `research_topic_categories`, `categories`, `research_assignments`, `research_references` |
| Submission & review (Sprint 2) | `research_submissions`, `submission_attachments`, `research_reviews`, `revision_notes` |
| Definition of Done (Sprint 2) | `dod_templates`, `dod_template_items`, `dod_checklists`, `dod_checklist_items` |
| Audit & notifikasi (Fase 3) | `research_status_history`, `audit_logs`, `notifications` |

Constraint penting yang sudah aktif:
- `research_assignments_one_active_primary` — satu PRIMARY aktif per topik.
- `research_assignments_one_active_user` — satu assignment aktif per topik+user.
- `research_topics_deadline_after_start` — `deadline >= start_date`.

---

## Struktur Proyek

```
nexora/
├─ prisma/
│  ├─ schema.prisma          # Skema Fase 1–3
│  ├─ seed.ts                # Seeder data ESC
│  └─ migrations/            # Migrasi SQL (termasuk constraint bisnis)
├─ scripts/
│  └─ dev-db.ps1             # Lifecycle PostgreSQL dev (port 5434)
├─ src/
│  ├─ app/
│  │  ├─ (auth)/login/       # Form login kredensial
│  │  ├─ (auth)/register/    # Registrasi akun Analyst
│  │  ├─ (app)/dashboard/    # Dashboard metrik + perhatian workflow
│  │  ├─ (app)/my-tasks/     # Workspace tugas Analyst (Sprint 2)
│  │  ├─ (app)/team/         # Tim & ketersediaan Analyst (Sprint 2)
│  │  ├─ (app)/research/     # List, detail, create, edit
│  │  └─ api/health/         # Health check
│  ├─ components/
│  │  ├─ layout/             # Sidebar, user menu
│  │  ├─ research/           # Badge, form, filter, submission, review, DOD
│  │  ├─ shared/             # Page header, metric, pagination, flash
│  │  └─ ui/                 # Button, badge
│  ├─ lib/                   # Utils, constants, dates, workflow, session
│  └─ server/
│     ├─ actions/            # Server Actions (auth, riset, workflow, availability)
│     ├─ auth/               # Guard & current user
│     ├─ services/           # Query & transaksi domain
│     └─ validators/         # Skema Zod
├─ .env.example
└─ README.md
```

---

## Scripts

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan dev server |
| `npm run build` | Production build |
| `npm run start` | Jalankan hasil build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run db:start` | Nyalakan PostgreSQL dev (port 5434) |
| `npm run db:stop` | Matikan PostgreSQL dev |
| `npm run db:status` | Cek apakah PostgreSQL dev aktif |
| `npm run db:migrate` | Terapkan migrasi Prisma (dev) |
| `npm run db:deploy` | Terapkan migrasi Prisma (production / Neon) |
| `npm run db:seed` | Isi ulang data contoh ESC |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:studio` | Buka Prisma Studio |

---

## Verifikasi Kualitas

Sudah dijalankan dan lulus:

```powershell
npm run typecheck   # 0 error
npm run build       # compiled successfully
```

Smoke test manual yang sudah diverifikasi:

- Redirect anonim ke `/login`; form login kredensial tampil tanpa daftar akun.
- Login Director (`fauzan`) dan Manager (`senopathi`) dengan username maupun email berhasil.
- Registrasi akun baru otomatis login sebagai Analyst dengan status Available.
- Logout dari menu akun menghapus sesi dan kembali ke `/login`.
- Dashboard Director/Manager: metrik, beban kerja analyst, banner "menunggu review",
  kontrol ketersediaan, daftar perhatian.
- Dashboard Analyst: "Tugas Saya", banner "perlu revisi", tanpa panel beban kerja.
- Dashboard Marketing: metrik & ringkasan riset read-only, badge "Marketing · Lihat saja",
  tanpa form ketersediaan, "Tugas Saya", beban kerja, atau CTA tulis.
- Marketing membuka `/research` dan detail riset: melihat dokumen/tautan, riwayat
  submission, dan status publikasi tanpa catatan revisi/review internal.
- Marketing diarahkan keluar dari `/my-tasks` ke `/research`, serta dari `/team`,
  `/research/new`, dan `/research/:id/edit` ke `/dashboard?denied=1`.
- Server Action DOD, revisi, status, submission, review, dan ketersediaan menolak
  request role Marketing.
- Daftar riset: filter status/kategori/analyst/deadline + pagination + badge aksi.
- Detail riset: timeline, tim, referensi, riwayat status, DOD interaktif,
  submission & review, catatan revisi.
- Create/edit/arsip topik berjalan; validasi deadline & backup.
- Analyst diarahkan keluar dari `/research/new` dan `/research/:id/edit`.
- Director dan Manager sama-sama dapat mengakses `/team`, `/research/new`, dan `/research/:id/edit`.
- Analyst membuka `/my-tasks`, memfilter tugas, dan membuka detail.
- Analyst mengirim submission setelah semua DOD wajib dicentang.
- Director atau Manager menyetujui submission → topik `DONE`; atau meminta revisi
  dengan catatan terstruktur → topik `REVISION_NEEDED`.
- Analyst menandai catatan revisi selesai, melengkapi DOD, lalu mengirim ulang.
- Director/Manager memperbarui ketersediaan Analyst melalui `/team`.
- `GET /api/health` → `{"status":"ok"}`.

---

## Batasan Sprint 2

Fitur berikut sengaja ditunda ke sprint selanjutnya:

- **Belum ada verifikasi email, reset password, dan rate limiting.** Registrasi
  sudah memakai kredensial penuh, tetapi fitur keamanan lanjutan tersebut ditunda
  ke fase berikutnya.
- **Manajemen user dari UI belum tersedia.** Role Director, Manager, dan Marketing
  hanya dibuat melalui seeder/admin; akun Analyst baru dibuat melalui `/register`.
- **Upload file belum aktif.** Submission mendukung tautan (`LINK`); kolom file
  (`storage_key`, `size_bytes`) sudah disiapkan tetapi belum dipakai UI.
- **Notifikasi (Fase 3)** sudah memiliki tabel di database, tetapi belum memiliki
  UI, email, atau real-time. Indikator saat ini berupa banner/badge di halaman.
- **Approval tidak memblokir catatan revisi lama yang masih open** — Director/Manager hanya
  diberi peringatan; approval tetap dapat dilakukan bila DOD wajib sudah lengkap.
- **Checklist DOD belum dapat disunting labelnya** dari UI; template dikelola
  melalui database/seeder.
- **Belum ada komentar diskusi bebas** di luar catatan revisi terstruktur.

---

## Catatan Teknis

- **Next.js 16** memakai `proxy.ts` (bukan `middleware.ts`) dan `params`/
  `searchParams` berupa `Promise`.
- **Cache Components dinonaktifkan** agar alur auth + CRUD sederhana dan selalu
  fresh; halaman yang membaca sesi otomatis dynamic.
- Sesi disimpan pada cookie `nexora_session` yang dienkripsi iron-session.
  `SESSION_PASSWORD` **wajib** diisi di production (aplikasi akan menolak start
  bila kosong).
- Password disimpan dengan **scrypt** bawaan `node:crypto` (format
  `scrypt$N$r$p$salt$hash`) sehingga tidak memerlukan dependency native.
- Halaman `/login` dan `/register` bersifat publik; proxy hanya melakukan
  pengecekan awal cookie, sedangkan otorisasi role (termasuk Marketing view-only)
  tetap divalidasi di server layout, page guard, service, dan setiap Server Action.
- Database dev bawaan proyek berjalan di **port 5434** dengan `trust` auth,
  terpisah dari service PostgreSQL pengguna di port lain.

### Troubleshooting

- **`password authentication failed`** — Anda kemungkinan terhubung ke cluster
  PostgreSQL lain. Pastikan `DATABASE_URL` menunjuk ke `localhost:5434` atau
  sesuaikan kredensial.
- **Port 5434 sudah dipakai** — jalankan `npm run db:stop`, atau ubah port di
  `scripts/dev-db.ps1` dan `DATABASE_URL`.
- **Prisma Client belum ada** — jalankan `npm run db:generate`.
- **Ingin reset data** — `npm run db:seed` bersifat idempotent dan akan
  menyegarkan topik contoh.

---

© 2026 East Side Central — Departemen Research.
