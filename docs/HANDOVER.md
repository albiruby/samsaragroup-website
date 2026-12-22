# Handover — Samsara Group Website

**Tanggal:** 26 November 2026  
**Produksi:** <https://samsaragroup.vercel.app>  
**Stack:** Next.js 16 (App Router) · React 19 · Tailwind v4 · Sanity v7 · Vercel

> **Pembaruan 28 November 2026 — logo Grove/Outpace + Career cleanup.**
> - Logo black/white Grove dan Outpace ditambahkan ke `public/ASSETS-GROVE/logo` dan `public/ASSETS-OUTPACE/logo`; varian black diunggah ke `world.logo` (staging + production) dan dipakai sebagai fallback kode.
> - `career.slug` dihapus (tidak dipakai URL/JSON-LD); `careerPage.theme` + `ThemeProvider`/`ThemeSetter` dihapus.
> - Career Page disederhanakan: grup **Teks Bawah** berisi 5 field — Teks Kecil, Judul, Paragraf, Tombol, Catatan. Tombol memakai Google Form Default; field CTA URL dihapus.
> - Schema Studio sudah di-deploy ke **default (production)** dan **staging** (2/2). Website production `e66c5cf`; smoke 77/77.
> - Nama file logo semua brand diseragamkan: `ASSETS-<BRAND>/logo/<brand>-{black|white}{,-480}.webp`; URL lama tetap diarahkan lewat `next.config.mjs`.
> - Catatan data: production saat ini 0 dokumen Career, staging 6. Backup 26 Nov menyimpan keenam dokumen tersebut.

> **Pembaruan 26 November 2026 — model brand eksplisit.**
> - `sections[]` diganti field top-level yang urutannya sama dengan halaman: `description` + `specifications[]`, `features[]`, `menuPanels[]`, `mapLat/Lng/Zoom`.
> - `theme` dan `heroIntro` dihapus dari schema; `menuHeading` sekarang benar-benar dipakai.
> - Brand publik yang belum masuk **BRANDS Dropdown** otomatis tampil sebagai baris sendiri di header.
> - `localBusinessType` menentukan JSON-LD (Restaurant/Resort/dll); meta description selalu punya fallback.
> - `order` kosong tampil paling akhir (default 100); route brand memakai `revalidate = 60` supaya brand yang dihapus tidak tertahan 200.
> - Migrasi data: `npm run migrate:worlds -- --dataset=production` (dry run default, `--apply` untuk menulis).

> **Pembaruan 4 November 2026 - audit Run 3.**
> - Metadata dan badan halaman brand statis sekarang memakai gate yang sama, termasuk saat `status` kosong.
> - `/_next/image` ditutup (`images.remotePatterns` dihapus) karena tidak ada pemakaian `next/image`.
> - Actions GitHub dipin ke commit SHA; branch hardening lama sudah dihapus.
> - Studio: Vision hanya di workspace staging, `autoUpdates` dimatikan, URL skema dibatasi `https`.
> - Arsip pra-pembersihan 18 Oktober sudah dihapus dari disk lokal; Drive hanya berisi arsip pasca-pembersihan.
> - Sisa pekerjaan pemilik: ACL folder Drive, status dataset publik, dan pembuatan client_id rclone sendiri.

> **Pembaruan 14 November 2026 — penyeragaman jalur edit brand.**
> - Kelima halaman brand kini memakai satu renderer (`BrandPageView`) dan membaca **seluruh** isinya dari CMS: logo, tagline, intro, judul tabel, menu, koordinat peta, alamat, dan nomor WhatsApp.
> - Menu dipindah dari file lokal ke `sections[type=menu].menuPanels[]` (Samsara 36 halaman, Acasa 2, Svarga 1).
> - Field baru `world.whatsapp` (schema + Studio sudah di-deploy).
> - Grove & Outpace **tidak lagi `noIndex`** dan sudah masuk sitemap (11 URL); kontennya tetap belum lengkap.
> - Menu Grove & Outpace menampilkan placeholder "Menu coming soon" sampai panelnya diisi.

