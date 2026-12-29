# Content Update Guide — `federicojw-portfolio`

Panduan singkat untuk Fico agar bisa menambah atau mengubah konten portfolio **tanpa menyentuh kode UI/komponen**. Semua data konten terpusat di folder `src/content/` dan divalidasi otomatis oleh **Zod** saat build & test (kalau ada typo URL atau summary kepanjangan, validasi langsung memberi tahu).

---

## 1. Peta File Konten

| Yang mau diubah | File yang diedit |
| :--- | :--- |
| Nama, role hero, bio About, CV, email | `src/content/profile.ts` |
| Link sosial media (Hero & Footer) | `src/content/socials.ts` |
| Daftar project, gambar, & tombol link dinamis | `src/content/projects.ts` |
| Pengalaman (Work, Organization, Volunteer) | `src/content/experience.ts` |
| Daftar skill per kategori | `src/content/skills.ts` |
| Pendidikan (BINUS, SMA, GPA) | `src/content/education.ts` |
| Sertifikat & PDF credentials | `src/content/credentials.ts` |
| Ganti warna aksen **Deep Crimson ↔ Blue** | `src/app/layout.tsx` (`data-accent="red"` → `"blue"`) |

---

## 2. Cara Menambah Project Baru (< 5 menit)

1. **Siapkan gambar cover** (rasio landscape 16:10 atau 16:9), taruh di:
   - `public/assets/projects/project-004-cover.webp`
   - Tambahan gallery (opsional): `public/assets/projects/project-004-gallery-01.webp`, `...02.webp`
   - *Tip:* Kalau gambarnya masih `.png`/`.jpg`, jalankan `pnpm images` untuk optimasi ke `.webp`.
2. **Buka `src/content/projects.ts`**:
   - Sudah tersedia template **`project-004`** dan **`project-005`** dengan `published: false`.
   - Ubah `published: false` → `published: true`.
   - Isi `slug` (huruf kecil & hyphen, mis. `'my-awesome-app'`), `title`, `summary` (**maksimal 180 karakter**), `stack`, `cover`, `gallery`, dan `body`.
   - Untuk project ke-6 dan seterusnya, cukup **copy-paste satu blok object** `{ id: 'project-006', ... }`.
3. **Atur tombol link per project (`links`):**
   Kamu bebas pilih tombol mana saja yang muncul — atau kosongkan `links: []` kalau tidak ada link publik:
   ```ts
   links: [
     { kind: 'demo', label: 'Live Demo', href: 'https://...' },
     { kind: 'github', label: 'GitHub', href: 'https://github.com/federicojw/...' },
     { kind: 'playstore', label: 'Google Play', href: 'https://play.google.com/...' },
     { kind: 'appstore', label: 'App Store', href: 'https://apps.apple.com/...' },
     { kind: 'website', label: 'Website', href: 'https://...' },
     { kind: 'download', label: 'Download App', href: 'https://...' },
   ],
   ```
   *(Semua URL eksternal wajib diawali `https://`.)*

---

## 3. Cara Mengubah Foto Profil & CV

- **Foto profil (no-background):** timpa file `public/assets/profile/federicojw_profilepicture.webp` dengan foto cutout terbaru (nama file persis sama).
- **CV terbaru:** timpa file `public/assets/docs/Federico_Justian_Wijono_CV.pdf`.

---

## 4. Cara Menambah Pengalaman Kerja (Work / Internship)

- Di `src/content/experience.ts`, sudah ada template `exp-work-template` dengan `published: false`.
- Selama belum ada item `category: 'work'` yang `published: true`, tab **Work** tetap tampil dengan kartu placeholder *"Work experience coming soon"*.
- Begitu kamu ubah jadi `published: true` dengan data nyata, kartu placeholder otomatis tergantikan oleh daftar pengalaman kerjamu.
- **Multi-image auto-slider:** masukkan array object `{ src, caption }` di field `images`:
  ```ts
  images: [
    { src: '/assets/experience/work-01.webp', caption: 'Team demo day' },
    { src: '/assets/experience/work-02.webp', caption: 'Production launch' },
  ],
  ```
  Jika >1 gambar, slider otomatis crossfade tiap beberapa detik dan pause saat di-hover. Jika 1 gambar, tampil statis.

---

## 5. Cara Mengganti Warna Aksen (Deep Crimson ↔ Blue)

Buka `src/app/layout.tsx`, cari `<html ... data-accent="red">`, lalu ubah menjadi:
```tsx
data-accent="blue"
```
Semua tombol, focus ring, katana glint, dan highlight otomatis berpindah dari Deep Crimson (`#8B0D1A`) ke preset Blue (`#007AFF` light / `#0A84FF` dark) tanpa ubah satu pun komponen.

---

## 6. Verifikasi Sebelum Publish

Jalankan perintah ini di terminal sebelum push/deploy:
```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```
Jika semua hijau, repository siap di-push ke GitHub dan dideploy ke Vercel.
