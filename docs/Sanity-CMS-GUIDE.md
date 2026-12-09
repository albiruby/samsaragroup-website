# Sanity CMS — Panduan Lengkap

Panduan ini untuk whoever yang akan mengubah konten website Samsara Group lewat
Sanity Studio. Tidak perlu menyentuh kode.

---

## 0. Ringkasan Cepat

| | |
|---|---|
| **Project ID** | `p5zu5azj` |
| **Dataset** | `production` |
| **Studio online** | https://samsaragroup.sanity.studio/production |
| **Studio lokal** | http://localhost:3333 |
| **Website** | https://samsaragroup.vercel.app |

**Konsep inti:** Sanity adalah sumber kebenaran untuk konten. Website hanya
*membaca* dari Sanity. Kalau berubah di Studio, berubah di website.

---

## 1. Struktur Project

```
D:\Project Website Samsara Group\
├── studio\            ← Sanity Studio (panel admin)
│   ├── sanity.config.ts     ← struktur sidebar
│   └── schemaTypes\
│       ├── world.ts         ← BRAND. File ini yang paling sering dipakai.
│       ├── brandNav.ts      ← Isi dropdown BRANDS di semua halaman
│       ├── event.ts         ← Event di /events
│       ├── contactInfo.ts   ← arsip, tidak dibuka & tidak dipakai
│       ├── carouselImage.ts ← Marquee gambar homepage
│       ├── career.ts        ← Lowongan di /career
│       ├── careerPage.ts    ← Teks halaman /career
│       └── index.ts         ← Daftar semua tipe
│
└── website\           ← Website (kode, biasanya tidak perlu diubah)
    └── src\
        ├── sanity\lib\queries.ts   ← Query yang membaca isi CMS
        ├── sanity\lib\brands.ts    ← Mengubah data jadi bentuk komponen
        └── app\                     ← Halaman
```

**Dua hal yang harus diingat:**

| Kapan berubah | Apa yang berubah |
|---|---|
| Edit di Studio | Konten di website berubah |
| Edit `queries.ts` | Field baru dari CMS bisa ditarik ke kode |

Kalau sebuah field tidak muncul di Studio, itu karena `world.ts` belum
mendefinisikannya. Kalau field muncul di Studio tapi tidak tampil di website,
itu karena `queries.ts` belum membacanya.

### Struktur sidebar

Sidebar disusun per halaman website, jadi jelas konten mana milik halaman mana:

```
Content by Page
├── Home Page — Hero, About Us, Our Brands   → /
├── Home Page — Rolling Gallery              → /
├── About Page — Hero, Vision, Philosophy    → /about
├── Brands & Brand Pages — World             → /samsara, /svarga, dst
├── Header Menu — BRANDS Dropdown            → nav di semua halaman
├── Events Page — Event                      → /events
├── Events Page — Teks Halaman               → /events
├── Career Page — Career                     → /career (daftar lowongan)
└── Career Page — teks halaman               → /career (hero, SEO)
```

Contact tidak punya menu sendiri: daftar `/contact` dibaca dari grup
**7 - Location & Map** pada tiap dokumen brand. `contactInfo` lama hanya arsip.
Halaman menampilkan daftar flat tanpa heading kota, 5 lokasi per halaman, dengan
search di atas dan panah next/prev di bawah; pager otomatis muncul saat lokasi
lebih dari 5. Menambah lokasi di CMS tidak perlu mengubah kode.

### Alur data: dari CMS ke halaman

```
Dokumen World di Sanity
        │
        ├─ name, slug, tagline, image, gallery
        ├─ description, specsHeading, specifications[]
        ├─ featuresHeading, features[]
        ├─ menuHeading, menuPanels[]
        └─ mapHeading, mapLat/Lng/Zoom, address, whatsapp, hours[]
        │
        ▼
   queries.ts  ──►  WORLD_PROJECTION (top-level fields)
        │
        ▼
   Halaman brand ──►  <p>{world.description}</p>
                    {world.specifications?.map(...)}
```

**Artinya:** setiap field di Studio punya tempat tetap di halaman. Tidak ada
lagi `sections[]`; tidak ada section yang bisa diurutkan ulang atau diduplikasi.

| Di Studio | Website menampilkan |
|---|---|
| `description` | Paragraf pembuka di blok dua kolom |
| `specifications[]` | Tabel spesifikasi |
| `features[]` | Grid kartu fitur (di atas blok dua kolom) |
| `menuStyle` | Gaya menu: `auto` / `flipbook` / `grid` / `pager` |
| `menuPanels[]` | Halaman menu; `auto` = 1 gambar / flipbook 2+ |
| `mapLat`/`mapLng` | Peta FIND US |
| `tagline` | Judul baris dropdown + tagline di bawah judul |
| `image` | Gambar di kartu `/brands` |
| `gallery` | Carousel di atas halaman |

---

## 2. Menjalankan Studio

**Pakai `Dev.cmd`**, bukan `npm run dev` langsung:

```
D:\Project Website Samsara Group\Dev.cmd
```

Launcher ini menjalankan website (port 3000) dan Studio (port 3333)
sekaligus, plus watchdog yang auto-restart kalau server mati.

Studio juga bisa dibuka langsung di
https://samsaragroup.sanity.studio/production — isinya sama persis, tanpa perlu kode lokal.

> **Staging:** workspace uji coba ada di
> https://samsaragroup.sanity.studio/staging. Dataset `staging` bersifat
> **publik** — jangan unggah dokumen pribadi atau draft sensitif ke sana.