Dokumen ini untuk orang atau agency yang mengambil alih website. Baca juga:

- `DOCUMENTATION.md` - arsitektur, konten, deploy, script.
- `MAINTENANCE.md` - operasi harian dan troubleshooting.
- `ROLLBACK.md` - langkah rollback production.
- `RUNBOOK.md` - insiden: Sanity, Vercel, DNS/SSL, token, form.
- `ASSETS.md` - lisensi dan kepemilikan aset.

---

## 1. Ringkas

- Website profil lima brand: **Samsara, Svarga, Acasa, Outpace, Grove**.
- CMS Sanity adalah **sumber kebenaran** untuk konten. Tidak ada sinkronisasi kode → CMS.
- Tidak ada backend, login, form, atau database sendiri. Kontak memakai WhatsApp dan Google Form.
- Outpace & Grove **sudah terindeks** (sejak 14/11) meskipun kontennya belum lengkap: menu masih placeholder, alamat/logo/jam menyusul.
- Repo website dan studio **publik**; jangan pernah commit arsip Sanity, token, atau dokumen pribadi.
- **Isi `docs/` ikut terbaca publik.** Jangan menaruh nomor atau alamat asli, nama orang, kredensial, atau perintah siap-salin (mis. contoh `curl`) di dalamnya. Rujuk ke Studio (**World → 7 - Location & Map**) atau dokumentasi resmi sebagai gantinya, dan pakai angka yang jelas palsu untuk contoh format. Berlaku juga untuk riwayat lama: rapikan saat dokumen itu disentuh.

---

## 1a. Di mana mengubah apa — halaman brand

Semua lewat **Studio → Brands & Brand Pages — World → pilih brand**. Tidak ada lagi teks brand yang perlu diubah di kode.

| Yang ingin diubah | Field |
|---|---|
| Logo besar di atas | **Brand Logo** (grup **2 - Listing & Navigation**) |
| Kalimat di bawah logo | **Tagline** (grup **2 - Listing & Navigation**) |
| Paragraf pembuka | grup **4 - Intro & Specifications** → **Intro Paragraph** |
| Judul + isi tabel | grup **4 - Intro & Specifications** → **Specifications Heading** + **Specifications** |
| Menu | grup **6 - Menu** → **Menu Panels** (1 panel = 1 halaman; gaya di **Menu Style**) |
| Peta | grup **7 - Location & Map** → Latitude / Longitude / Zoom |
| Alamat & jam buka | grup **7 - Location & Map** → Address / Opening Hours |
| Nomor WhatsApp | grup **7 - Location & Map** → WhatsApp Number |
| Tombol | grup **8 - Contact & Links** → Action Buttons |
| Foto utama & galeri | **Card Image** (grup 2) dan **Gallery** (grup 3 - Hero) |

---

## 2. Yang berjalan otomatis

| Apa | Di mana | Kapan |
|---|---|---|
| Build & deploy | Vercel | Setiap push ke `master` |
| Gate build | `website/scripts/should-build.mjs` | Saat Vercel build |
| CI: `npm ci`, lint, test, audit produksi, build | GitHub Actions `ci.yml` | Push + pull request |
| Smoke test 77 cek | GitHub Actions `smoke.yml` | Harian 08:00 WIB + manual |
| Uptime 200 + sitemap | GitHub Actions `uptime.yml` | Tiap 15 menit |
| Alert | Issue GitHub → email pemilik repo | Saat smoke/uptime gagal |

Catatan: **workflow terjadwal GitHub bisa dinonaktifkan otomatis** setelah repo tidak aktif selama 60 hari. Kalau situs dibekukan, cek tab **Actions** secara berkala atau pasang monitor eksternal.

`should-build.mjs` hanya dipakai Vercel. Kalau file itu dihapus, hapus juga `ignoreCommand` di `vercel.json`; kalau tidak, deploy berikutnya bisa gagal.

---

## 3. Yang manual

