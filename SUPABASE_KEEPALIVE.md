# Supabase keepalive

Pengunjung situs tetap menjadi sumber aktivitas alami melalui pencatatan halaman yang sudah ada di `app/composables/usePageTracking.ts`. Dua jadwal tambahan melakukan query baca kecil ke `page_visits` agar tetap ada aktivitas ketika situs sepi:

- Cloudflare Worker: setiap 5 hari (tanggal 1, 6, 11, 16, 21, 26, 31) pukul 00:00 UTC.
- GitHub Actions: setiap 5 hari (tanggal 1, 6, 11, 16, 21, 26, 31) pukul 06:00 UTC.

Jadwal memakai UTC. Dalam zona Asia/Singapore (UTC+8), jadwalnya adalah pukul 08:00 (Cloudflare) dan 14:00 (GitHub) setiap 5 hari.

Supabase Free menilai aktivitas proyek, tetapi request terjadwal tidak menjamin proyek pasti tidak dijeda. Supabase menyebut beberapa request database pengguna per hari biasanya cukup. Paket berbayar adalah pilihan untuk menghindari jeda karena inaktivitas.

## Menyiapkan Cloudflare Worker

Jalankan dari root repository setelah `wrangler` terautentikasi ke akun Cloudflare:

```sh
pnpm exec wrangler secret put SUPABASE_URL --config supabase-keepalive/wrangler.toml
pnpm exec wrangler secret put SUPABASE_ANON_KEY --config supabase-keepalive/wrangler.toml
pnpm exec wrangler deploy --config supabase-keepalive/wrangler.toml
```

Masukkan URL project Supabase dan anon/publishable key saat diminta. Jangan gunakan service-role key. Worker hanya memiliki scheduled handler dan tidak melayani request HTTP.

## Menyiapkan GitHub Actions

Di repository GitHub, buka **Settings → Secrets and variables → Actions → New repository secret** dan tambahkan:

- `SUPABASE_URL`: URL project, misalnya `https://<project-ref>.supabase.co`.
- `SUPABASE_ANON_KEY`: anon/publishable key project.

Workflow `Supabase keepalive` berjalan otomatis pada jadwalnya setelah file workflow masuk ke branch default. Bisa dijalankan manual lewat tab **Actions** → **Supabase keepalive** → **Run workflow**.

## Pemeriksaan

Kedua job membaca paling banyak satu ID dari `page_visits`; tidak menulis data baru. HTTP non-2xx membuat eksekusi gagal agar masalah izin tabel atau kredensial terlihat di log. Periksa log Cloudflare Worker dan GitHub Actions setelah deployment.
