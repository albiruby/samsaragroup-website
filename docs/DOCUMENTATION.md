# DOCUMENTATION.md — Samsara Group Website

Dokumentasi lengkap proyek website **Samsara Group**: arsitektur, model konten CMS, aturan bisnis, cara menjalankan, deploy, cookbook, dan jebakannya.

> **Status dokumen:** disusun 13 Oktober 2026, **diperbarui 26 November 2026** — website versi **1.1.2**, Studio versi **1.0.2**.
> **Lokasi file:** `website\docs\DOCUMENTATION.md` — **di dalam repo website, jadi ikut version control.**
> **Dokumen pendamping (semuanya di folder `docs\` ini):** `HANDOVER.md` (serah terima), `MAINTENANCE.md` (operasional ringkas), `ROLLBACK.md` (rollback), `RUNBOOK.md` (insiden), `ASSETS.md` (lisensi aset), `Sanity-CMS-GUIDE.md` (panduan editor CMS).

> **Pembaruan 4 November 2026 - audit Run 3.** Yang berubah dari kode:
> - Gate metadata dan gate badan halaman pada lima halaman brand statis disamakan.
> - `images.remotePatterns` dihapus; tidak ada `next/image` di `src/`.
> - `uptime.yml` memakai delimiter `GITHUB_OUTPUT` acak.
> - Actions di ketiga workflow dipin ke commit SHA.
> - Studio: Vision hanya di workspace staging, `autoUpdates: false`, URL skema dibatasi `https`.
> - `backup-dataset.ps1 -PurgeBefore` membaca tanggal dari nama arsip, bukan `LastWriteTime`.
> - Arsip `production-2026-10-18_1808.tar.gz` sudah dihapus; Drive hanya menyimpan arsip pasca-pembersihan.
> - Sisa pekerjaan pemilik: ACL folder Drive, visibilitas dataset, dan client_id rclone sendiri (shared client_id rclone berhenti berfungsi selama 2026).

---

## Daftar isi

1. [Ringkasan proyek](#1-ringkasan-proyek)
2. [Peta repositori & folder](#2-peta-repositori--folder)
3. [Arsitektur & stack](#3-arsitektur--stack)
4. [Alur data](#4-alur-data)
5. [Routing & halaman](#5-routing--halaman)
6. [Komponen](#6-komponen)
7. [Model konten CMS](#7-model-konten-cms)
8. [Aturan & konvensi](#8-aturan--konvensi)
9. [Keamanan & konfigurasi teknis](#9-keamanan--konfigurasi-teknis)
10. [Variabel lingkungan](#10-variabel-lingkungan)
11. [Menjalankan lokal](#11-menjalankan-lokal)
12. [Deploy](#12-deploy)
13. [Cookbook — tugas umum](#13-cookbook--tugas-umum)
14. [Script](#14-script)
15. [Jebakan & peringatan](#15-jebakan--peringatan)
16. [Utang teknis](#16-utang-teknis)
17. [Checklist mengubah sesuatu](#17-checklist-mengubah-sesuatu)
18. [Perubahan kontrak Studio dan Website — 18 Oktober 2026](#18-perubahan-kontrak-studio-dan-website--18-oktober-2026)
19. [Menambah brand baru — perubahan paling berdampak](#19-menambah-brand-baru--perubahan-paling-berdampak)
20. [Keputusan konten — 19 Oktober 2026](#20-keputusan-konten--19-oktober-2026)
21. [Yang masih kurang — satu daftar lengkap](#21-yang-masih-kurang--satu-daftar-lengkap-19-oktober-2026)

---

## 1. Ringkasan proyek

Website profil/hospitality **Samsara Group** — sebuah *cultural institution & lifestyle house* di Bogor — berisi lima brand:

| Brand | Tagline | Slug |
|---|---|---|
| **Samsara** | The Listening Room | `samsara` |
| **Svarga** | The Heritage Table | `svarga` |
| **Acasa** | The Leisure Retreat | `acasa` |
| **Outpace** | The Runners Club | `outpace` |
| **Grove** | The City Backyard | `grove` |

**URL produksi (sementara):** <https://samsaragroup.vercel.app>
> ⚠️ `samsaragroup.com` **bukan milik kita** — domain itu dipegang pihak lain (GoDaddy, WordPress perusahaan pelayaran India). Jangan pernah dipakai sebagai `NEXT_PUBLIC_SITE_URL`.
**Studio (CMS):** <https://samsaragroup.sanity.studio/> — produksi di `/production`, staging di `/staging`
**Sanity:** project `p5zu5azj`, dataset `production`

Halaman website: Home, About, Brands, lima halaman brand, Events, Career, Contact, plus template dinamis `[slug]` untuk brand baru.

---

## 2. Peta repositori & folder

### 2.1 Dua repo Git

| Bagian | Lokasi lokal | Remote | Hosting |
|---|---|---|---|
| **Website** | `\website\` | `github.com/albiruby/samsaragroup-website` (`master`) | Vercel (auto-deploy tiap push ke `master`) |
| **Studio (CMS)** | `\studio\` | `github.com/albiruby/samsaragroup-sanity` (`master`) | Sanity hosting |

Keduanya repo terpisah dengan riwayat commit sendiri. Folder induk `Samsara Group Website\` **bukan** repo Git.

### 2.2 Struktur website

```
website/
├── docs/                          dokumentasi proyek (DOCUMENTATION.md, MAINTENANCE.md, ...)
├── src/
│   ├── app/
│   │   ├── layout.js              metadata global, JSON-LD Organization, providers
│   │   ├── page.js                homepage
│   │   ├── about|brands|career|contact|events/page.js
│   │   ├── samsara|svarga|acasa|outpace|grove/page.js   ← route tipis → BrandPageView
│   │   ├── [slug]/page.js         ← template brand CMS (brand baru)
│   │   ├── globals.css            token Tailwind v4 + utilitas
│   │   ├── sitemap.js  robots.js  not-found.js  error.js  icon.png
│   ├── components/                ~30 komponen (lihat §6)
│   ├── lib/
│   │   ├── site.js                SITE_URL, siteUrl, safeUrl, ogImages, openGraphFor, ctaLabel
│   │   ├── brands-copy.js         BRAND_COPY (nama, tagline kartu, disiplin) — dipakai dropdown & homepage
│   │   ├── brand-pages.js         cadangan teks/foto/koordinat untuk halaman brand (CMS mati)
│   │   ├── brand-page.js          loadBrand() + brandMetadata() untuk kelima halaman brand
│   │   └── jsonld.js              jsonLdHtml() — escape <, >, U+2028/9
│   ├── sanity/lib/
│   │   ├── client.ts              klien Sanity (tokenless, useCdn)
│   │   ├── queries.ts             semua GROQ + hydrateWorld()
│   │   ├── brands.ts              getBrandCards(), getBrandNav(), isPublic()
│   │   └── image.ts               sizedUrl(), ogImageUrl()
│   └── proxy.js                   CSP nonce + security headers (pengganti middleware)
├── public/                        gambar lokal — satu folder per brand: `ASSETS-<BRAND>` (§2.2a)
├── scripts/                       skrip sinkronisasi & utilitas (lihat §14)
├── next.config.mjs                images.remotePatterns + headers
├── vercel.json                    ignoreCommand — lewati build untuk commit docs-only (§12.1)
├── .env.local                     kredensial (tidak ter-commit)
└── .env.example                   contoh
```

### 2.2a Folder aset `public/` — konvensi `ASSETS-<BRAND>`

Tidak ada gambar di akar `public/` selain `og-default.png` dan berkas verifikasi Google. Setiap brand menempati satu folder, huruf besar, dengan tanda hubung:

```
public/
├── ASSETS-SAMSARA/   21 berkas — 16 foto ambience + 5 logo
│   └── logo/         samsara-black/white (1200 + 480) + source/samsara-black.png
├── ASSETS-SVARGA/    12 berkas — 7 foto galeri + 5 logo
│   └── logo/         svarga-black/white (1200 + 480) + source/svarga-black.webp
├── ASSETS-ACASA/     12 berkas — 6 foto galeri + 5 logo + 1 foto jam buka
│   └── logo/         acasa-black/white (1200 + 480) + source/acasa-black.webp
├── ASSETS-OUTPACE/   6 berkas — logo hitam/putih (1200 + 480) + 2 source PNG
├── ASSETS-GROVE/     6 berkas — logo hitam/putih (1200 + 480) + 2 source PNG
├── google4a3c3d93edab2ca5.html     verifikasi Google Search Console — jangan dihapus
└── og-default.png                  gambar Open Graph bawaan
```

Semua logo brand sekarang mengikuti pola yang sama:

```
ASSETS-<BRAND>/logo/<brand>-black.webp
ASSETS-<BRAND>/logo/<brand>-black-480.webp
ASSETS-<BRAND>/logo/<brand>-white.webp
ASSETS-<BRAND>/logo/<brand>-white-480.webp
ASSETS-<BRAND>/logo/source/<brand>-black.*    (jika sumber asli tersedia)
```

Menu 36 halaman, thumbnail, dan foto cadangan yang tidak lagi dirujuk **tidak ada di repo** sejak 17/11. Salinannya disimpan di luar repo: `source-assets/public-archive/` (105 file, 12,4 MB).

`ASSETS-OUTPACE` dan `ASSETS-GROVE` sekarang punya folder sendiri dengan pola logo yang sama. Foto hero kedua brand tetap dibaca dari CMS; saat CMS kosong, hero-nya jatuh ke kolam foto Samsara.

**Huruf besar itu disengaja, dan penting.** Windows tidak membedakan huruf besar/kecil; Vercel (Linux) membedakannya. Menulis `/assets-samsara/…` akan jalan di lokal tapi **404 di produksi**.

Nama folder lama masih hidup sebagai **redirect permanen** di `next.config.mjs` (`redirects()`), supaya URL gambar yang sudah terindeks Google atau dipakai di luar tidak mati:

| URL lama | Dialihkan ke |
|---|---|
| `/ambiencesamsara/*` | `/ASSETS-SAMSARA/ambience/*` |
| `/menusamsara/*` | `/ASSETS-SAMSARA/menu/*` |
| `/assetacasa/*` | `/ASSETS-ACASA/*` |
| `/assetsvarga/*` | `/ASSETS-SVARGA/*` |
| `/Black%20Logo%20Samsara/*` | `/ASSETS-SAMSARA/logo/*` |
| `/White%20Logo%20Samsara/*` | `/ASSETS-SAMSARA/logo/*` |
| `/ASSETS-SAMSARA/logo/blackfullsamping*` | `/ASSETS-SAMSARA/logo/samsara-black*` |
| `/ASSETS-SAMSARA/logo/whitefullsamping*` | `/ASSETS-SAMSARA/logo/samsara-white*` |
| `/ASSETS-SVARGA/Svarga%20logo%20black*` | `/ASSETS-SVARGA/logo/svarga-black*` |
| `/ASSETS-ACASA/logoacasahitam*` | `/ASSETS-ACASA/logo/acasa-black*` |
| `/ASSETS-ACASA/Main%20Logo3-480.webp` | `/ASSETS-ACASA/logo/acasa-white-480.webp` |

Aturan yang memakai `%20` di `source`, bukan spasi literal: Next mencocokkan `source` terhadap pathname yang masih ter-encode, jadi spasi tidak akan pernah cocok.

Karena redirect ini meredam kesalahan, **status HTTP tidak membuktikan tidak ada rujukan lama yang tertinggal**. Setiap kali folder aset diubah lagi: grep seluruh `src/` untuk nama lama dan pastikan hasilnya nol.

### 2.3 Struktur Studio

```
studio/
├── schemaTypes/
│   ├── index.ts                   daftar tipe yang didaftarkan
│   ├── world.ts                   dokumen brand (10 grup)
│   ├── homePage.ts aboutPage.ts eventsPage.ts
│   ├── event.ts  career.ts  careerPage.ts
│   ├── contactInfo.ts             arsip (tanpa menu)
│   ├── carouselImage.ts  brandNav.ts
├── components/SuggestionTextInput.tsx   input teks dengan saran
├── sanity.config.ts               projectId, dataset, struktur "Konten Website", template
├── sanity.cli.ts                  studioHost: samsaragroup
```

### 2.4 Folder induk (bukan repo)

Folder induk hanya menampung hal yang **tidak boleh** atau **tidak perlu** masuk repo.

| Item | Keterangan |
|---|---|
| `website\` | repo website — termasuk `docs\` di dalamnya |
| `studio\` | repo Studio (CMS) |
| `source-assets\` | aset mentah: `acasa\`, `samsara\`, `svarga\`, `svvara\`, `logosamsara\`, `2026 Samsara Menu Images\`. **Tidak dirujuk kode** — versi terbitnya sudah dikonversi ke `public\` |
| `backups\` | arsip backup Sanity (±28,6 MB/berkas, simpan 14 terbaru) + salinan terbaru di Google Drive. **Tidak boleh masuk repo** — repo publik |
| `screenshots\` | artefak screenshot: `desktop\`, `tablet\`, `mobile\`, `responsive\` |
| `samsara-ad\` | **sudah tidak ada** di folder induk saat dokumen ini diperbarui. Dulu proyek Node/HyperFrames terpisah dengan `package.json` + `dist\` sendiri |
| `.agents\` | bundel skill agen + `skills-lock.json` |
| `_dev-logs\` | log `dev-launcher.ps1` — **infrastruktur hidup, bukan sampah** (dibuat ulang tiap launcher jalan) |
| `dev-launcher.ps1`, `Dev.cmd` | launcher dev (website + studio sekaligus) |

---

## 3. Arsitektur & stack

| Lapis | Teknologi |
|---|---|
| Framework | **Next.js 16.5.3** (App Router, Turbopack) |
| UI | **React 19.2.8**, **Tailwind CSS v4** (`@tailwindcss/postcss`) |
| CMS | **Sanity v7** (`@sanity/client` ^8) + Studio v7 |
| Peta | **Leaflet** 1.9 (tile OpenStreetMap) |
| Analitik | `@vercel/analytics`, `@vercel/speed-insights` |
| Dev tool | Playwright lewat MCP (screenshot; bukan dependensi repo) |
| Runtime | Node.js **24.22.1+** (`.nvmrc`), `engines.node: 24.x` |
| Deploy | Vercel (website), Sanity hosting (Studio) |

### 3.1 Konsep inti: dua lapis konten

Ini hal yang paling sering membingungkan, jadi perlu dipahami dulu.

| Lapis | Isi | Cara ubah | Muncul di web |
|---|---|---|---|
| **CMS** | dokumen di dataset `production` | Studio, tanpa deploy | ~1 menit (`revalidate: 60`) |
| **Hardcoded** | teks/gambar di file `.js` | ubah kode → push | setelah Vercel deploy (~1–3 menit) |

Banyak bagian halaman punya **dua-duanya**, dengan pola:

```js
{ world?.description || "Housed in a preserved Dutch-colonial building ..." }
```

Artinya:
- Field CMS **ada isinya** → nilai CMS yang tampil.
- Field CMS **kosong / CMS error** → teks hardcoded lama yang tampil.

**Konsekuensi:** mengosongkan field di Studio **tidak** menghapus apa pun — ia mengembalikan teks bawaan. Untuk benar-benar menghilangkan sesuatu, ubah kodenya.

**Pembaruan 14 November 2026.** Kelima halaman brand kini membaca **seluruh** isinya dari CMS: logo, tagline, paragraf intro, judul tabel spesifikasi, menu, koordinat peta, alamat, dan nomor WhatsApp. Teks cadangan tidak lagi ditulis di masing-masing halaman, melainkan di satu berkas: `src/lib/brand-pages.js`. Jadi "lapis hardcoded" untuk halaman brand sekarang hanya berfungsi sebagai jaring pengaman saat CMS mati — bukan lagi jalur edit kedua.

### 3.2 Halaman brand mapan dan brand baru

| | Halaman brand mapan (5) | Brand baru (`[slug]`) |
|---|---|---|
| File | `src/app/{samsara,svarga,acasa,outpace,grove}/page.js` | `src/app/[slug]/page.js` |
| Renderer | `src/components/BrandPageView.jsx` | `src/components/BrandPageView.jsx` (sama) |
| Sumber | dokumen `world` (CMS); cadangan di `src/lib/brand-pages.js` | **sepenuhnya** dokumen `world` |
| Layout | **dua kolom**: copy + spesifikasi di kiri, foto portrait di kanan | **dua kolom** (sama) |
| Route menang | route statis menang atas `[slug]` | hanya untuk slug yang belum punya route statis |
| Menegakkan `status`/`featured`? | ya | ya |

Karena route statis selalu menang, **brand baru tidak boleh memakai slug** `samsara`, `svarga`, `acasa`, `outpace`, `grove` — sudah diblokir di schema (lihat §8.6).

---

## 4. Alur data

```
Sanity dataset "production"
        │  GROQ (useCdn: true, apiVersion 2026-09-19)
        ▼
src/sanity/lib/client.ts            ← tokenless, aman untuk server & client
        │
        ▼
src/sanity/lib/queries.ts           ← getEvents, getWorlds, getWorldBySlug, getBrandNavConfig,
        │                             getCareers, getCareerPage, getContactWorlds, getCarouselImages
        │  WORLD_CARD_PROJECTION untuk kartu/nav; WORLD_PROJECTION untuk halaman brand
        ▼
src/sanity/lib/brands.ts            ← getBrandCards(), getBrandNav(), filter isPublic()
        │
        ▼
src/app/**/page.js  +  src/components/**  (BrandPageView, BrandActions, BrandHours, HeroCarousel, LeafletMap, ...)
```

Poin teknis:

- **HTML dirender per request** karena nonce CSP; `force-dynamic` hanya tersisa di `sitemap.js`. Setiap `client.fetch` diberi `next: { revalidate: 60 }`, dan route `[slug]` memakai `revalidate = 60` yang sama supaya brand yang dihapus berhenti menjawab 200.
- **Semua `get*` menangkap error** dan mengembalikan nilai aman (`[]` / `null`), jadi CMS down tidak menjatuhkan halaman.
- **Halaman brand membaca field top-level** (`description`, `specifications[]`, `features[]`, `menuPanels[]`, dan field lokasi `city`, `locationLabel`, `address`, `whatsapp`, `hours`, `mapLat/Lng/Zoom`). Satu dokumen `world` = satu lokasi. Tidak ada lagi `sections[]` atau `outlets[]` yang perlu di-hydrate; form Studio dan template memakai daftar field yang sama.
- **`BrandPageView`** adalah satu-satunya renderer kelima brand mapan. Halaman route tinggal memanggil `loadBrand()` dan meneruskan `world` + konfigurasi cadangan.
- **`getBrandCards()` dan `getBrandNav()` punya fallback berbeda** — daftar seed lokal, supaya CMS down tidak membuat `/brands` kosong atau dropdown mati.

---

## 5. Routing & halaman

| Route | File | Sumber data |
|---|---|---|
| `/` | `app/page.js` → `HomePage.js` | dokumen `homePage` + maksimal 6 brand dari `homePage.brands`; marquee dari `carouselImage` placement `home` |
| `/about` | `app/about/page.js` | dokumen `aboutPage` (fallback literal di berkas) |
| `/brands` | `app/brands/page.js` | `getBrandCards()` |
| `/samsara` | `app/samsara/page.js` → `BrandPageView` | dokumen `world` (lihat §5.1) |
| `/svarga` | `app/svarga/page.js` → `BrandPageView` | idem |
| `/acasa` | `app/acasa/page.js` → `BrandPageView` | idem |
| `/outpace` | `app/outpace/page.js` → `BrandPageView` | idem |
| `/grove` | `app/grove/page.js` → `BrandPageView` | idem |
| `/events` | `app/events/page.js` | `getEvents()` — semua event, urut `date` desc |
| `/career` | `app/career/page.js` | `getCareerPage()` + `getCareers()` (status `active`) |
| `/contact` | `app/contact/page.js` | `getContactWorlds()` → satu baris per `world`, daftar flat tanpa heading kota; search + 5 baris per halaman, pager muncul jika >5; fallback 3 lokasi saat CMS mati |
| `/[slug]` | `app/[slug]/page.js` | dokumen `world` penuh — **brand baru** |
| `/sitemap.xml` | `app/sitemap.js` | `getBrandCards()` + daftar statis |
| `/robots.txt` | `app/robots.js` | statis |

Ada juga `app/error.js` dan `app/not-found.js`.

### 5.1 Sumber tiap bagian halaman brand

Sejak 14 November 2026 kelima brand memakai renderer yang sama (`BrandPageView`). Tabel ini berlaku untuk **semua** brand; perbedaannya hanya isi CMS, bukan kode.

| Bagian | Field CMS | Kalau kosong / CMS mati |
|---|---|---|
| Eyebrow hero | `heroEyebrow` | `BRANDS` |
| Logo besar | `logo` (gambar) | file lokal Samsara/Svarga/Acasa; Grove & Outpace → nama sebagai teks |
| Tagline | `tagline` | teks di `src/lib/brand-pages.js` |
| Hero carousel | `gallery[]` | 4 foto lokal per brand |
| Paragraf intro | `description` | teks di `brand-pages.js` |
| Judul tabel | `specsHeading` | `AT A GLANCE` / `GOOD TO KNOW` / `OFFERINGS` / `SPECIFICATIONS` |
| Isi tabel | `specifications[]` | daftar di `brand-pages.js` |
| Kartu fitur | `featuresHeading` + `features[]` | tidak dirender (hanya Outpace punya) |
| Foto kolom kanan | `image` | file lokal per brand |
| Tombol aksi | `ctas[]` + `instagramUrl` | `actions` di `brand-pages.js` |
| Gambar preview sosial | `socialImage` | foto brand; dipotong 1200×630 JPEG oleh `ogImageUrl()` |
| Menu | `menuHeading` + `menuStyle` + `menuPanels[]` | `menuStyle`: `auto` (default; 1 tunggal, 2+ flipbook), `flipbook`, `grid`, atau `pager`. Placeholder **Menu coming soon** untuk Grove & Outpace; brand lain tanpa menu → tidak dirender |
| Peta FIND US | `mapHeading` + `mapLat/mapLng/mapZoom` | `coords` di `brand-pages.js` |
| Kota (metadata + search) | `city` + `locationLabel` | `brand-pages.js`; tidak tampil sebagai heading, tetap dipakai search dan alamat |
| Alamat | `address` | `brand-pages.js`; baris disembunyikan kalau tetap kosong |
| Nomor WhatsApp | `whatsapp` | `brand-pages.js`; baris disembunyikan kalau tetap kosong |
| Jam buka (opsional) | `hours[]` | tidak ada default; kosong → tidak dirender |

Isi menu mengikuti jumlah halaman: **1** halaman tampil tunggal di tengah, **2** halaman kiri–kanan, **3 atau lebih** menjadi page turner dengan tombol panah (tanpa strip thumbnail).

Label tabel spesifikasi tetap **sengaja berbeda** per brand, karena berasal dari `specsHeading` masing-masing.

Kondisi per 14 November 2026:

| Brand | Yang masih kosong |
|---|---|
| Samsara, Svarga, Acasa | jam buka (opsional, default kosong) |
| Outpace, Grove | menu, alamat, WhatsApp, jam buka, logo |

---

## 6. Komponen

Di `src/components/` (±30 file).

**Chrome & navigasi**

| Komponen | Fungsi |
|---|---|
| `Header.js` | header + nav desktop + dropdown BRANDS (buka saat hover) + tombol hamburger (`aria-label="Open menu"`) |
| `MobileMenu.js` | overlay menu layar kecil |
| `BrandsPanel.jsx` | isi dropdown BRANDS: maksimal 6 brand (`MAX_BRANDS`) lalu "See all N brands", kategori + nama brand, pencarian ke semua brand, foto + speciality brand yang disorot |
| `HomeHero.jsx` | layar pertama Home. Desktop dengan mouse: judul + logo brand kurasi, transparan; warna dan foto muncul saat disorot. Foto latar berganti tiap 3 detik (`ROTATE_MS`), berhenti saat brand disorot, dijeda, atau pengunjung memilih reduced motion. HP/tablet: judul + tombol ke kartu brand |
| `BrandStrip.jsx` | kartu foto brand yang digeser ke samping, hanya di HP/tablet (varian `pointer-desktop` di `globals.css`) |
| `Footer.js` | latar gelap — tagline + daftar brand (maks. 6), lalu nav halaman + Instagram, copyright, back-to-top |
| `ScrollProgressBar.js` | indikator progres scroll |
| `CustomCursor.js` | kursor kustom |

Footer memakai pola **sticky footer** (`globals.css`): `body` setinggi minimal `100svh`, `body` dan `main` adalah flex column, lalu `main > footer { margin-top: auto }`. Pada halaman pendek (Contact, Events) footer menempel di dasar viewport; halaman yang kontennya panjang tidak berubah. Halaman 404 sengaja tidak memakai footer.

**Konten**

| Komponen | Fungsi |
|---|---|
| `HomePage.js` | hero/about dari `homePage`; grid maksimal 6 brand kurasi + tile See All Brands |
| `BrandPageView.jsx` | renderer bersama kelima halaman brand: hero, carousel, fitur, kolom copy+spesifikasi, menu, peta/alamat/jam |
| `PageTitle.jsx` | `<h1>` halaman Brands, About, Events, Career, Contact |
| `BrandGrid.jsx` | kartu `/brands`; baris berisi 2 atau 3 brand, tidak pernah tersisa satu |
| `EventList.jsx` | baris event `/events`, tanggal di kiri |
| `CareerList.jsx` | daftar lowongan + filter departemen + tanggal **Posted at** |
| `HeroCarousel.js` | header foto halaman brand: galeri + logo di atas gradasi warna brand, bisa digeser (dot `aria-label="Go to image N"`) |
| `MenuGallery.js` | menu brand dari `menuPanels` + `menuStyle`: `auto` (1 tunggal, 2+ flipbook), atau paksa `flipbook`, `grid`, `pager` |
| `MenuFlipbook.jsx` | flipbook 3D (`page-flip`/StPageFlip, MIT): spread desktop maks 760px (portrait) / 1024px (landscape), single 380px, drag/swipe/tap/fling di mobile, keyboard, fullscreen, dan fallback **View all pages** |
| `ScrollMarquee.js` | marquee foto homepage |
| `ZoomableImage.js`, `ImageParallax.js` | zoom klik & parallax |

**Data & tema**

| Komponen | Fungsi |
|---|---|
| `BrandsProvider.jsx` | membagikan `brandNav` dari layout ke Header/Footer |

**Terhubung Sanity / interaktif**

| Komponen | Fungsi |
|---|---|
| `BrandActions.jsx` | baris tombol aksi brand (lihat §8.2) |
| `BrandHours.js` | blok jam buka dari `world.hours`; **tidak render apa pun kalau kosong** |
| `LeafletMap.js` | peta Leaflet (tile OSM); baru dimuat saat mendekati layar |

**Animasi**

| Komponen | Fungsi |
|---|---|
| `ScrollReveal.js` | animasi sekali saat pertama di-scroll; efek per halaman: `uncover` (foto Home), `draw` (garis About), `rise` (Events) |
| `HeadlineLines.jsx` | judul Home naik per baris sekali saat dibuka |
| `globals.css` `.logo-in`, `.photo-settle` | logo di Brands muncul bergantian; foto Career masuk ke bingkai. Contact dan halaman brand tanpa animasi masuk |
| `TextClipReveal.js` | reveal teks; saat ini hanya `<div>` passthrough tanpa logika |

---

## 7. Model konten CMS

Tujuh tipe dokumen, semuanya didaftarkan di `schemaTypes/index.ts`.

### 7.1 `world` — satu dokumen per brand

Dokumen terbesar, terbagi **10 grup** di Studio. Urutan grup sama dengan urutan halaman:

| Grup | Field |
|---|---|
| **1 - Identity** | `name`, `slug` |
| **2 - Listing & Navigation** | `tagline`, `speciality`, `brandColor`, `image`, `logo` |
| **3 - Hero** | `heroEyebrow`, `heroTitle`, `gallery[]` |
| **4 - Intro & Specifications** | `description`, `specsHeading`, `specifications[]` |
| **5 - Feature Cards** | `featuresHeading`, `features[]` |
| **6 - Menu** | `menuHeading`, `menuStyle`, `menuPanels[]` |
| **7 - Location & Map** | `mapHeading`, `mapLat`, `mapLng`, `mapZoom`, `address`, `whatsapp`, `hours[]` |
| **8 - Contact & Links** | `instagramUrl`, `ctas[]` (`kind`, `label`, `url`) |
| **9 - SEO** | `seoTitle`, `seoDescription`, `socialImage`, `noIndex`, `localBusinessType` |
| **10 - Publishing** | `order`, `status`, `featured` |

Field `categories` dihapus 19/10. Refactor 26/11 menghapus `sections`, `theme`,
dan `heroIntro`; `menuPanels` sekarang field top-level dan benar-benar dirender.

Catatan tipe masuk:

- `hours[]` = baris `{ label, value }`, **milik satu lokasi, bukan per hari**. Contoh: `Weekdays` / `10:00 - 22:00`, `Weekend` / `09:00 - 01:00`.
- `city`, `locationLabel`, `address`, `whatsapp`, `hours[]`, `mapLat/Lng/Zoom` = lokasi dokumen itu sendiri. Satu dokumen = satu lokasi. `/contact` menampilkan satu baris per dokumen sebagai daftar flat tanpa heading kota dan tanpa count total di atas; search mencocokkan brand/kota/alamat/WhatsApp/jam. Halaman menampilkan 5 baris sekaligus; kalau lokasi lebih dari 5, pager next/prev muncul di bawah daftar. Halaman brand memakai lokasi yang sama untuk FIND US.
- Cabang di kota lain = dokumen `world` baru dengan slug sendiri, mis. `samsara-jakarta`. Jangan menaruh dua lokasi dalam satu dokumen.
- `ctas[].kind` pilihan di Studio kini hanya tiga: `reservation`, `roomrate`, `instagram`. Kind `menu`, `location`, `career`, `links` sudah dibuang dari schema (lihat §8.2).
- `status`: `active` (tampil) / `draft` (404, hanya Studio) / `archived` (404, disimpan sebagai arsip). Default `active`.
- `featured`: boolean, default `true`. `false` membuat halaman brand 404.
- `order`: default 100; angka kecil tampil lebih dulu, kosong berarti paling akhir.
- `logo`: dipakai sebagai judul hero halaman brand. Kosong → nama brand tampil sebagai teks.
- `whatsapp`: nomor yang ditampilkan dan dipakai untuk tautan `wa.me`. Normalisasi ke format internasional dilakukan saat baca, jadi cukup satu nilai.
- `menuPanels[]`: **satu panel = satu halaman menu**. Jumlah panel menentukan tampilan otomatis (1 tunggal, 2+ flipbook).
- `menuStyle`: `auto` (default), `flipbook`, `grid`, atau `pager`. Pilih di Studio grup **6 - Menu** untuk memaksa tampilan; `auto` memakai flipbook untuk 2+ halaman.
- `localBusinessType`: tipe JSON-LD LocalBusiness. `none` = tidak ada schema; dipakai bila lokasi punya alamat atau WhatsApp.
- Validasi form: `whatsapp` harus 8–15 digit; `mapLat` dan `mapLng` harus diisi berpasangan; `menuPanels` maks 60, `hours` maks 6, `ctas` maks 4.

### 7.2 `event` — `/events`

`title`, `category`, `date`, `time`, `location`, `capacity`, `entry`, `description`, `image`, `link`.

- `link` = URL eksternal (Instagram, ticketing, registrasi). **Tidak ada halaman `/events/[slug]`** — detail diarahkan lewat `link`.
- Field `slug` dan `featured` **sudah dihapus** dari schema dan datanya (lihat §8.7).

### 7.3 `career` — satu dokumen per lowongan

Grup **1 - Role** (`title`, `department`, `brand`, `location`, `employmentType`), **2 - Description** (`summary`, `description`, `requirements[]`), **3 - Apply** (`applyUrl`), **4 - Publishing** (`isUrgent`, `status`, `order`, `postedAt`). `slug` dihapus 27/11 karena tidak dipakai URL/JSON-LD.

- Hanya `status = "active"` yang tampil.
- `brand` adalah **reference ke dokumen `world`** (mis. `Samsara Jakarta`). Kosong = lowongan tingkat grup. Nama world dipakai sebagai chip dan `hiringOrganization.name` di JSON-LD.
- `postedAt` kosong → website memakai tanggal hari ini.

### 7.4 `careerPage` — teks halaman `/career`

Grup: **Hero** (`eyebrow`, `title`, `intro`), **Listings** (`positionsHeading`), **Teks Bawah** (`emptyEyebrow`, `emptyHeadline`, `emptyMessage`, `emptyCtaLabel`, `applyNote`), **Apply** (`applyUrl` = Google Form default), **SEO** (`seoTitle`, `seoDescription`). `theme` dan `emptyCtaUrl` dihapus 27/11; tombol Teks Bawah memakai `applyUrl`.

### 7.5 `contactInfo` — legacy (tidak dipakai website)

`whatsapp[]` (`label`, `city`, `display`, `phone`), `addresses[]` (`label`, `address`), `hours` (string).

> **Legacy sejak 7 Desember 2026.** Halaman `/contact` sekarang membaca field lokasi di dokumen `world`; `contactInfo` hanya disimpan sebagai arsip, tidak dibuka dari sidebar Studio, dan tidak lagi memengaruhi website. Untuk mengubah nomor, alamat, atau jam, edit grup **7 - Location & Map** pada dokumen brand.

### 7.6 `carouselImage` — marquee homepage

`placement` (`home`), `title` (label internal, tidak tampil), `image`, `alt`, `brand`, `order`, `active`.

### 7.7 `brandNav` — dropdown BRANDS

`rows[]` (`title` + `brands[]`), `seeAllLabel`, `emptyLabel`.

- Urutan array = urutan baris.
- `title` kosong → dipakai `tagline` brand pertama di baris itu.
- Kalau dokumen ini kosong/tidak ada, baris **diturunkan otomatis** dari tiap brand (satu brand = satu baris).
- Label kosong = sembunyikan tautan.

---

## 8. Aturan & konvensi

### 8.1 Aturan publikasi brand — dan jebakannya

| Field | Efek |
|---|---|
| `status = active` | tampil |
| `status = draft` | hanya terlihat di Studio |
| `status = archived` | disembunyikan dari navigasi, **URL tetap hidup** |
| `featured = true` | masuk `/brands`, dropdown, sitemap |
| `featured = false` | **404** di halaman brand mana pun, termasuk lima brand mapan |

**Tidak ada lagi jebakan di sini.** Gate `status`/`featured` berlaku di template `[slug]` maupun kelima halaman brand mapan sejak 18/10/2026, dan sejak 14/11 keduanya memakai jalur yang sama (`BrandPageView`). Yang perlu diingat: brand `archived` hilang dari `/brands`, dropdown, footer, dan sitemap, dan URL brand-nya juga berhenti melayani halaman (404).

### 8.2 Aturan tombol brand (`BrandActions.jsx`)

- Semua cta dirender **dalam satu baris** (wrapping) di **bawah tabel spesifikasi**, gaya **outline** (border hitam, isi kosong).
- **Kind yang tersedia di Studio:** hanya `reservation`, `roomrate`, `instagram`. Kind `career`, `menu`, `location`, `links` sudah dibuang dari `CTA_LIST`, jadi editor tidak bisa lagi membuat tombol yang tak akan tampil.
  - `career` dulu ada karena situs sudah punya halaman `/career` sendiri.
  - `menu`, `location`, `links` dulu ada karena lokasi dipresentasikan lewat peta, bukan tombol.
- **Jaring pengaman:** `HIDDEN_KINDS` di `BrandActions.jsx` masih menyaring keempat kind itu saat render, supaya data lama atau penulisan lewat API tidak bisa memunculkannya.
- **Fallback kode** menambah kind `padel` dan `receptionist` (dipakai Acasa, bersama `roomrate`).
- CMS menang **per kind**: cta dari CMS memakai URL & label sendiri. Fallback hardcoded hanya mengisi kind yang belum ada dari CMS, dan ikut mengisi label yang dikosongkan (agar halaman yang sudah tayang dengan "OPEN IN MAPS" tidak berubah wording-nya).
- **Instagram tidak boleh dobel:** `world.instagramUrl` hanya ditambahkan bila CMS belum punya cta `kind: "instagram"`.
- **Label kosong** → dipakai default dari `CTA_LABELS` (`src/lib/site.js`): `RESERVATION`, `ROOM RATE`, `INSTAGRAM` — persis tiga kind yang bisa dipilih. Label default juga bisa ditulis di `ctaLabel()`.
- Kalau tidak ada cta sama sekali → **tidak dirender apa pun** (tanpa baris kosong). Berlaku untuk Outpace, Grove, dan brand baru.

### 8.3 Hero eyebrow

Kelima halaman brand membaca `world.heroEyebrow` dengan fallback **`"BRANDS"`**. Mengosongkan field di CMS berarti label kembali menampilkan `BRANDS`.

### 8.4 Posted At

`CareerList.jsx` memformat `postedAt`; kalau kosong, `career/page.js` memakai tanggal hari ini. Tanggal **Posted at** berada di bawah nama lowongan.

### 8.5 Jam buka (`BrandHours`)

- Sumber: `world.hours[]` (per kategori).
- **Opsional dan default kosong.** Tidak ada jam cadangan di kode: jadwal lengkap
  dan terbaru sudah ada di **OPEN IN MAPS**, jadi baris jam hanya muncul kalau
  editor benar-benar mengisinya.
- Dirender di blok **FIND US** kelima halaman brand — tidak bergantung pada ada/tidaknya section peta.
- Di `[slug]`, jam hanya muncul kalau brand itu punya section **Map**.
- **Kosong → blok tidak dirender sama sekali** (tidak ada judul/jarak kosong).

### 8.6 Slug terlarang (`RESERVED_SLUGS`)

Di `world.ts`, slug `samsara`, `svarga`, `acasa`, `outpace`, `grove` **ditolak** — kecuali oleh dokumen pemiliknya sendiri (ID `world-<slug>`). Jadi:

- `world-svarga` dengan slug `svarga` → lolos.
- Brand baru yang mengetik `svarga` → ditolak.
- `world-svarga` diganti jadi `acasa` → ditolak.

### 8.7 Field yang sudah dihapus

`event.slug` dan `event.featured` telah dihapus dari schema **dan** datanya di-unset (3 dokumen) — supaya tidak muncul error *Unknown field found*. Pola menghapus field Sanity: ubah schema → `unset` data lewat mutation API → verifikasi dengan GROQ `defined(field)`.

### 8.8 Penamaan & bahasa

- `BRAND_COPY` di `src/lib/brands-copy.js` adalah **satu sumber teks** untuk nama, tagline kartu, dan disiplin kelima brand (dipakai dropdown, homepage, seed fallback). Teks cadangan **halaman brand** ada di `src/lib/brand-pages.js` — dua berkas berbeda, jangan tertukar.
- Label antarmuka berbahasa Inggris; deskripsi field di Studio berbahasa Indonesia (untuk editor).

---

## 9. Keamanan & konfigurasi teknis

### 9.1 `src/proxy.js` — bukan `middleware.js`

Next.js versi ini memakai konvensi **`proxy.js`** untuk interceptor request. File ini:

- Membuat **nonce** per request (`crypto.randomUUID()` → base64).
- Menyusun **CSP** (`default-src 'self'`, `script-src` dengan nonce + `strict-dynamic`, img-src mengizinkan `images.unsplash.com`, `cdn.sanity.io`, `*.tile.openstreetmap.org`, `lh3.googleusercontent.com`; `frame-ancestors 'none'`; dst.).
- Menitipkan nonce lewat header request **`x-nonce`** agar `layout.js` bisa memasangnya di tag JSON-LD.
- `matcher` mengecualikan `_next/static`, `_next/image`, `favicon.ico`, `sitemap.xml`, `robots.txt`, dan request prefetch.

> Konsekuensi: setiap `<script>` inline (termasuk JSON-LD) **wajib** memakai `nonce`.

### 9.2 Header keamanan (`next.config.mjs`)

`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, dan `poweredByHeader: false`.

### 9.3 Aturan menulis kode aman

- **Jangan pernah** menaruh `SANITY_API_TOKEN` di mana pun di `src/` — tidak ada kode situs yang membutuhkannya, dan apa pun di bundel browser akan terekspos. Klien Sanity berjalan server-side saja.
- **Dataset `production` dan `staging` bersifat publik — keputusan 14/11.** Siapa pun yang tahu `projectId` + nama dataset bisa membaca seluruh dokumen lewat API, **termasuk draft**. Karena itu: jangan unggah dokumen pribadi, dan jangan menganggap `status: draft` sebagai kontrol kerahasiaan. `status`/`noIndex` hanya menyembunyikan dari tampilan, bukan dari API.
- JSON-LD **selalu** lewat `jsonLdHtml()` (meng-escape `<`, `>`, U+2028/9).
- URL absolut dari CMS disaring `safeUrl()` (hanya `http:`/`https:`); path internal (`/...`) dicek agar tidak diawali `//`. Sejak 23/10 ini juga berlaku untuk `home.aboutCtaHref`.
- `images.remotePatterns` di `next.config.mjs` saat ini **inert** — kode memakai `<img>` biasa, bukan `next/image`.

### 9.4 Ukuran gambar — selalu lewat `sizedUrl()`

`sizedUrl(source, width)` menambahkan `w` dan `q=70`, jadi CDN hanya mengirim sebesar yang dibutuhkan slot. Helper `urlFor()` yang mengembalikan **gambar orisinal** (mis. 1920 px) sudah dihapus 17/11 karena tidak dipakai lagi; metadata sosial memakai `ogImageUrl()`.

Aturannya: **ukur dulu slot-nya di browser, baru tentukan lebar.**

| Slot | Lebar | Terlihat di |
|---|---|---|
| Hero carousel | **1600** | halaman brand (CMS `gallery`) dan `[slug]` |
| Kolom kanan halaman brand | **1100** | `world.image` (slot render ±525 px) |
| Kartu `/events` | **1100** | slot render ±539 px |
| Logo | **480** | `world.logo`, kartu `/brands` |
| Marquee homepage | **640** | `src/app/page.js` |

**Aset lokal (24/10):** semua WebP >120 KB di `public/` di-re-encode ke lebar maksimum 1600 px — quality 76 untuk foto, 82 untuk menu. Total `public/` turun 28,1 MB → 17,3 MB; berkas terbesar 427 KB. Jangan menaikkan kembali tanpa mengukur LCP.

**Carousel brand (24/10):** hanya slide aktif + berikutnya yang dirender; setiap gambar memakai `srcSet` 480–1600 + `sizes="100vw"`. Auto-advance 8 detik agar tidak memicu kandidat LCP baru pada 4 detik. Jangan mengembalikan render semua slide.

**Halaman 404:** gambar di `not-found.js` wajib `loading="lazy"`. Next.js menyertakan boundary itu di setiap route, jadi `<img>` eager di sana ikut di-preload di semua halaman (±150 KB).

**Hero homepage** sengaja tetap 1600 px tanpa `srcSet`: gambarnya setinggi layar (`object-cover`), jadi HP portrait pun butuh lebar sekitar 1,5× tinggi layar.

**Cache aset lokal:** `/ASSETS-*` dikirim dengan `max-age=86400`. Nama file tidak memakai hash, jadi ganti nama file kalau penggantian harus langsung terlihat.

**Gambar SEO/OpenGraph** memakai `ogImageUrl()`, bukan `urlFor()`: dipotong ke **1200×630** dan dipaksa **JPEG**. Crawler sosial tidak merender WebP, jadi `ogImages()` akan mengganti URL WebP dengan gambar bawaan — karena itu formatnya harus JPEG.

Catatan penting saat mengukur: `cdn.sanity.io` **tidak** mengirim `Timing-Allow-Origin`, jadi Resource Timing API (`performance.getEntriesByType`) melaporkan `transferSize = 0` untuk gambar Sanity. Ukur dengan **HEAD + `Content-Length`**, bukan Resource Timing.

Hero Samsara kini memakai **galeri CMS** seperti brand lain, sehingga gambarnya di-resize lewat `sizedUrl(…, 1600)`. Fallback 4 foto lokal per brand (di `src/lib/brand-pages.js`) hanya dikirim kalau `world.gallery` kosong.

---

## 10. Variabel lingkungan

`.env.local` di repo website (tidak ter-commit):

| Variabel | Isi |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `p5zu5azj` |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` — di Vercel, target **Preview** memakai `staging` (§12.2) |
| `NEXT_PUBLIC_SITE_URL` | default `https://samsaragroup.vercel.app` (di `src/lib/site.js`) |

> **Catatan:** tidak ada token di `.env.local` maupun `.env.example`. Keduanya hanya berisi project ID, dataset, dan (contoh) URL situs. Di Vercel ada dua record untuk dataset: Production/Development = `production`, Preview = `staging`.

---

## 11. Menjalankan lokal

### Website

```bash
cd "website"
npm install
npm run dev          # biasanya http://localhost:3000
npm run lint         # harus 0 error
npm run build        # harus sukses sebelum push
```

### Studio

```bash
cd "studio"
npm install
npm run dev          # port 3333
npm run build        # cek schema
npm run deploy       # HANYA kalau schema berubah
```

> **CATATAN.** Tidak ada watcher atau skrip sinkronisasi. `sync-hardcode-to-cms.mjs` **dihapus 25/10**; Studio adalah sumber kebenaran, dan kode tidak pernah menulis ke CMS.

---

## 12. Deploy

| Yang diubah | Yang harus dilakukan | Muncul di web |
|---|---|---|
| Isi dokumen CMS | tidak ada (langsung tersimpan) | ~1 menit |
| **Schema** Studio | `npm run deploy` di `studio` | segera |
| Kode website / gambar `public/` | `git add` → `commit` → `git push origin master` | setelah Vercel build (~1–3 menit) |

CI menjalankan lint, audit produksi, dan build di setiap push/PR (§12.3). Vercel tetap mem-build otomatis tiap push ke `master`, kecuali kalau di-skip oleh `ignoreCommand` (lihat bawah).

**Alur rilis yang dipakai:**

1. Ubah file.
2. `npm run lint` (0 error) dan `npm run build` (sukses).
3. `git commit` dengan pesan jelas.
4. `git push origin master`.
5. Verifikasi di halaman live (bisa `Invoke-WebRequest` + cek umur/markup).

**Rollback:** lihat [ROLLBACK.md](ROLLBACK.md) — runbook Vercel, termasuk verifikasi dan rollback data CMS.

### 12.1 Ignored Build Step — jangan build untuk commit dokumentasi

`vercel.json` di root repo memasang `ignoreCommand` yang memanggil `scripts/should-build.mjs`. Tujuannya: **berhenti membuang kuota Deployment Storage** (~85 MB per build) untuk commit yang cuma mengubah dokumentasi.

```js
const base = process.env.VERCEL_GIT_PREVIOUS_SHA || "HEAD^";
if (!git(["cat-file", "-e", `${base}^{commit}`])) process.exit(1); // build
process.exit(git(["diff", "--quiet", base, "HEAD", "--", ...paths]) ? 0 : 1);
```

Cara kerjanya:

| Kondisi | Exit | Hasil |
|---|---|---|
| `VERCEL_GIT_PREVIOUS_SHA` kosong | — | fallback ke `HEAD^` |
| SHA deployment terakhir hilang (force push) | 1 | **BUILD** — bukan gagal |
| Ada perubahan di salah satu path build | 1 | **BUILD** |
| Semua perubahan hanya `docs/`, `*.md`, `.github/` | 0 | **SKIP** |

Catatan penting:

- Logika dipindah ke `scripts/should-build.mjs` karena `ignoreCommand` dibatasi **256 karakter** oleh schema Vercel; script bisa lebih panjang dan diuji lokal.
- Guard `git cat-file -e` menutup insiden 19/10: SHA yang lenyap setelah force push tidak lagi membuat deployment gagal — script memilih **BUILD**.
- `VERCEL_GIT_PREVIOUS_SHA` dipakai bila tersedia supaya push multi-commit tidak salah skip; `HEAD^` hanya fallback.
- **Kalau menambah file/direktori baru di root yang memengaruhi build**, tambahkan path-nya di script — kalau tidak, perubahan itu bisa ikut ter-skip.
- Jangan pakai pathspec `:(exclude)`; daftar path eksplisit yang dipakai.
- Build paksa saat Redeploy: **Deployments** → `⋯` → **Redeploy** → **uncheck "Use project's Ignore Build Step"**.

Script diuji lokal: docs-only → exit 0 (skip), SHA hilang → exit 1 (build), perubahan kode → exit 1 (build).

### 12.2 Staging & preview

Dataset **`staging`** adalah salinan `production` (public, 28 dokumen konten + 103 aset). Vercel **Preview** membaca dataset ini; Production dan Development tetap `production`.

| Hal | Nilai |
|---|---|
| Dataset | `staging` (public) |
| Vercel Preview | `NEXT_PUBLIC_SANITY_DATASET=staging` |
| Studio | **Samsara Group** di `/production`; **Samsara Group (Staging)** di `/staging` |
| Branch kode | `staging` — mirror `master`, fast-forward; bukan branch kerja |
| URL preview | `https://samsaragroup-git-staging-janalbireo123-3375s-projects.vercel.app` |
| Tool Studio | **Lihat Staging** di workspace staging |
| Robots | `X-Robots-Tag: noindex, nofollow` + `robots.txt` `Disallow: /` |

**Branch `staging`.** Branch ini hanya memberi Vercel branch alias yang stabil. Jangan commit langsung ke sini; setelah perubahan kode di `master`, fast-forward:

```powershell
git switch staging
git merge --ff-only master
git push origin staging
```

Perubahan konten tidak perlu sync branch; website membaca dataset `staging` saat request.

**Akses preview.** Alias `...-git-staging-...` dikecualikan lewat **Deployment Protection Exception** (tersedia di Hobby), jadi bisa dibuka tanpa login Vercel. Preview lain dan deployment URL tetap Standard Protection. Halaman staging tetap `noindex, nofollow`. Tool **Lihat Staging** di Studio membuka URL ini.

**Refresh staging dari production.** `datasets copy` diblokir plan saat ini (`advanced dataset management`), jadi pakai export/import:

```powershell
sanity datasets export production "$env:TEMP\production.tar.gz" --overwrite
sanity datasets import "$env:TEMP\production.tar.gz" -d staging --replace
```

**Uji lokal dengan data staging:**

```powershell
$env:NEXT_PUBLIC_SANITY_DATASET="staging"; npm run dev
$env:SMOKE_PREVIEW="1"; $env:SMOKE_BASE_URL="http://localhost:3000"; $env:NEXT_PUBLIC_SANITY_DATASET="staging"; npm run smoke
```

Smoke produksi tetap 77 cek; mode preview menambah cek `X-Robots-Tag` dan aturan robots, jadi **78 cek**. Setelah mengubah env Preview di Vercel, redeploy preview agar nilai baru terbaca.

> **Staging publik.** Sama seperti `production`: siapa pun yang tahu project + dataset bisa membacanya. Jangan unggah dokumen pribadi, draft sensitif, atau data pelanggan ke `staging`.

### 12.3 CI & monitoring

Tiga workflow di `.github/workflows/`:

| Workflow | Jadwal | Isi |
|---|---|---|
| `ci.yml` | setiap push ke `master` + pull request | `npm ci`, `npm run lint`, `npm test`, `npm audit --omit=dev`, `npm run build` |
| `smoke.yml` | harian 08:00 WIB + manual | `npm run smoke` ke produksi; gagal → issue |
| `uptime.yml` | tiap 15 menit | membaca `sitemap.xml`, cek semua URL + `robots.txt`; gagal → issue |

Semua read-only dan tanpa secret. `ci.yml` memakai Node dari `.nvmrc`. `client.ts` membutuhkan `NEXT_PUBLIC_SANITY_PROJECT_ID` saat build; CI mengisinya dengan project ID publik `p5zu5azj` dan dataset `production` — tanpa itu `next build` gagal sebelum kompilasi. Workflow terjadwal bisa dinonaktifkan GitHub setelah repo 60 hari tanpa aktivitas — cek tab Actions kalau alert berhenti.

---

## 13. Cookbook — tugas umum

**A. Ganti nomor WhatsApp**
1. Studio → dokumen brand → tab **7 - Location & Map**.
2. Ubah `WhatsApp Number` (nomor yang dilihat dan dipakai untuk tautan wa.me).
> Satu sumber: field lokasi di dokumen `world` menggerakkan halaman Contact dan blok FIND US halaman brand. `contactInfo` lama tidak lagi dipakai.

**B. Ubah alamat atau tambah lokasi** → Studio → dokumen brand → **7 - Location & Map** → `Address`. Untuk lokasi baru, **Duplicate** dokumen brand, ganti Name (contoh: Samsara Jakarta), Slug (`samsara-jakarta`), `City`, `Location Label`, alamat, WhatsApp, jam, koordinat, dan SEO. Jangan menaruh dua lokasi dalam satu dokumen.

**C. Tambah/ubah event** → Studio → **Events** → dokumen `event`. Muncul ~1 menit. Detail diarahkan lewat `link`.

**D. Tambah lowongan** → Studio → **Career** → dokumen `career` dengan `status = active`; urut mengikuti `order`; `postedAt` kosong = tanggal hari ini.

**E. Ubah teks About / Vision / Philosophy** → Studio → **About Page** → dokumen `aboutPage`. Muncul ~1 menit. Kalau CMS mati, halaman memakai teks bawaan dari `app/about/page.js`.

**F. Ganti gambar hero brand** → Studio → dokumen brand → **Gallery**; urutan mengikuti Studio. Kalau galeri kosong, halaman jatuh ke foto lokal di `src/lib/brand-pages.js`.

**G. Ganti menu brand** → Studio → dokumen brand → grup **6 - Menu** → **Menu Panels**. Satu panel = satu halaman; 1 panel tampil tunggal, 2+ menjadi flipbook (gaya bisa dipaksa lewat **Menu Style**).

**H. Ubah foto kolom kanan brand** → Studio → dokumen brand → field **Image** (rasio ideal 4:5). Dulu Acasa memakai file lokal `open-hour-acasa.webp`; sekarang kelimanya lewat CMS.

**I. Ganti koordinat peta** → Studio → dokumen brand → grup **7 - Location & Map** → **Map Latitude** / **Map Longitude** / **Map Zoom**. Kelima brand sudah punya koordinat.

**J. Ubah pengelompokan dropdown BRANDS** → Studio → **Menu Header BRANDS** (`brandNav`).

**K. Atur ulang tombol brand** → Studio → dokumen brand → **Action Buttons** (`ctas`). Urut array = urut tampil. Lihat aturan di §8.2.

**L. Tambah brand baru** → lihat di bawah.

**M. Marquee homepage** → Studio → **Carousel Image** `placement = home`, `active != false`.

**N. Ubah jam buka brand** → Studio → dokumen brand → grup **7 - Location & Map** → **Opening Hours** → tambah baris `label` + `hours` (mis. `Weekdays` / `10:00 - 22:00`). Blok muncul otomatis di halaman brand.

### Tambah brand baru

1. Pastikan slug **bukan** `samsara`, `svarga`, `acasa`, `outpace`, `grove` (ditolak schema).
2. Studio → **World** baru: isi `name`, `slug`, `tagline`, `image` (wajib), `status = active`, `featured = true`. `order` default 100.
3. Isi `gallery`, `description`, `specifications`, `features`, `menuPanels`, `mapLat/Lng`, `ctas`, `instagramUrl`, `address`, `seo*` sesuai kebutuhan.
4. Dalam ~1 menit brand muncul di `/brands`, footer, dropdown (baris otomatis), sitemap, dan punya halaman `/<slug>`.
5. **Tidak perlu deploy kode** — semuanya dilayani template `[slug]`.

---

## 14. Script

Di `website/scripts/`:

| Script | Fungsi | Risiko |
|---|---|---|
| `smoke.mjs` | uji cepat produksi (dipakai `npm run smoke`; `SMOKE_PREVIEW=1` untuk staging) | baca saja |
| `check-links.mjs` | cek tautan internal di build/produksi | baca saja |
| `check-sanity-integrity.mjs` | validasi slug, `city`, field legacy, dan `career.brand` | baca saja |
| `migrate-world-sections.mjs` | migrasi satu kali `sections[]` → field top-level | menulis hanya dengan `--apply` |
| `migrate-flatten-outlets.mjs` | migrasi satu kali `outlets[]` → satu world per lokasi | menulis hanya dengan `--apply` |
| `cleanup-world-legacy-fields.mjs` | hapus `categories`, `sections`, `menuPanels[].layout` + backup JSON | menulis hanya dengan `--apply` |
| `migrate-career-brand-reference.mjs` | ubah `career.brand` string → reference `world` | menulis hanya dengan `--apply` |
| `should-build.mjs` | dipakai `ignoreCommand` Vercel: exit 0 = lewati build, exit 1 = build | baca git saja; dipanggil Vercel, bukan npm |
| `backup-dataset.ps1` *(repo studio)* | ekspor dataset Sanity + simpan 14 arsip terbaru | menulis berkas lokal saja |
| `backup-and-upload.ps1` *(repo studio)* | ekspor → unggah ke Google Drive → simpan 7 | menulis ke Drive; ukuran + MD5 diverifikasi bila tersedia |

> **Skrip lain sudah dihapus.** Dokumen ini dulu menyebut `sync-cms-to-site.mjs`, `seed-careers.mjs`, `audit-schema.mjs`, `sync-sections-extract.mjs`, `security-scan.mjs`, dan skrip snapshot/screenshot. **Semuanya sudah tidak ada** — yang lama dihapus di commit `2035c86` ("drop the unused scripts"); `sync-hardcode-to-cms.mjs` dihapus 25/10. Sebutan di dokumen lain adalah catatan historis, bukan hal yang bisa dijalankan.

> **Serah terima:** checklist akun, kalender perawatan, dan risiko yang masih terbuka ada di `HANDOVER.md`.

**Checklist aman sebelum menjalankan script yang menulis:**
- Pastikan `NEXT_PUBLIC_SANITY_DATASET` **bukan** `production`, **atau** backup dulu.
- Tidak ada skrip yang menulis ke CMS; perubahan konten hanya lewat Studio.
- Baca ulang peringatan di dalam script.

### Screenshot

Folder `screenshots\` di root berisi tiga set device:

| Folder | Isi | Cara ambil |
|---|---|---|
| `desktop\` | 11 halaman × (layar pertama + halaman penuh) + header | Playwright headless @ 1440×900 |
| `tablet\` | idem | Playwright headless @ 768×1024 |
| `mobile\` | idem | Playwright headless @ 390×844 |
| `responsive\` | capture yang butuh interaksi: dropdown BRANDS (1024/1280/1440), menu mobile & tablet terbuka, footer, area H1 | chrome-devtools MCP (`emulate` untuk viewport) |

Trik yang terbukti: **scroll dulu, baru tunggu gambar** (gambar lazy-load tidak akan pernah `load` kalau belum masuk viewport → promise-nya menggantung), dan beri **timeout** pada setiap penantian.

### Backup dataset Sanity

Skrip: `studio/scripts/backup-dataset.ps1` (ekspor + simpan lokal) dan
`studio/scripts/backup-and-upload.ps1` (ekspor + simpan lokal + unggah ke Google Drive).

```powershell
powershell -ExecutionPolicy Bypass -File scripts\backup-dataset.ps1
powershell -ExecutionPolicy Bypass -File scripts\backup-dataset.ps1 -Keep 30
powershell -ExecutionPolicy Bypass -File scripts\backup-dataset.ps1 -PurgeBefore "2026-10-19"
```

- Mengekspor dataset `production` (dokumen **dan** aset — 28 dokumen + 103 aset, ±28,6 MB) ke `..\..\backups\sanity\production\` — **di luar repo**.
- Menulis ke `.partial` lalu rename hanya setelah export sukses; exit code `npx sanity` diperiksa.
- Menyimpan hanya **14 backup terbaru**, sisanya dihapus otomatis. `-PurgeBefore` menghapus arsip yang **tanggal ekspornya** (dibaca dari nama file) lebih lama dari tanggal tertentu (pakai hanya setelah verifikasi). `LastWriteTime` tidak dipakai karena berubah saat file disalin atau dipulihkan.
- Mencatat setiap hasil (OK/GAGAL) + SHA-256 ke `backups\sanity\production\backup.log`.
- Butuh sesi Sanity CLI yang sudah login (`sanity datasets list` harus jalan).

**Dijalankan harian pukul 09:00** oleh Windows Task Scheduler `Samsara - Sanity Backup` (diaktifkan kembali 26/11/2026), dan tetap bisa dijalankan manual kapan saja. Setiap run membuat arsip lokal, menyimpan 14 terbaru, mengunggah yang terbaru ke Google Drive, dan menyimpan 7 di Drive. Backup harian menjaga RPO tetap kecil; ukuran arsip sekitar 28,7 MB.

Perintahnya satu: `backup-and-upload.ps1` — ekspor, simpan 14 lokal, unggah yang terbaru ke Google Drive, simpan 7 di Drive. Drive dipakai lewat remote rclone `samsara-drive`, dikunci dengan `root_folder_id` ke satu folder saja sehingga tidak bisa menulis ke folder lain. Setelah mengunggah, skrip memverifikasi ukuran dan MD5 (bila didukung Drive); gagal kalau berbeda. Penghapusan arsip lama memakai Drive trash dan memeriksa exit code.

```powershell
Get-ScheduledTask  -TaskName "Samsara - Sanity Backup"
Start-ScheduledTask -TaskName "Samsara - Sanity Backup"   # jalankan sekarang
Unregister-ScheduledTask -TaskName "Samsara - Sanity Backup" -Confirm:$false   # hapus
```

**Restore drill — 24/10/2026.** Arsip `backups\sanity\production\production-2026-10-19_1418.tar.gz` (28,6 MB) diimpor ke `staging` dengan `--replace`:

| Hasil | Nilai |
|---|---|
| Import | **28 dokumen**, 53,2 detik |
| Counts setelah restore | 131 total, 5 world, 6 career, 12 carousel, 103 aset, 5 singleton — **sama dengan production** |
| Situs membaca staging | 31 URL gambar `cdn.sanity.io/.../staging/`, 0 production |
| Smoke preview | **75/75** |

Staging berisi salinan production; drill ini membuktikan arsip backup bisa direstore dan situs bisa membacanya.

> ⚠️ **Repo ini PUBLIK.** Arsip backup tidak boleh ikut di-commit — isinya seluruh database konten. Karena itu outputnya sengaja diletakkan di luar repo, dan hanya skripnya yang di-version-control.

### Monitoring uptime

Workflow: `website/.github/workflows/uptime.yml` (GitHub Actions).

- Jalan otomatis **tiap 15 menit** (dan bisa dipicu manual lewat tab **Actions → Uptime check → Run workflow**).
- Membaca **`sitemap.xml`**, lalu memeriksa **semua URL** di dalamnya + `robots.txt`; semua harus **HTTP 200** (tiap request punya 2 retry supaya tidak alarm palsu). Sitemap yang gagal diambil atau kosong juga dianggap gagal.
- Kalau ada yang gagal → **membuat issue baru**, atau **mengomentari issue yang masih terbuka**. GitHub mengirim email notifikasi ke pemilik repo — itulah alarmnya.
- Begitu semua hijau lagi → issue **otomatis ditutup**.
- Tidak butuh akun atau dashboard baru, dan tidak ada apa pun yang di-deploy oleh workflow ini.

> Catatan: workflow terjadwal GitHub dinonaktifkan otomatis setelah repo tidak ada aktivitas selama 60 hari. Kalau itu terjadi, cukup buka tab Actions dan aktifkan ulang.

---

## 15. Jebakan & peringatan

1. **Mengosongkan field CMS = memunculkan teks hardcoded**, bukan menghilangkannya (§3.1).
2. **`featured: false` membuat brand 404 di semua halaman**, termasuk kelima brand mapan (§8.1).
3. **Tidak ada watcher atau skrip sync.** ~~Watcher dev bisa menulis ke production saat `next dev` boot (§11).~~ **22/10 watcher-nya dihapus**, dan **25/10 `sync-hardcode-to-cms.mjs` dihapus**; tidak ada lagi jalur kode → CMS. Konten hanya diubah lewat Studio.
4. ~~`seed-careers.mjs clear` menghapus semua lowongan.~~ **Tidak berlaku lagi** — skrip itu sudah dihapus.
5. ~~`sync-cms-to-site.mjs` punya flag `--dry` yang mati.~~ **Tidak berlaku lagi** — skrip itu sudah dihapus.
6. ~~**`sync-hardcode-to-cms.mjs` tidak boleh dihapus** — dipakai npm script `sync:cms`.~~ **Dihapus 25/10** — tidak ada lagi audit drift kode ↔ CMS; Studio adalah sumber kebenaran.
7. **JSON-LD tanpa nonce akan diblokir CSP.**
8. **`public/ASSETS-ACASA/open-hour-acasa.webp` jangan dihapus.** Sejak 14/11 foto kolom kanan Acasa dibaca dari CMS (`world.image`), jadi berkas ini tidak lagi dirujuk halaman — tetap disimpan sebagai aset sumber, bukan sebagai dependensi.
9. **UI yang butuh interaksi tidak bisa di-screenshot lewat `resize_page` chrome-devtools MCP** — itu mengubah ukuran window OS (minimum ~500 px, tinggi mentok tinggi window). Pakai `emulate` dengan `390x844x1,mobile,touch`.
10. **Jangan hapus `scripts/` yang masih dirujuk** `package.json` sebelum memastikan tidak ada pemakai.
11. **`ignoreCommand` sekarang aman untuk dua mode kegagalan.** `scripts/should-build.mjs` membandingkan `VERCEL_GIT_PREVIOUS_SHA` (fallback `HEAD^`) dan memeriksa `git cat-file -e`. SHA yang lenyap setelah force push → **BUILD**, bukan deploy gagal; push multi-commit tidak lagi salah skip. Insiden 19/10 dan perbaikan `HEAD^` 21/10 tetap tercatat di riwayat, tetapi mekanismenya diganti 23/10.
12. **Dataset `staging` publik.** Jangan unggah dokumen pribadi, draft sensitif, atau data pelanggan ke sana; siapa pun yang tahu project + dataset bisa membacanya.

---

## 16. Utang teknis

> Daftar **gabungan** — isi, teknis, dan hal-hal yang sengaja dibiarkan — ada di **§21**. Bagian ini hanya menyimpan catatan teknis per item.

1. ~~**Halaman hand-tuned tidak menegakkan `status`/`featured`** (§8.1).~~ **Selesai 18/10** — kelima halaman statis kini memanggil `notFound()` bila dokumennya ada dan berstatus draft/archived/not-featured. Bila dokumennya tidak ada sama sekali (CMS mati), halaman tetap tampil dari salinan bawaan.
2. ~~**Nomor telepon tersebar di dua dokumen CMS** — `contactInfo.whatsapp[]` untuk halaman Contact, `world.whatsapp` untuk blok FIND US tiap brand — ditambah fallback di `contact/page.js` dan `src/lib/brand-pages.js`.~~ **Selesai 7 Desember 2026**: nomor, alamat, jam, dan koordinat kini menjadi field lokasi di dokumen `world` (satu dokumen = satu lokasi); `contactInfo` menjadi arsip legacy.
3. **Dua sumber data brand:** `/brands` dan homepage pakai `getBrandCards()`, Header/Footer pakai `getBrandNav()`; fallback keduanya berbeda, jadi saat CMS down daftar bisa tidak sinkron.
4. ~~**`world.categories`** ada di schema tetapi tidak diproyeksikan/dibaca.~~ **Sudah dihapus dari schema (19/10)**, bersama `sections[].image` dan `sections[].features[].image`. Catatan: `menuPanels` sempat dihapus lalu dikembalikan 26/11 sebagai field top-level yang dirender. Sisa data legacy (`categories`, `sections`, `menuPanels[].layout`) dibersihkan dari production 7 Desember 2026.
5. **Header preload gambar** (`Header.js`) hanya mencakup Samsara/Svarga/Acasa; Outpace/Grove tidak di-preload, dan daftarnya hardcoded (menduplikasi galeri CMS).
6. **`TextClipReveal` tidak punya logika** — hanya `<div>` passthrough.
7. ~~**Hero Samsara masih gambar lokal** (`public/ASSETS-SAMSARA/ambience/*.webp`, 12 berkas ≈ 3 MB) yang tidak bisa di-resize lewat Sanity (§9.4).~~ **Selesai 22/10** — `/samsara` kini membaca `world.gallery` seperti empat brand lain; 12 gambar lokal hanya fallback saat galeri CMS kosong.
8. **CI sudah ada; unit test menyusul per kasus.** `ci.yml` menjalankan lint, `npm test`, audit produksi, dan build; `smoke.yml` harian; `uptime.yml` sitemap-driven. Saat ini enam suite berjalan (`scripts/*.test.mjs`, 37 test), termasuk `brand-visibility.test.mjs` yang mengunci gate publikasi brand (audit F-01). **`npm run smoke`** tetap bisa manual. **Backup harian 09:00** via Task Scheduler + Drive (§14); `npm run audit:pii` dan staging smoke ditambahkan 26/11.
9. ~~**File sisa di root website:** `mobile-screenshot.js`, `visibility-audit.js`, `Samsara Group Docs.md`.~~ **Selesai 19/10** — ketiganya sudah tidak ada.
10. ~~**Script `scripts/`** sebagian sudah tidak dipakai (kandidat pembersihan).~~ **Selesai 19/10; diperbarui 7/12** — `scripts/` website kini berisi pemeriksaan (`check-links`, `check-sanity-integrity`, `smoke`), migrasi satu kali (`migrate:*`, `cleanup:legacy`), dan test. Tidak ada lagi skrip yang menulis ke CMS tanpa diminta. `sync-hardcode-to-cms.mjs` dihapus 25/10.
11. **`.env.example` masih menyimpan karakter rusak** (mojibake) di baris komentar; nilainya sendiri sudah benar.
12. ~~**`.git` website ±1,7 GB** sedangkan file ter-track hanya 225.~~ **Selesai 19/10:** riwayat ditulis ulang untuk membuang 183 `.jpg` + 1 `.pdf` yang sudah tidak dilacak → **1.695 MB menjadi 59 MB**, dan isi berkasnya identik (diverifikasi dengan `diff` terhadap commit lama di GitHub sebelum force-push). Temuan yang membuatnya jelas: dari 1.640 MB blob besar di riwayat, **nol** yang masih dipakai website — semuanya berkas yang sudah dihapus.

---

## 17. Checklist mengubah sesuatu

**Sebelum**
- [ ] Tentukan: ini **konten CMS** atau **kode hardcoded**? (§3.1, §5.1)
- [ ] Kalau data: apakah nilai yang sama ada di tempat lain? (nomor WA, alamat)
- [ ] Kalau mengubah schema: siapkan `sanity deploy`

**Saat mengubah kode**
- [ ] `npm run lint` → 0 error
- [ ] `npm run build` → sukses
- [ ] Tidak mengubah tampilan/konsistensi di luar yang diminta

**Saat mengubah CMS**
- [ ] `city` terisi bila `address` atau `whatsapp` diisi
- [ ] `status`/`featured` sesuai maksud
- [ ] Tidak mengosongkan field yang fallback-nya tidak diinginkan

**Setelah**
- [ ] Cek halaman terkait (~1 menit untuk data, setelah deploy untuk kode)
- [ ] Untuk schema: `sanity deploy` + hard refresh Studio
- [ ] Working tree kedua repo bersih dan in-sync

---

## 18. Perubahan kontrak Studio dan Website — 18 Oktober 2026

Audit schema ↔ query ↔ rendering menemukan beberapa janji Studio yang tidak
dipenuhi website, dan satu tempat website diam-diam membatalkan kerja editor.
Semuanya sudah diperbaiki dan diverifikasi pada situs live.

| Perubahan | Sebelum | Sesudah |
|---|---|---|
| ~~`scripts/sync-hardcode-to-cms.mjs`~~ **Dihapus 25/10** | menimpa `world.gallery`, `world.image`, dan `carouselImage(placement=home)` dengan nilai hardcode **di dataset produksi**, setiap `npm run dev` | **Tidak berlaku** — skrip dihapus; Studio adalah sumber kebenaran |
| `status` / `featured` | hanya berlaku di template `[slug]`; 5 halaman brand statis mengabaikannya | berlaku di kelima halaman statis juga (`notFound()`); bila dokumennya tidak ada, halaman tetap tampil dari fallback-nya |
| `sections[].image`, `sections[].features[].image`, `world.categories` | ada di form, tidak pernah dibaca website (12 gambar feature card sudah terlanjur diunggah) | **dihapus dari schema**. `menuPanels` dikembalikan 26/11 sebagai field top-level. Sisa data legacy dibersihkan 7/12 |
| `event` | tidak ada cara menyembunyikan tanpa menghapus | punya `status` (active/draft/archived); dikosongkan = dianggap active, jadi event lama tetap tayang |
| `brandNav`, `contactInfo`, `careerPage` | di-query `[0]` tanpa urutan — dua dokumen berarti pemenangnya acak | di-query lewat ID tetap: `brandNav`, `contactInfo`, `careerPage`. `brandNav` dan `careerPage` dibuka sebagai satu dokumen; `contactInfo` menjadi arsip tanpa menu sejak 7/12 |
| `noIndex` | halaman menyuruh Google `noindex`, tetapi sitemap tetap mencantumkan URL-nya | sitemap menyaring brand yang ber-`noIndex` |
| `/sitemap.xml` | di-cache tepi (Static, Expire 1y) — brand baru tidak muncul sampai deploy ulang | dirender per permintaan (ditandai `ƒ`), ikut CMS dalam ~60 detik |

**Dibuktikan dengan uji end-to-end** memakai brand sementara `template-test`
(dibuat, diuji, lalu dihapus — dataset kembali bersih):

- status `draft` → `/template-test` **404 dalam 1 detik**
- diaktifkan → **200 dalam 74 detik**, 8/8 konten dari CMS tampil (hero, text,
  specs, features, menu, map, address, hours), masuk `/brands` **dan** sitemap
- `noIndex` dinyalakan → **keluar dari sitemap dalam 64 detik**, halaman tetap hidup
- dihapus → 404, bersih dari `/brands` dan sitemap, 0 dokumen tersisa

**Cadangan sebelum perubahan data:** arsip terbaru ada satu tingkat di atas repo `studio`, di folder `backups\sanity\production\` - dibuat dengan `backup-and-upload.ps1`, disimpan 14 terbaru secara lokal dan 7 terbaru di Google Drive. **Per 4 November 2026** arsip pra-pembersihan `production-2026-10-18_1808.tar.gz` sudah dihapus; folder lokal dan Drive hanya berisi arsip pasca-pembersihan.

---

## 19. Menambah brand baru — perubahan paling berdampak

Menambah brand cukup lewat CMS. Yang **otomatis** menyesuaikan: halaman `/<slug>` (template dinamis), kartu di `/brands`, link Brands di footer, daftar brand di footer dan strip logo Career, baris sementara di dropdown header, dan `sitemap.xml`.

**Wajib:**

| Langkah | Di mana |
|---|---|
| 1. Buat dokumen `world` — Name, Slug, **Card Image (wajib)**, Tagline, Speciality, konten (intro/specs/features/menu/map), tombol | Studio → *Halaman Brand* |
| 2. `status = Active`, `featured = true` | dokumen `world` |
| 3. Slug jangan salah satu dari `samsara`, `svarga`, `acasa`, `outpace`, `grove` | schema menolak sendiri |

**Dropdown:** brand publik yang belum dimasukkan ke **BRANDS Dropdown** otomatis tampil sebagai baris sendiri (judulnya dari `tagline`). Menambahkannya ke `Rows` hanya perlu untuk mengelompokkan atau mengganti judul baris; baris otomatis hilang setelah revalidate.

**Kenapa langkah 3 wajib:** `status` bukan `active` **atau** `featured: false` membuat `/<slug>` mengembalikan **404**. Ini berlaku di template dinamis maupun di kelima halaman brand.

**Opsional** (semuanya punya cadangan, jadi brand tetap tampil tanpa ini):

| Berkas | Isinya | Kalau dilewati |
|---|---|---|
| `src/lib/brands-copy.js` | teks cadangan per brand | saat CMS mati, brand baru tidak punya kartu cadangan |
| `src/sanity/lib/brands.ts` | `LEGACY_LOGO`, `SEED_CARDS` | tidak ada logo/kartu cadangan — tetap terisi dari CMS |
| `src/components/Header.js` → `brandImages` | preload gambar brand saat hover | brand tampil tanpa preload |
| ~~`src/components/ImagePreloader.js` → `preloadMap`~~ | ~~preload per halaman~~ | **Dihapus 24/10** — preload gambar lokal (terutama fallback yang tidak dipakai) bersaing dengan LCP; komponen `PathnamePreloader` juga dihapus |

**Sudah dibuktikan 18/10/2026** dengan brand sementara `template-test` yang dibuat hanya dari CMS: halaman langsung tampil lengkap (8 dari 8 jenis field), muncul di `/brands` dan sitemap dalam ~74 detik, dan mengembalikan **404** saat statusnya `draft`.

> **Logo (16/11).** `world.logo` adalah sumber tunggal untuk halaman brand, strip Career, dan kartu `/brands` (kartu membaliknya menjadi putih lewat `brightness-0 invert`). `LEGACY_LOGO` hanya dipakai bila `world.logo` kosong. Sebelumnya urutannya terbalik, sehingga logo yang diunggah editor tidak pernah muncul di footer dan kartu.

> **Soal tombol:** jenis yang bisa dipilih dari Studio hanya `reservation`, `roomrate`, `instagram`. Tombol tambahan seperti `padel` dan `receptionist` di Acasa masih ditulis sebagai *fallback* di `src/lib/brand-pages.js`, jadi tidak muncul di field `ctas` CMS dan belum bisa diedit dari Studio. Memindahkannya ke CMS hanya perlu menambah kind baru di schema.

---

## 20. Keputusan konten — 19 Oktober 2026

Pemilik memeriksa isi yang tayang, lalu memutuskan:

| # | Hal | Keputusan |
|---|---|---|
| 1 | Jam buka brand | **Belum ditentukan** — dibiarkan kosong. Blok jam tidak dirender selama `hours` kosong |
| 2 | `socialImage` (gambar preview saat link dibagikan) | **Dibiarkan kosong** — preview memakai gambar kartu brand |
| 3 | Tombol halaman Acasa | **Sudah ada** — datang dari `actions` di `src/lib/brand-pages.js` (RESERVE PADEL, RECEPTIONIST, ROOM RATE, INSTAGRAM). Sejak 14/11 tombol CMS menang per kind, fallback hanya mengisi yang kosong |
| 4 | Outpace & Grove | **Publik dan terindeks sejak 14/11** — `noIndex` dimatikan atas keputusan pemilik; keduanya masuk sitemap (11 URL). Kontennya masih belum lengkap |
| 5 | Google Form lowongan | **TBD** — keenam lowongan memakai satu form yang sama |
| 6 | `/events` kosong | **Dibiarkan** — tidak ada event, halaman menampilkan pesan kosong |
| 7 | Gambar hero & About homepage | **Dibiarkan** — memakai dua foto yang sekarang |

**Apa yang diperkirakan berubah di masa depan:** brand bisa bertambah; lowongan berubah mengikuti kondisi; slide marquee dan logo bertambah mengikuti brand baru. Sisanya diperkirakan tetap — karena itu §19 diberi bobot paling besar.

---

## 21. Yang masih kurang - satu daftar lengkap (19 Oktober 2026)

> **Update 26 November 2026.** Daftar di bawah adalah snapshot 19 Oktober. Status terbaru ada di `AUDITS/2026-11-26-FULL-AUDIT/` (di luar repo). Blocker saat ini: domain `samsara.id` diparkir “For Sale” dan expires 30 November; Vercel Hobby dipakai untuk situs komersial; token `opencode write` masih aktif; backup off-site/alert sudah diperbaiki tetapi email alert belum ada; privacy policy/terms belum ada; form karier meminta login Google (disengaja, tetapi membatasi pelamar tanpa akun Google).

Ringkasan penilaian terhadap checklist kesiapan produksi (50 item):

| | Jumlah | Arti |
|---|---|---|
| ✅ terpenuhi | **34** | jalan dan terverifikasi |
| ⚠️ perlu perhatian | **9** | berfungsi, tapi belum ideal |
| ❌ belum ada | **0** | tidak ada item yang benar-benar kosong |
| — tidak berlaku | 7 | arsitektur ini tanpa backend, login, form, dan unggahan |

### A. Yang menahan status "publish-ready"

1. **Domain sendiri belum ada.** Situs berjalan di `samsaragroup.vercel.app`. `samsaragroup.com` **bukan milik proyek ini** (dipegang pihak lain). Ini satu-satunya *deployment blocker*.
2. **Privacy policy & halaman legal belum ada.** Diputuskan **dilewati** oleh pemilik (19/10) — bukan kelalaian, tapi konsekuensinya item "Privacy & consent" dan "Legal pages" tetap ⚠️.
3. **Persetujuan rilis** — menunggu keputusan pemilik atas isi yang tayang (§19).

### B. Isi yang belum lengkap

| Hal | Keadaan | Catatan |
|---|---|---|
| **Outpace & Grove** | tanpa alamat, Instagram, tombol, logo, menu, jam — **halamannya publik dan sudah terindeks sejak 14/11** | konten menyusul dari klien; menu menampilkan placeholder |
| **Jam buka** kelima brand | kosong | belum ditentukan; blok jam tidak dirender selama kosong |
| **`socialImage`** kelima brand | kosong | preview link memakai gambar kartu brand — berfungsi, tidak ideal |
| **Google Form lowongan** | keenam lowongan memakai satu form yang sama | TBD |
| **Tombol halaman brand** | sebagian masih fallback kode (`padel`, `receptionist`) | tombol dari CMS menang; fallback hanya mengisi kind yang kosong |
| **`noIndex`** | `false` untuk kelima brand sejak 14/11 | fitur tetap tersedia untuk menyembunyikan brand yang belum siap |

### C. Pekerjaan teknis yang belum

| Hal | Dampak kalau dibiarkan |
|---|---|
| ~~**Test otomatis & CI**~~ **Selesai 24/10** — `ci.yml` (lint/test/audit/build), `smoke.yml` harian, `uptime.yml` sitemap-driven | unit test menyusul per kasus; regresi dasar sudah tertangkap otomatis |
| **0 kerentanan produksi** di website (23/10, Next 16.4.2 + `npm audit fix`); **5 high dev-only** (`braces` lewat `eslint-config-next`, tidak ada fix tanpa downgrade); studio 24 belum diaudit ulang | mayoritas tooling dev/CLI, bukan runtime |
| ~~**Gambar `/svarga`, `/acasa`, menu** masih 700–790 KB per berkas~~ **Selesai 24/10** — WebP di-re-encode (max 1600 px; terbesar 427 KB), preloader dihapus, `HeroCarousel` hanya memuat current+next dengan `srcSet`, gambar bawah fold `lazy`. Lighthouse `/svarga` mobile: **35 → 96**, LCP **10,4 → 2,8 s** | — |
| ~~**Prosedur rollback** belum ada~~ **Runbook ditulis 24/10 dan diuji 14/11/2026** (`6ba68da → d3a6589 → 6ba68da`, situs 200 sepanjang proses) | tombolnya ada di Vercel; ulangi setelah perubahan besar |
| **Nama folder lokal** (`website`, `studio`) beda dari nama repo (`samsaragroup-website`, `samsaragroup-sanity`) | saat clone dari GitHub, folder yang muncul bernama repo — rename manual agar cocok dengan dokumentasi |
| ~~**Lima halaman brand hand-tuned** menyimpan layout di kode~~ **Selesai 14/11** — kelimanya memakai `BrandPageView` dengan data CMS | menambah brand tetap lewat template `[slug]`; brand mapan memakai layout dua kolom |
| ~~**Belum ada unit/integration test**~~ **Sebagian selesai 14/11** — `scripts/brand-visibility.test.mjs` mengunci gate publikasi brand (audit F-01) dan berjalan di CI | suite lain tetap nol; logika bisnis nyaris tidak ada |

### D. Yang **DISENGAJA** seperti ini — jangan "diperbaiki"

Daftar ini ada supaya orang berikutnya tidak menghabiskan waktu memperbaiki hal yang memang sudah benar:

| Yang terlihat kosong | Kenapa dibiarkan |
|---|---|
| `world.description` | Paragraf intro halaman brand; tidak ada fallback dari section lagi. Isi langsung di CMS |
| `careerPage` Teks Bawah | Ada kalimat bawaan di kode; lima field (`emptyEyebrow`, `emptyHeadline`, `emptyMessage`, `emptyCtaLabel`, `applyNote`) opsional |
| `/events` tanpa event | Halaman menampilkan pesan kosong yang memang disiapkan |
| `world.hours` kosong | Belum ditentukan (§20) — bukan lupa |
| Kedua repo **publik** | Keputusan pemilik. Konsekuensinya: **ekspor konten tidak boleh di-commit** |
| Aset Sanity bisa dibaca publik tanpa login | Memang desainnya — karena itu **dokumen pribadi tidak boleh diunggah** ke dataset ini |
| `.playwright-mcp/` & `_dev-logs/` di root lokal | Dibuat ulang sendiri oleh alat; ~0 MB dan di luar repo |

### E. Kalau mau naik dari 8 ke 9+

Urutan yang paling berdampak: **monitoring eksternal** → **domain** → **otomatisasi audit dependensi** → **width/height eksplisit** → **uji prosedur rollback**.