| Tugas | Siapa | Catatan |
|---|---|---|
| Ubah konten | Editor Studio | Production: `/production`; staging: `/staging` |
| Backup dataset | Pemilik / admin | `studio/scripts/backup-and-upload.ps1`; harian 09:00 via Task Scheduler, lalu upload ke Drive |
| Restore drill | Pemilik / admin | Minimal 3–6 bulan sekali; lihat `DOCUMENTATION.md` §14 |
| Rollback production | Pemilik / admin | Ikuti `ROLLBACK.md`; sudah diuji 14/11/2026 |
| Perpanjang domain/plan | Pemilik | Vercel, Sanity, domain/DNS |
| Cabut/rotasi token | Pemilik | Sanity Manage → API → Tokens |

Backup berjalan harian pukul 09:00 lewat Windows Task Scheduler `Samsara - Sanity Backup`, membuat arsip lokal lalu mengunggahnya ke Google Drive. Kalau PC mati, task dijalankan saat tersedia berikutnya; tetap cek `backup.log` dan Drive secara berkala.

---

## 4. Akun dan kepemilikan — isi saat serah terima

| Aset | Pemilik baru | Akses | Catatan |
|---|---|---|---|
| GitHub repo website | *belum ditetapkan* | Admin/owner | `albiruby/samsaragroup-website` |
| GitHub repo studio | *belum ditetapkan* | Admin/owner | `albiruby/samsaragroup-sanity` |
| Vercel team/project | *belum ditetapkan* | Owner/member | project `samsaragroup`; saat ini Hobby |
| Sanity project | *belum ditetapkan* | Admin/editor | project `p5zu5azj` |
| Domain & DNS | *belum ditetapkan* | Registrar/DNS | `samsara.id` **diparkir “For Sale”** dan expires 30 Nov 2026; produksi masih `samsaragroup.vercel.app` |
| Google Drive backup | *belum ditetapkan* | Folder terbatas | remote rclone `samsara-drive` |
| Email alert | *belum ditetapkan* | Pemilik repo GitHub | penerima issue smoke/uptime; backup alert belum ada |
| Password manager | *belum ditetapkan* | — | 2FA + recovery code |

Jangan mengirim password lewat chat. Gunakan undangan akun, 2FA, dan password manager.

---

## 5. Langkah serah terima

1. Undang pemilik baru ke GitHub, Vercel, dan Sanity sebagai **owner/admin**.
2. Pindahkan billing Vercel/Sanity dan perpanjangan domain.
3. Ganti penerima notifikasi issue GitHub ke email pemilik baru.
4. Tentukan siapa yang menjalankan backup; lakukan satu backup + restore drill.
5. Token Sanity: token Editor `opencode write` **masih aktif** (Never expire) dan harus dicabut sebelum/saat serah terima. Website membaca dataset publik tanpa token; Studio memakai OAuth. Buat token baru hanya bila diperlukan, dengan expiry dan role minimal, lalu cabut setelah selesai.
6. Verifikasi: push perubahan kecil → CI hijau → Vercel deploy → `npm run smoke` 77/77.
7. Kalau pindah domain: ubah `NEXT_PUBLIC_SITE_URL`, default URL di `scripts/smoke.mjs`, dan `BASE` di `uptime.yml`.
8. Baca `ROLLBACK.md`; jadwalkan uji rollback pertama.

---

## 6. Script yang ada setelah 25/10/2026

| Lokasi | Script | Fungsi |
|---|---|---|
| `website/scripts/` | `smoke.mjs` | cek cepat produksi |
| `website/scripts/` | `should-build.mjs` | Gate build Vercel |
| `studio/scripts/` | `backup-dataset.ps1` | Backup lokal, simpan 14 |
| `studio/scripts/` | `backup-and-upload.ps1` | Backup + upload Drive, simpan 7 |
| root | `Dev.cmd`, `dev-launcher.ps1` | Jalankan website + Studio lokal |

`sync-hardcode-to-cms.mjs` **dihapus 25/10**. Tidak ada lagi audit drift kode ↔ CMS; konten hanya lewat Studio.

