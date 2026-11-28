# Portofolio Resmi — Muhammad Thufeil Putrayama
**UI/UX Designer • AI Chatbot & RAG Engineer • Junior Web Programmer (BNSP Certified)**

Website portofolio interaktif berkinerja tinggi yang dibangun menggunakan **Vanilla HTML5, CSS3, dan JavaScript (ES6+)** tanpa *framework overhead*. Dirancang dengan estetika *futuristic dark mode*, efek *glassmorphism*, *Web Audio API micro-interactions*, serta menyajikan portofolio riil berbasis hasil pengujian kuantitatif.

---

## 🌟 Pilar Portofolio Utama

1. **Showcase 1: Perancangan UI/UX Platform Keuangan RT 02 (Penulisan Ilmiah - PI)**
   - **Tautan Figma Langsung**: [FILE ASLI - 2](https://www.figma.com/design/MJfDGNE7hkUOc93Ey9SGgQ/FILE-ASLI--2-?node-id=0-1&t=WSabwwXacDhXABxX-1)
   - **Metodologi**: 5-Tahap *Design Thinking* (*Empathize, Define, Ideate, Prototype, Test*).
   - **Pengujian Usabilitas**: Diuji langsung menggunakan **Maze Usability Testing** dengan **100% Task Completion Rate** (17 Partisipan warga & pengurus).
   - **Fitur Interaktif**: *Screen switcher* antara halaman Beranda & Heatmap Maze dengan alur Pembayaran Iuran QRIS digital.

2. **Showcase 2: Chatbot Layanan Informasi Akademik BAAK Berbasis RAG (Skripsi S1)**
   - **Repositori/Folder Berkas**: `project-chatbot-backup`
   - **Hasil Evaluasi Kuantitatif (30 Skenario Pengujian Nyata)**:
     - **86.67%** Akurasi Jawaban Faktual (26 dari 30 skenario).
     - **90.00%** Bebas Halusinasi (*Zero-Hallucination Grounding* - 27 dari 30 skenario).
     - **4.81 Detik** Rata-rata Waktu Respons Sistem.
   - **Simulator RAG Interaktif**: Pengunjung dapat menguji pertanyaan sampel untuk mensimulasikan pencarian vektor (*cosine similarity matching*) dan ekstraksi rujukan akademik.

3. **Sertifikasi & Kredensial Resmi**:
   - **BNSP Junior Web Programmer (2026)** — Dinyatakan **"KOMPETEN"** oleh Badan Nasional Sertifikasi Profesi.
   - **S1 Sistem Informasi Universitas Gunadarma** — IPK **3.72 / 4.00** (Sangat Memuaskan).
   - **SMA KORPRI Bekasi** — Jurusan MIPA, Rata-rata Nilai Ujian **91.63**.

4. **Digital Content Creation & Video Editing**:
   - Pengalaman *freelance content creator* sejak Agustus 2022.
   - Fokus: Riset topik mendalam, *storytelling*, penulisan naskah kreatif, editing audio-visual di **CapCut & Kinemaster**, serta aset desain di **Canva**.

---

## 📂 Struktur Berkas

```
thufeil-portfolio/
├── index.html       # Struktur semantik HTML5, navigasi, showcase interaktif, terminal shell
├── style.css        # Desain Vanilla CSS (Tokens, Glassmorphism, Responsive Grid, Animations)
├── app.js           # Logika interaktif JS (Audio API Synth, 3D Gyroscope Tilt, Terminal CLI, Modals)
├── serve.js         # Server lokal Node.js ringan dengan zero-cache headers
├── README.md        # Dokumentasi portofolio
└── assets/
    ├── avatar_studio.png                     # Foto profil studio dengan efek amber lighting
    ├── avatar.jpg                            # Foto profil asli
    ├── figma_rt02_landing.jpg                # Halaman Beranda & Heatmap Maze (FILE ASLI - 2)
    ├── figma_rt02_dashboard.jpg              # Alur Pembayaran QRIS Digital (FILE ASLI - 2)
    ├── chatbot_akurasi_skripsi.png           # Grafik evaluasi akurasi & performa skripsi RAG
    ├── content_creation_thumb.png            # Media visual karya produksi konten digital
    ├── fmvp_poster.png                       # Desain PUBG Mobile Design Challenge (FMVP)
    └── CV_ATS_MUHAMMAD_THUFEIL_PUTRAYAMA.pdf # Berkas PDF resmi CV format ATS
```

---

## 🚀 Cara Menjalankan Secara Lokal

1. Pastikan **Node.js** telah terinstal di komputer.
2. Buka terminal pada folder proyek ini:
   ```bash
   node serve.js
   ```
3. Buka browser dan akses:
   👉 **http://localhost:3333/**

Atau langsung buka file `index.html` pada browser favorit Anda.