> **Kenapa harus pakai `Dev.cmd`?** Studio menjalankan dengan flag
> `--no-auto-updates`. Tanpa flag itu, Sanity menanyakan "upgrade local
> versions?" yang butuh stdin. Kalau dijalankan tanpa console (misal dari
> `Start-Project`), prosesnya mati sebelum port 3333 kebuka.

Project ID `p5zu5azj`, dataset `production`.

> Login butuh akun yang sudah diundang sebagai member project. Kalau muncul
> "must have a role", hubungi admin project.

### Reload setelah ubah schema

Kalau kamu mengubah `world.ts` (menambah field baru), **harus reload browser**,
bukan hanya refresh biasa:

```
Ctrl + Shift + R
```

Kalau masih muncul warning **Unknown fields found**, berarti browser masih
memakai schema lama.

### Kalau ubah schema di kode

Studio online **tidak** auto-deploy dari GitHub. Kalau kamu mengubah
`schemaTypes/*.ts`, wajib jalankan:

```powershell
cd "D:\Project Website Samsara Group\studio"
npx sanity deploy
```

Kalau tidak, Studio online masih pakai schema lama dan field baru tidak akan
muncul.

Sebaliknya, **website** auto-deploy dari GitHub. Kalau tidak, trigger manual
di Vercel → Deployments → `⋯` → Redeploy.

---

## 3. Tipe Dokumen: World (Brand)

Satu dokumen `world` = satu brand. Ada 5 sekarang: Samsara, Svarga, Acasa,
Outpace, Grove.

Field dikelompokkan jadi 9 tab supaya tidak berantakan.

### 3.1 Identity

| Field | Wajib | Arti |
|---|---|---|
| **Name** | ya | Nama brand. Tampil besar di halaman brand dan sebagai judul kartu di `/brands`. Maks 60 karakter. |
| **Slug** | ya | Alamat halaman. `samsara` → `/samsara`. Tombol **Generate** isi otomatis dari Name. Slug dicek unik terhadap brand lain dan reserved untuk lima slug halaman statis. |

> Slug sudah live di website. Kalau diganti, URL lama jadi rusak (404).
> Kalau memang harus ganti, bikin redirect di hosting.
>
> Duplikat slug ditolak Studio; CI juga menjalankan `npm run check:sanity`
> terhadap data published.

### 3.2 Listing & Navigation

Field di sini yang mengatur brand muncul di mana-mana.

| Field | Arti | Contoh |
|---|---|---|
| **Tagline** | Judul baris di dropdown BRANDS + teks di bawah judul halaman + kartu `/brands` | `The Listening Room` |
| **Speciality** | Baris miring kecil di dropdown navigasi | `Vinyl - Dining - Culture` |
| **Card Image** | Gambar kartu di `/brands`. Rasio ideal **potret 4:5** | foto interior |
| **Brand Logo** | Logo brand di kartu, marquee footer, dan strip Career | logo PNG transparan (hitam untuk latar terang) |

**Tagline sekarang dipakai di 4 tempat:**

| Di Studio | Tampil di website |
|---|---|
| `tagline` | Judul baris di kolom kiri dropdown BRANDS (desktop) |
| `tagline` | Judul baris di popup BRANDS (mobile) |
| `tagline` | Teks miring di bawah nama brand, kartu `/brands` |
| `tagline` | Tagline di bawah judul besar halaman brand |

Jadi `tagline` itu field paling impactful di dokumen ini. **Wajib diisi.**