Workflow: `ci.yml`, `smoke.yml`, `uptime.yml` di `website/.github/workflows/`.

---

## 7. Kalender perawatan

### Otomatis

- Setiap push: CI + Vercel.
- Harian: smoke.
- Tiap 15 menit: uptime.

### Bulanan

- Cek issue GitHub yang terbuka.
- Pastikan backup terbaru ada di lokal dan Drive.
- Cek penggunaan Vercel/Sanity; pastikan plan masih cukup.
- Review `npm audit --omit=dev` bila ada perubahan dependency.

### 3–6 bulan

- Jalankan restore drill ke `staging`.
- Uji rollback production.
- Review akses akun dan token.
- Audit konten (Outpace/Grove, jam buka, social image).

### Tahunan

- Perpanjang domain dan plan.
- Review legal/privacy.
- Review dependency major.

---

## 8. Darurat

1. Buka `ROLLBACK.md`.
2. Cek `npm run smoke` dan issue GitHub.
3. Kalau kode bermasalah: rollback deployment di Vercel, lalu verifikasi.
4. Kalau data bermasalah: **jangan** restore production tanpa backup dan persetujuan; gunakan history dokumen Sanity bila hanya satu dokumen.
5. Catat insiden dengan template di `ROLLBACK.md` §7.

---

## 9. Gap yang masih terbuka

- Domain masih `samsaragroup.vercel.app`; domain sendiri belum ada.
- Privacy policy: **Accepted Risk** (pemilik, 18 Nov 2026) — tidak dibuat.
- Outpace & Grove terindeks, tetapi belum lengkap: menu placeholder, alamat/logo/jam belum ada.
- Jam buka (`world.hours`) **sengaja kosong** di semua brand — field opsional; jadwal lengkap lewat **OPEN IN MAPS** (Google Maps).
- Career masih 6 lowongan dummy; Events masih 0 dokumen.
- Staging **publik**; jangan unggah dokumen pribadi.
- Rollback runbook ada dan sudah diuji 14/11/2026.
- Monitoring eksternal belum dipasang; alert hanya lewat GitHub.
- Backup harian 09:00 via Task Scheduler + Drive; restore drill 26/11/2026 lulus.
- Token Editor `opencode write` masih aktif; cabut sebelum handover.
- Satu suite regresi keamanan ada (`scripts/brand-visibility.test.mjs`); unit/integration test lain belum. `typecheck` jalan untuk Studio (CI), website hanya lint + build + test.
- Dependensi build-time Studio: **Accepted Risk** (15 Des 2026) — **0 high** + 14 moderate (`@oclif/core@4.14.0` → `minimatch@10.2.6`), bukan bundle browser. Sanity v7 menghapus rantai `tar`/`skills`/`css-what` yang sebelumnya high. Gate `npm run audit` ada di repo studio; review Maret 2027 atau saat Sanity CLI memakai `@oclif/core` 5. Website: 0 temuan.

---

## 10. Checklist serah terima

- [ ] GitHub website & studio sudah diakses pemilik baru.
- [ ] Vercel project/team sudah diakses pemilik baru.
- [ ] Sanity project + Studio sudah diakses pemilik baru.
- [ ] Domain/DNS dan billing sudah dialihkan.
- [ ] Email alert sudah diarahkan ke pemilik baru.
- [ ] Backup owner ditunjuk; satu backup berhasil dibuat. *(backup + upload 26/11/2026 sukses; owner belum ditetapkan)*
- [ ] Restore drill berhasil. *(drill 26/11/2026 lulus; ulangi saat handover)*
- [ ] Token Sanity `opencode write` sudah dicabut; `tokens list` = 0.
- [ ] `ROLLBACK.md` sudah dibaca; uji rollback dijadwalkan.
- [x] `npm run smoke` 77/77 (26/11/2026).
- [ ] Pemilik baru tahu: konten lewat Studio, bukan lewat kode.
- [ ] Baca `CHANGELOG.md` (riwayat rilis) dan `DOCUMENTATION.md` (referensi teknis).
