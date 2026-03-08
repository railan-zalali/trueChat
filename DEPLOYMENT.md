# Panduan Deployment (Online)

Aplikasi ini telah dikonfigurasi untuk dapat di-deploy dengan mudah ke platform cloud seperti **Render**, **Railway**, atau **Heroku**.

## Prasyarat
Pastikan Anda memiliki akun di salah satu penyedia layanan cloud tersebut. Panduan ini akan menggunakan **Render** sebagai contoh karena memiliki paket gratis yang cukup baik.

## Langkah-langkah Deployment ke Render.com

1.  **Push ke GitHub/GitLab**
    *   Pastikan kode aplikasi ini sudah di-push ke repository GitHub atau GitLab Anda.

2.  **Buat Web Service Baru di Render**
    *   Masuk ke Dashboard Render.
    *   Klik **New +** dan pilih **Web Service**.
    *   Hubungkan repository GitHub/GitLab Anda.

3.  **Konfigurasi Service**
    *   **Name**: (Bebas, misal: `truechat-app`)
    *   **Region**: (Pilih yang terdekat, misal: Singapore)
    *   **Branch**: `main` (atau branch yang Anda gunakan)
    *   **Root Directory**: (Biarkan kosong / `.`)
    *   **Runtime**: `Node`
    *   **Build Command**: `npm install && npm run build`
    *   **Start Command**: `npm start`

4.  **Environment Variables**
    Klik tombol **Advanced** atau scroll ke bawah ke bagian **Environment Variables** dan tambahkan:

    | Key | Value | Keterangan |
    | --- | --- | --- |
    | `NODE_ENV` | `production` | Wajib untuk mode produksi |
    | `MONGODB_URI` | `mongodb+srv://...` | Connection string MongoDB Atlas Anda |
    | `JWT_SECRET` | `rahasia_anda_disini` | Kunci rahasia untuk token JWT |
    | `CLIENT_URL` | `https://nama-app-anda.onrender.com` | URL aplikasi Anda setelah deploy (untuk CORS) |

    *Catatan: `PORT` akan diatur otomatis oleh Render.*

5.  **Deploy**
    *   Klik **Create Web Service**.
    *   Tunggu proses build dan deploy selesai.

## Struktur Project untuk Deployment
Kami telah memodifikasi struktur project agar mendukung **Monolithic Deployment** (Frontend & Backend dalam satu server):

*   **Root `package.json`**: Mengatur skrip `build` untuk menginstall dependensi server & client, serta membangun (build) frontend React.
*   **Server (`server.js`)**: Dikonfigurasi untuk menyajikan file statis Frontend (`client/dist`) saat berjalan di mode `production`.
*   **Client (`api.ts`, `useSocket.ts`)**: Dikonfigurasi untuk menggunakan URL relatif saat di produksi, sehingga otomatis terhubung ke backend yang sama.

## Troubleshooting
*   Jika terjadi error saat build, periksa log di dashboard Render.
*   Pastikan `MONGODB_URI` sudah benar dan IP Whitelist di MongoDB Atlas sudah mengizinkan akses dari mana saja (`0.0.0.0/0`) atau IP Render.