> Field **Category** (`ICONIC` / `SPECIALITY` / `EVERYDAY` / `WELLBEING`)
> sudah **dihapus** dari schema. Tidak dipakai website lagi. Pengaturan baris
> dropdown sekarang ada di dokumen **BRANDS Dropdown** — lihat [section 3.10](#310-tipe-dokumen-brandnav--isi-dropdown-brands).

**Logo:** unggah varian **hitam** untuk halaman, kartu, footer, dan strip Career
(kartu meng-invert otomatis jadi putih). Kalau dikosongkan, website memakai teks
nama. Outpace dan Grove sudah punya logo black/white di folder brand.

### 3.3 Hero

| Field | Arti |
|---|---|
| **Hero Eyebrow** | Label kecil di atas judul. Kosongkan → pakai `BRANDS`. |
| **Hero Title** | Judul besar. Kosongkan → pakai nama brand dalam huruf besar. |
| **Gallery (Hero Carousel)** | Slider besar di atas halaman brand. Maks 20 gambar. |

**Gallery:** setiap gambar punya **Alt Text** dan opsi **Decorative**.

- Gambar informatif: isi Alt Text deskriptif; field ini wajib.
- Gambar ambience yang murni dekoratif: centang **Decorative**; Alt Text boleh kosong dan tidak dibacakan screen reader.
- Website tidak lagi memakai fallback "Brand 1"; gambar dekoratif memakai `alt=""`.

Kalau gallery hanya berisi 1 gambar, tampil jadi gambar lebar tunggal, bukan
carousel.

### 3.4 Intro, Specifications, Features, Menu, Map

Halaman brand adalah **template tetap**. Tidak ada lagi `sections[]`; setiap
blok punya field top-level dan tempat tetap. Mengubah urutan tidak memindahkan
blok.

#### 3.4.1 Intro & Specifications

- **Intro Paragraph** (`description`) — paragraf pembuka di blok dua kolom.
- **Specifications Heading** (`specsHeading`) — kosong → `SPECIFICATIONS`.
- **Specifications** (`specifications[]`) — baris Label + Value.

Label otomatis jadi huruf besar (CSS). Tulis normal saja: `Concept`, bukan
`CONCEPT`.

#### 3.4.2 Feature Cards

- **Features Heading** (`featuresHeading`) — judul kecil di atas kartu.
- **Feature Cards** (`features[]`) — Title + Copy, maks 8. Grid 4 kolom desktop,
  2 tablet.

#### 3.4.3 Menu

Lihat [section 4](#4-menu-lengkap).

#### 3.4.4 Map

| Field | Contoh | Keterangan |
|---|---|---|
| Map Heading | `FIND US` | Kosong → `FIND US` |
| Map Latitude | `-6.6167` | Antara -90 dan 90 |
| Map Longitude | `106.85` | Antara -180 dan 180 |
| Map Zoom | `16` | 1 = seluruh dunia, 19 = bangunan |

**Cara cari koordinat:** buka Google Maps → klik lokasi → salin angka desimal
pertama (latitude) dan kedua (longitude).

Section peta **tidak muncul** kalau Latitude atau Longitude kosong.

### 3.5 Menu

Isi **Menu Panels** di grup **6 — Menu**. `Menu Heading` jadi judul section;
kosong → `MENU`.

**Menu Style** menentukan tampilannya:

- `Otomatis` (default): 1 panel = gambar tunggal, 2+ = flipbook.
- `Flipbook`: paksa flipbook dengan drag/swipe/tap, tombol, keyboard, dan fullscreen.
- `Grid`: semua halaman tampil sebagai grid dan bisa diklik untuk zoom.
- `Pager`: satu halaman dengan tombol panah dan counter.

Setiap panel punya **Alt Text** opsional. Kosong → website memakai
`<brand> menu — <page label>` (mis. “Samsara menu — Page 3”).

Panel tanpa gambar diabaikan.

### 3.6 Location & Map

| Field | Arti |
|---|---|
| **Map Heading** | Judul section peta. Kosong → `FIND US`. |
| **Map Latitude / Longitude / Zoom** | Koordinat peta dan level zoom. |
| **Address** | Alamat fisik. Tampil di blok FIND US halaman brand. |
| **WhatsApp Number** | Nomor yang tampil di blok FIND US. |
| **Opening Hours** | **Opsional, default kosong.** Jam buka per kategori, bukan per hari. Tiap baris = Label + Hours. |

Hours hanya dipakai kalau kamu memang ingin jam ringkas tampil di website.
Jadwal lengkap dan selalu terbaru sudah tersedia lewat tombol **OPEN IN MAPS**
(Google Maps), jadi membiarkan field ini kosong adalah pilihan yang dianjurkan.

Kalau diisi, Hours tampil di blok **FIND US** (bersama alamat) pada kelima halaman
brand, dan di section peta template `[slug]`.

Contoh Opening Hours:

```
Weekdays | 10:00 - 22:00
Weekend  | 09:00 - 01:00
```

Kalau Hours kosong, blok jam buka **tidak dirender sama sekali** — tanpa judul dan
tanpa jarak kosong. Alamat tetap tampil sendiri.

### 3.7 Contact & Links

#### WhatsApp Number

Nomor yang tampil di blok **FIND US** halaman brand, tepat di bawah alamat.
Tulis seperti yang ingin dibaca pengunjung: `0812-3456-7890` atau `+62 812-3456-7890`.

Field ini adalah **satu-satunya sumber nomor**: nilainya menggerakkan halaman
brand dan baris `/contact`. Kosongkan kalau brand belum punya nomor — baris
WhatsApp tidak akan ditampilkan di keduanya.

#### Instagram URL

Tampil sebagai tombol **INSTAGRAM** full-width di bawah halaman brand.

#### Action Buttons

Daftar tombol. **Urutan di list = urutan tampil di website.**

| Button Type | Label default | Untuk |
|---|---|---|
| `reservation` | RESERVATION | WhatsApp / booking |
| `roomrate` | ROOM RATE | Daftar tarif / harga kamar |
| `instagram` | INSTAGRAM | Profil Instagram |

Hanya **tiga** jenis itu. Jenis `menu`, `location`, `career`, dan `links` sudah
**dibuang dari schema** — lokasi ditampilkan lewat peta dan menu lewat section
menu sendiri, jadi tombol untuk keduanya tidak diperlukan.

**Custom Label** opsional. Kosongkan untuk pakai label default.

Tombol membuka tab baru, jadi URL harus lengkap dengan `https://`.

Data saat ini:

| Brand | Tombol |
|---|---|
| Samsara | RESERVATION, INSTAGRAM |
| Svarga | RESERVE, INSTAGRAM |
| Acasa | RESERVE PADEL, RECEPTIONIST, ROOM RATE, INSTAGRAM |
| Outpace | — |
| Grove | — |

> Tombol Acasa datang dari **kode** (`src/lib/brand-pages.js`), bukan CMS - jadi
> tetap tampil walau Action Buttons-nya kosong. Aturannya: tombol dari CMS menang
> per jenis, kode hanya menambal jenis yang belum ada di CMS.

Outpace dan Grove belum punya tombol. Keduanya sudah tayang dan terindeks, jadi
tombolnya tinggal ditambahkan lewat Action Buttons saat sudah ditentukan.

### 3.8 SEO

| Field | Keterangan |
|---|---|
| **SEO Title** | Kosongkan → `<Nama> - Samsara Group`. Maks 60 karakter. |
| **SEO Description** | Idealnya 140–160 karakter. Maks 165. |
| **Social Share Image** | Tampil saat link dibagikan di WhatsApp/Instagram. Ideal 1200×630. Kosongkan → pakai Card Image. |
| **Hide from Search Engines** | `true` = jangan masuk Google. Untuk draft atau halaman arsip. |

**SEO Title dan Description sangat penting.** Ini yang muncul di hasil
pencarian Google dan saat link dibagikan. Tulis dalam bahasa Inggris.

### 3.9 Publishing

Tiga field ini mengatur kapan dan di mana brand tampil.

| Field | Nilai | Efek |
|---|---|---|
| **Order** | 1–999 | Urutan tampil di `/brands`. Angka kecil lebih dulu. |
| **Status** | `active` | Tampil penuh di website |
| | `draft` | Tidak muncul di dropdown / `/brands` / sitemap |
| | `archived` | Sama seperti draft — disembunyikan dari daftar |
| **Featured** | `true` / `false` | **`false` bikin halaman brand 404** |

> **Penting — bedanya `draft` dan `featured`:**
>
> - `featured = false` → brand hilang **total**. Halaman `/samsara` balas
>   **404**, tidak muncul di dropdown, `/brands`, maupun sitemap. Sekaligus
>  _runner_-nya ikut hilang, karena footer dan dropdown membaca daftar brand
>   yang sama.
> - `status = draft` → brand hilang dari **daftar saja**, tapi URL-nya masih
>   hidup.
>
> Kalau hanya mau menyembunyikan dari daftar sementara, pakai `status`.
> Jangan pakai `featured = false` kecuali memang mau hilang total.

> **Pengecualian untuk 5 brand lama:** `samsara`, `svarga`, `acasa`, `outpace`,
> dan `grove` punya halaman statis di kode (`src/app/samsara/page.js` dst).
> Halaman-halaman itu **tidak** mengecek status/featured — jadi mengubah
> `status` atau `featured` hanya berpengaruh ke daftar, tidak membuat 404.
> Aturan `featured = false` = 404 berlaku penuh untuk brand **baru** yang pakai
> template dinamis `src/app/[slug]/page.js`.

Urutan Order saat ini:

| Order | Brand |
|---|---|
| 1 | Samsara |
| 2 | Svarga |
| 3 | Acasa |
| 4 | Outpace |
| 5 | Grove |

Brand baru tanpa Order akan muncul **paling akhir**.

> Urutan baris di **dropdown** tidak diatur dari sini — diatur di dokumen
> BRANDS Dropdown. Lihat [section 3.10](#310-tipe-dokumen-brandnav--isi-dropdown-brands).

---

### 3.10 Tipe Dokumen: brandNav — Isi Dropdown BRANDS

Semua brand punya halaman sendiri di Studio. Tapi **baris dropdown BRANDS**
dikendalikan satu dokumen terpisah: **Header Menu — BRANDS Dropdown**.

Ada tepat satu dokumen ini. Jangan buat dokumen kedua — website hanya membaca
yang pertama.

#### Struktur

```
1 - Dropdown Rows
  └─ rows[]  →  {
       title   : "The Listening Room"
       brands[]: [ reference ke dokumen World ]
     }

2 - Labels
  ├─ seeAllLabel : "See All Brands →"
  └─ emptyLabel  : "Hover a brand"
```

| Field | Arti |
|---|---|
| **Row Title** | Judul di kolom kiri dropdown. Kosongkan → otomatis pakai `tagline` brand pertama. |
| **Brands** | Brand di bawah judul ini, sebagai reference. Urutan = urutan tampil. |

#### Aturan penting

1. **Urutan array = urutan baris.** Mau pindah posisi? Geser barisnya di Studio.
2. **Brand harus `Status = active`.** Kalau status-nya draft/archived, brand
   **tidak muncul** walau sudah ditaruh di sini.
3. **Baris tanpa brand kosong disembunyikan** otomatis.
4. **Dua baris tidak boleh judul sama.** Kalau sama, website menambah nama
   brand otomatis (`The X - Samsara`) supaya tidak konflik.
5. **`seeAllLabel` kosong = tautan disembunyikan.** `emptyLabel` kosong = teks
   placeholder tidak tampil.
6. **Brand yang belum masuk row mana pun** dikelompokkan ke satu baris
   **More Brands** — bukan satu baris per brand. Tambahkan ke row kurasi
   supaya kategorinya tepat. Di mobile, BRANDS membuka daftar kategori dengan
   pencarian; pilih kategori untuk melihat brand-nya.

#### Isi saat ini

| # | Row Title | Brand |
|---|---|---|
| 1 | The Listening Room | Samsara |
| 2 | The Heritage Table | Svarga |
| 3 | The Leisure Retreat | Acasa |
| 4 | The Runners Club | Outpace |
| 5 | The City Backyard | Grove |

Brand baru sebaiknya ditambahkan ke row yang tepat. Kalau belum, dia tetap
muncul di baris **More Brands** dan di `/brands`.

---

## 4. Menu Lengkap

Menu di Sanity berupa daftar gambar halaman menu.

### 4.1 Menu Panel

| Field | Wajib | Arti |
|---|---|---|
| **Tab Label** | ya | Label di atas gambar. Untuk 1 panel boleh dikosongkan. |
| **Menu Image** | ya | Gambar halaman menu, **format vertikal (potret)**. |

### 4.2 Cara tampil ditentukan Menu Style

Default-nya **Otomatis**:

| Jumlah panel | Tampilan |
|---|---|
| 1 | Satu gambar besar |
| 2 atau lebih | Flipbook |

**Menu Style** bisa memaksa tampilan lain:

- `Otomatis` — aturan di atas.
- `Flipbook` — paksa flipbook walau hanya 1 panel.
- `Grid semua halaman` — semua panel tampil sebagai grid.
- `Pager satu halaman` — satu panel per halaman dengan tombol prev/next.

Untuk menu 36 halaman Samsara, 36 panel otomatis menjadi flipbook. **Jangan**
mengirim semua gambar sekaligus — flipbook memuat gambar secara bertahap.

### 4.3 Cara melihat menu

Flipbook bisa dibalik dengan drag/swipe, tap sisi halaman, tombol panah,
keyboard kiri/kanan, atau fling. Ada tombol **View all pages** dan
**Fullscreen**. Halaman pertama dan terakhir dibuat keras seperti sampul.

### 4.4 Memberi nama halaman yang jelas

Tab Label dipakai sebagai label di Studio dan alt text. Kalau Alt Text
dikosongkan, website memakai `<brand> menu — <Tab Label>`.

Untuk menu panjang, label bisa berupa nama section: `Cover`, `Mains`,
`Coffee 1`, dan seterusnya.

### 4.5 Format gambar

- **Rasio:** potret atau landscape; flipbook menyesuaikan rasio halaman pertama.
- **Resolusi:** 1200–2000 px lebar cukup.
- **Format:** WebP (paling ringan) atau JPG.
- **Ukuran file:** di bawah 500 KB per gambar lebih baik.

Menu 36 halaman × 500 KB = 18 MB. Flipbook memuat bertahap, tapi tetap
kompres sebelum upload.

### 4.6 Data menu saat ini

| Brand | Panel | Isi |
|---|---|---|
| Samsara | 36 | `Page 1` – `Page 36` |
| Svarga | 1 | `Main Menu` |
| Acasa | 2 | `Food`, `Beverages` |
| Outpace | 0 | — |
| Grove | 11 | `Cover`, `Mains`, `Toast`, `Sides 1`, `Sides 2`, `Coffee 1`, `Coffee 2`, `Fruit Punch 1`, `Fruit Punch 2`, `Milk Based`, `Tea Based` |

---

## 5. Menambah Brand Baru

### 5.1 Di Studio

1. Buka tab **Brands & Brand Pages — World** di sidebar
2. Klik ikon **+** di dalam daftar, jangan di sidebar
3. Pilih tipe **World**
4. Isi minimal:
   - **Name** — contoh: `Selatan`
   - **Slug** — klik **Generate**
   - **Tagline** — contoh: `The Sunset Club` (wajib, ini judul di dropdown)
   - **Card Image** — foto potret 4:5
   - **Gallery** — minimal 1 gambar
   - **Status** — `active`
   - **Featured** — `true`
   - **Order** — angka setelah brand terakhir (misal `6`)
5. Tambah section sesuai kebutuhan
6. Klik **Publish**
7. **WAJIB:** buka **Header Menu — BRANDS Dropdown** → `Rows` → tambah baris
   baru → isi **Row Title** → pilih brand di **Brands**

> **Langkah 7 sering terlupakan.** Tanpa itu, brand baru masuk ke baris
> **More Brands** di dropdown. Tambahkan ke row kurasi supaya tampil di
> kategori yang benar.

> **Slug terkunci.** `samsara`, `svarga`, `acasa`, `outpace`, `grove` dipakai
> route statis di kode. Studio akan menolak slug itu untuk brand baru dengan
> pesan: *"Slug dipakai halaman statis di website."* Ini deliberate — pakai slug
> lain.

### 5.2 Halaman brand-nya sudah otomatis

Brand baru **tidak perlu** file di kode. `src/app/[slug]/page.js` sudah menjadi
template generik yang membaca semua field dari Sanity — teks, gambar, menu,
tombol, peta. Tinggal isi di Studio.

Kalau brand punya layout benar-benar khusus (seperti Outpace saat ini yang punya
aturannya sendiri), barulah perlu buat folder `src/app/nama-brand/page.js`.

> **Penting:** route statis (`src/app/samsara/`) selalu menang atas route
> dinamis (`src/app/[slug]/`). Jadi brand yang punya folder sendiri tidak akan
> terpakai oleh `[slug]`.

### 5.3 Checklist sebelum Publish

```
[ ] Name terisi
[ ] Slug benar (tidak ada typo)
[ ] Card Image terupload (potret 4:5)
[ ] Gallery minimal 1 gambar
[ ] Tagline terisi
[ ] Order diisi (default 100; kosong = paling akhir)
[ ] Status = active, Featured = true
[ ] Alt gambar informatif terisi; gambar dekoratif ditandai Decorative
[ ] Specifications / Features / Menu / Map terisi sesuai kebutuhan
[ ] Tombol CTA punya URL https
[ ] LocalBusiness Type dipilih (None bila NAP belum lengkap)
[ ] Koordinat peta dalam batas -90..90 dan -180..180
[ ] Publish diklik
```

---

## 6. Workflow Publish

1. Edit di Studio
2. Klik **Publish** (tombol kanan atas)
3. Tunggu **maks 60 detik**
4. Refresh website dengan **Ctrl + Shift + R**

Kalau masih belum berubah, tunggu 60 detik lagi lalu refresh.

### Kenapa perlu tunggu?

Website meng-cache respons Sanity selama 60 detik. Ini setting di
`src/sanity/lib/queries.ts`:

```js
const revalidate = { next: { revalidate: 60 } };
```

Cache ini penting supaya website tidak lambat dan tidak kena rate limit Sanity.
Perubahan baru terlihat setelah 60 detik.

### Melihat hasil di staging

Workspace **Samsara Group (Staging)** menulis ke dataset `staging`, bukan production. Untuk melihat hasilnya:

1. Buka Studio staging: `https://samsaragroup.sanity.studio/staging`
2. Edit konten, lalu klik **Publish**.
3. Klik tool **Lihat Staging** di menu Studio.
4. Tunggu ±60 detik, lalu refresh.

URL staging yang dipakai tool ini:

`https://samsaragroup-git-staging-janalbireo123-3375s-projects.vercel.app`

Halaman staging menampilkan badge **STAGING** di kiri bawah. Production tidak berubah.

> Alias staging ini dikecualikan dari Deployment Protection (Vercel Authentication), jadi bisa dibuka tanpa login Vercel. Preview lain tetap terkunci dan production tidak berubah. Halaman staging tetap `noindex`.

---

## 7. Troubleshooting

### "Unknown fields found"

Data punya field yang tidak ada di schema.

**Penyebab:** `world.ts` di-revert atau diganti, tapi data di Sanity masih
punya field versi lama. Atau `world.ts` diubah tapi browser belum reload.

**Solusi:**
1. Buka `world.ts`, pastikan field yang disebut warning ada di dalamnya
2. `Ctrl + Shift + R` di Studio
3. Kalau masih muncul, jalankan audit:

```powershell
cd "D:\Project Website Samsara Group\website"
npm run smoke
```

Script ini membaca semua dokumen di Sanity lalu bandingkan dengan field yang
didefinisikan di `world.ts`.

### Field tidak muncul di Studio

Maksudnya field itu memang belum ada di schema. Buka `world.ts`, tambahkan
`defineField({...})`, reload Studio dengan `Ctrl + Shift + R`.

### Perubahan tidak tampil di website

1. Sudah **Publish**? (bukan cuma Save)
2. Sudah lewat 60 detik?
3. Refresh dengan **Ctrl + Shift + R**, bukan F5 biasa
4. Still tidak? cek browser console (F12) untuk error

### Konten berantakan //layout rusak

- Section kosong tidak muncul — itu normal, bukan bug
- Section `map` tanpa Lat/Lng tidak muncul — isi keduanya
- Menu banyak tapi tampil semua sekaligus — kurangi jumlah panel

### Menu lambat

Terlalu banyak gambar besar. Kompres gambar sebelum upload, atau kurangi jumlah
panel.

### Brand baru tidak muncul di `/brands`

Periksa:
- `Status` = `active`?
- `Featured` = `true`?
- `Order` terisi?

### Brand tidak muncul di dropdown navigasi

Dropdown dibaca dari dokumen **Header Menu — BRANDS Dropdown**. Sejak
2026-12-05, brand publik yang belum dimasukkan ke `Rows` dikelompokkan ke satu
baris **More Brands** — bukan satu baris per brand. Jadi brand baru tidak hilang
dari header, tapi kategori tidak ikut membengkak. Untuk kategori yang tepat,
tambahkan ke `Rows`; brand itu keluar dari **More Brands** setelah revalidate.

Di mobile, BRANDS membuka panel kategori dengan pencarian. Pilih kategori untuk
melihat daftar brand-nya; tombol Back kembali ke kategori atau menu utama.

Cek juga: `Status` = `active` dan `Featured` = `true`.

> Dulu dropdown dibaca dari file hardcoded `src/data/brandCategories.js`. File
> itu **sudah dihapus** — sekarang semuanya dari dokumen BRANDS Dropdown.

### Field lama yang sudah dihapus

Refactor 2026-11-26 mengganti `sections[]` dengan field eksplisit yang
benar-benar dirender. Yang dihapus dari schema: `sections`, `theme`,
`heroIntro`. `menuHeading` dipertahankan dan sekarang benar-benar dipakai.
`categories` sudah dihapus sejak 19/10.

Kalau ada dokumen lama yang masih menyimpan `sections` di dataset, datanya
diabaikan website dan bisa dibersihkan dengan
`npm run migrate:worlds -- --dataset=production --drop-sections --apply`.

---

## 8. Ringkasan Field

Setiap field `world`, grouped:

**Identity** — `name`, `slug`

**Listing & Navigation** — `tagline`, `speciality`, `image`, `logo`

**Hero** — `heroEyebrow`, `heroTitle`, `gallery`

**Intro & Specifications** — `description`, `specsHeading`, `specifications[]`

**Feature Cards** — `featuresHeading`, `features[]`

**Menu** — `menuHeading`, `menuStyle`, `menuPanels[]`

**Location & Map** — `mapHeading`, `mapLat`, `mapLng`, `mapZoom`, `address`,
`whatsapp`, `hours[]`

**Contact & Links** — `instagramUrl`, `ctas[]`

**SEO** — `seoTitle`, `seoDescription`, `socialImage`, `noIndex`,
`localBusinessType`

**Publishing** — `order`, `status`, `featured`

Catatan: `image` di sini adalah **Card Image** — thumbnail kartu di `/brands`.
`localBusinessType` menentukan tipe JSON-LD (Restaurant, Resort, dst); pilih
`None` bila alamat/telepon belum lengkap. `order` default 100; kosong berarti
paling akhir.

---

## 9. Tipe Dokumen Lain

### Event

Untuk `/events`. Field: `title`, `category`, `date`, `time`, `location`,
`capacity`, `entry`, `description`, `image`, `link`, `status`
(`active`/`draft`/`archived`; kosong = active).

`category` bisa dipilih dari saran Music & Listening, Dining & Terroir,
Leisure & Community, Workshop & Craft, atau diketik bebas.

### Contact Info — arsip

Tidak dibuka dari sidebar dan tidak dibaca website sejak 7 Desember 2026.
Nomor, alamat, dan jam untuk `/contact` ada di grup **7 - Location & Map**
tiap dokumen brand.

### Carousel Image

Slide marquee di homepage. `placement` harus `home`. Field: `title`, `image`,
`alt`, `brand`, `order`, `active`.

Set `active` = `false` untuk sembunyikan slide tanpa menghapus.

### Career

Satu dokumen = satu lowongan. Field: `title`, `department`, `brand`,
`location`, `employmentType`, `summary`, `description`, `requirements[]`,
`applyUrl`, `isUrgent`, `status`, `order`, `postedAt`.

`brand` adalah **reference ke dokumen World**. Pilih world yang sesuai
(mis. `Samsara Jakarta`); kosongkan untuk lowongan tingkat grup. Nama world
dipakai sebagai chip di kartu dan `hiringOrganization.name` di JSON-LD.

### Career Page

Hanya 1 dokumen. Isi **Hero** (Eyebrow, Headline, Intro), **Listings**
(Tampilkan Strip Logo Brand, Judul Saat Ada Lowongan), **Teks Bawah** (Teks Kecil,
Judul, Paragraf, Tombol, Catatan), **Google Form Default**, dan SEO.

Teks Bawah tampil otomatis saat tidak ada lowongan aktif. Tombol memakai Google
Form Default. Paragraf juga dipakai saat filter departemen tidak menemukan hasil.

---

## 10. Command yang Sering Dipakai

### Studio

```powershell
cd "D:\Project Website Samsara Group\studio"
npx sanity deploy           # WAJIB setelah ubah schemaTypes
npx sanity dev -- --no-auto-updates   # kalau mau jalan manual (Dev.cmd lebih praktis)
npx tsc --noEmit            # cek error TypeScript
```

### Website

```powershell
cd "D:\Project Website Samsara Group\website"
npm run dev                       # jalankan website
npm run build                     # build production
npm run lint                      # cek kode
npm audit                         # cek dependency
npm run smoke                     # cek situs + kecocokan halaman dengan isi Sanity
```

### Launcher

```powershell
D:\Project Website Samsara Group\Dev.cmd            # website + studio + watchdog
D:\Project Website Samsara Group\Dev.cmd --status   # cek status saja
```

### Kalau lupa, blok kosong tidak merusak halaman

Blok opsional yang kosong otomatis disembunyikan. Tidak ada lagi array
`sections[]`; kalau ragu, biarkan field Specifications/Features/Menu/Map kosong
lalu publish — halaman tidak akan rusak. Isi nanti kalau sudah siap.

---

## 11. Batas Free Plan

Project `p5zu5azj` masih di paket **Free**. Ini batasnya dan pemakaian
sekarang.

### Pemakaian

| Metrik | Limit Free | Sekarang | Sisa |
|---|---|---|---|
| Dokumen | 10.000 | 165 | 98% |
| Assets | 100 GB | 59.8 MB (123 gambar) | 99.9% |
| Bandwidth/bulan | 100 GB | dipantau | — |
| API CDN request/bulan | 1 juta | dipantau | — |
| API request/bulan | 250 ribu | dipantau | — |
| Dataset | 2 (public only) | 1 | 1 slot |
| User seat | 20 | 1 | 19 slot |
| Content type | unlimited | 8 | — |

Pantau di **sanity.io/manage** → project `p5zu5azj` → tab **Usage**.

### Tiga hal penting

**1. Dataset public — bisa di-scrape siapa pun.**

Query GROQ bisa dibaca tanpa token apa pun. Yang bisa diambil orang lain:

| Yang bisa di-scrape | Contoh |
|---|---|
| Nama brand | Acasa, Grove, Outpace, Samsara, Svarga |
| Nomor WhatsApp | nomor brand yang tampil di `/contact` |
| Alamat lengkap | alamat venue yang tampil di `/contact` |
| Judul lowongan | Barista, Guest Experience Host |
| URL aset gambar | `cdn.sanity.io/images/p5zu5azj/...` |
| Link reservasi | `maps.app.goo.gl/...`, `linktr.ee/acasa.samsara` |

Nilai nomor dan alamat sengaja tidak ditulis di sini. Isinya sama dengan yang
sudah tampil publik di situs, jadi menyalinnya ke dokumen hanya menambah satu
daftar siap-pakai untuk spam.

Cara memastikan: kirim satu permintaan GET tanpa header autentikasi apa pun ke
endpoint query Content Lake (dokumentasi resmi **sanity.io → Content Lake →
HTTP API**). Tanpa token, hasilnya persis daftar nama brand di atas. Perintah
siap-salin tidak dicatat di dokumen publik ini — endpoint dan `projectId`
memang bersifat publik, tetapi tidak ada gunanya menyimpan resep scrape di
repo.

Menutupnya butuh **Growth $15/seat/bulan** (private dataset). Free plan tidak
mendukungnya sama sekali. **Write** tetap aman — mutation tanpa token ditolak
`403`.

**2. Tidak ada role Editor.**

Free plan hanya punya **Administrator** dan **Viewer**. Kalau kamuundang
editor lain, dia harus jadi Administrator — yang bisa menghapus seluruh
dataset. Di Growth ada role Editor terpisah.

**3. Tidak ada overage — kuota habis = diblokir.**

Untuk API, API CDN, dan bandwidth, Free plan **tidak boleh** lebih dari kuota.
Kalau habis → langsung diblokir, bukan ditagih. Email alert di 80% dan 100%.
Di Growth jadi pay-as-you-go ($0.30/GB bandwidth, $1 per 250k API CDN request).

### Kapan perlu upgrade

- **Data lokasi brand makin lengkap** (alamat lengkap, nomor banyak) →
  private dataset jadi prioritas, karena sekarang semuanya bisa di-scrape
- **Trafik naik / asset bertambah** → overage Growth lebih aman daripada
  diblokir
- **Mau SEARCHUNG editor lain** → butuh role Editor

### Hemat storage sekarang (gratis)

Satu aset **21.3 MB** — terlalu besar untuk web. Sanity tetap menyimpannya
utuh. Hapus yang tidak terpakai untuk bebaskan kuota.

---

## 12. Status Integrasi (diperbarui 14 November 2026)

| Area | Status |
|---|---|
| Schema `world.ts` | 9 tab, `tsc` 0 error |
| Field `Categories` | **Sudah dihapus dari schema** (18/10) - memang tidak pernah dibaca website |
| Dokumen `brandNav` | Dibuat, 5 baris, urutan sesuai brandNav |
| Dropdown BRANDS | **Full CMS** - urutan & judul dari dokumen `brandNav` |
| Label See All / Hover | Full CMS dari `brandNav` |
| Halaman brand mapan (5) | **Satu renderer `BrandPageView`**, seluruh isi dari CMS |
| Halaman brand baru | Otomatis lewat `src/app/[slug]/page.js` |
| `description` di website | sourced dari section Text Block |
| `specifications` di website | sourced dari section Specifications |
| Logo, menu, peta, alamat, WhatsApp | Dibaca dari CMS di kelima halaman brand |
| Field mati di halaman brand | **0** sejak 14/11 |
| Grove & Outpace | Publik, terindeks, `noIndex = false`; menu masih placeholder |
| `npm run build` | Compiled successfully, 0 error |
| `npm run lint` | 0 error, 17 warning `<img>` (pre-existing) |
| Hardcoded secret di source | 0 |
| Token Sanity di client bundle | Tidak ada (server-side only) |
| CSP | Nonce + `strict-dynamic`, tanpa `unsafe-eval` di production |
| `sanity deploy` | Sudah dijalankan - Studio online memuat field `whatsapp` |

### Isu yang masih terbuka

**1. `npm audit` di Studio masih 15**

Semua berasal dari `@sanity/cli` (alat build Studio): `adm-zip`, `js-yaml`,
`undici`. Perbaikannya cuma dengan downgrade `sanity` ke versi 5 — perubahan
besar yang tidak sepadan. Tool ini tidak pernah dikirim ke visitor website,
hanya jalan di komputer editor.

**2. PDF 43,9 MB di `public/`**

`public/2026-samsara-menu.pdf` (43.9 MB) tidak direferensikan kode mana pun tapi
tetap bisa diakses publik di `/2026-samsara-menu.pdf`. Kalau sudah tidak
dipakai, hapus agar repo ringan dan tidak menambah ukuran deploy.

**3. Aset Sanity 21,3 MB**

Satu aset besar yang kemungkinan tidak dipakai. Bikin storage dan
upload lebih berat.

**4. Dataset masih public**

Lihat [section 11](#11-batas-free-plan).

**5. Cache 60 detik**

Setelah publish di Studio, perlu tunggu 60 detik. Ini disengaja supaya website
tidak lambat dan tidak kena rate limit Sanity.

---

## 13. Kalau Ada Masalah

Bawa informasi ini:

1. URL Studio yang bermasalah
2. Nama dokumen yang bermasalah
3. Nama field yang bermasalah
4. Screenshot error
5. Pesan error dari browser console (F12 → Console)

Jangan menghapus dokumen yang bermasalah — set `status` jadi `draft` dulu
supaya website tidak ikut rusak.

---

## 14. Ringkasan Aturan Paling Penting

1. **Sanity = sumber kebenaran.** Website cuma membaca.
2. **Ubah konten** → Publish → tunggu 60 detik → hard refresh.
3. **Ubah schema** → `npx sanity deploy` wajib, tidak cukup push GitHub.
4. **Brand baru sebaiknya masuk ke BRANDS Dropdown**; kalau belum, muncul di
   baris **More Brands**.
5. **`featured = false`** = brand hilang total dari daftar.
6. **Jangan pakai slug** `samsara`/`svarga`/`acasa`/`outpace`/`grove` untuk
   brand baru.
7. **Token hanya di `.env.local`**, jangan pernah ditulis di kode.
8. **Dataset masih public** — jangan masukkan data sensitif sebelum upgrade.
9. **Jalankan Studio lewat `Dev.cmd`**, bukan `npm run dev` langsung.