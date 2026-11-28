(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;

  // ===== 1. Signature Thermal Cursor Heatmap on Hero =====
  var c = document.getElementById('heat');
  if (c && c.getContext && !reduce) {
    var x = c.getContext('2d'), pts = [], run = false, W = 0, H = 0;
    var dpr = Math.min(devicePixelRatio || 1, 2);
    function size() {
      var r = c.parentNode.getBoundingClientRect();
      W = r.width; H = r.height;
      c.width = W * dpr; c.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    addEventListener('resize', size);
    c.parentNode.addEventListener('pointermove', function(e) {
      var r = c.getBoundingClientRect();
      pts.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
      if (!run) { run = true; requestAnimationFrame(draw); }
    }, { passive: true });
    function draw(now) {
      x.clearRect(0, 0, W, H);
      pts = pts.filter(function(p) { return now - p.t < 1500; });
      pts.forEach(function(p) {
        var a = 1 - (now - p.t) / 1500;
        var R = 62 + a * 52;
        var g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
        g.addColorStop(0, 'rgba(255,59,31,' + (0.58 * a) + ')');
        g.addColorStop(0.48, 'rgba(255,210,31,' + (0.42 * a) + ')');
        g.addColorStop(1, 'rgba(255,210,31,0)');
        x.fillStyle = g;
        x.fillRect(p.x - R, p.y - R, R * 2, R * 2);
      });
      if (pts.length) requestAnimationFrame(draw);
      else { run = false; x.clearRect(0, 0, W, H); }
    }
  }

  // ===== 2. Ambient Cursor Glow + Smooth Hero Parallax (Desktop) & Opt-In Gyro (Mobile Only) =====
  var glow = document.getElementById('glow');
  if (glow && fine && !reduce) {
    addEventListener('pointermove', function(e) {
      glow.style.opacity = '1';
      glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    }, { passive: true });
    document.addEventListener('mouseleave', function() { glow.style.opacity = '0'; });
  }

  var hero = document.getElementById('atas');
  var photo = document.getElementById('heroPhoto');
  var h1 = hero ? hero.querySelector('h1') : null;
  var gb = document.getElementById('gyrobtn');
  var gyroOn = false, sensor = false;

  function clamp(v) { return Math.max(-1, Math.min(1, v)); }
  function par(mx, my) {
    if (photo) photo.style.transform = 'perspective(1000px) rotateY(' + (mx * 9).toFixed(2) + 'deg) rotateX(' + (-my * 7).toFixed(2) + 'deg)';
    if (h1) h1.style.transform = 'translate(' + (-mx * 9).toFixed(2) + 'px,' + (-my * 5).toFixed(2) + 'px)';
  }

  if (hero && fine && !reduce) {
    hero.addEventListener('pointermove', function(e) {
      var r = hero.getBoundingClientRect();
      par(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    }, { passive: true });
    hero.addEventListener('pointerleave', function() { par(0, 0); });
  } else if (gb && !fine && !reduce && window.DeviceOrientationEvent) {
    // Only show Gyro button on actual touch devices (never cluttering desktop hero!)
    gb.hidden = false;
    function onOrient(e) {
      if (!gyroOn || e.gamma == null) return;
      par(clamp(e.gamma / 25), clamp(((e.beta || 0) - 45) / 25));
    }
    gb.addEventListener('click', function() {
      if (gyroOn) {
        gyroOn = false;
        par(0, 0);
        gb.setAttribute('aria-pressed', 'false');
        gb.textContent = 'Gyro: mati';
      } else {
        function go() {
          gyroOn = true;
          if (!sensor) { addEventListener('deviceorientation', onOrient); sensor = true; }
          gb.setAttribute('aria-pressed', 'true');
          gb.textContent = 'Gyro: nyala';
        }
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          DeviceOrientationEvent.requestPermission().then(function(s) {
            if (s === 'granted') go();
          }).catch(function() {});
        } else {
          go();
        }
      }
    });
  }

  // ===== 3. Interactive Project Screenshot Tabs & Dual-Pane Poster Switcher =====
  document.querySelectorAll('.sheet.shot').forEach(function(sheet) {
    var tabs = sheet.querySelectorAll('.tabs button');
    var img = sheet.querySelector('.shot-stage img');
    var cap = sheet.querySelector('figcaption');
    var article = sheet.closest('article');
    if (!tabs.length || !img) return;

    tabs.forEach(function(b) {
      b.addEventListener('click', function() {
        tabs.forEach(function(t) { t.setAttribute('aria-selected', String(t === b)); });
        if (!reduce) img.style.opacity = '0.3';
        img.onload = function() { img.style.opacity = '1'; };
        img.src = b.dataset.img;
        if (b.dataset.alt) img.alt = b.dataset.alt;
        if (cap && b.dataset.cap) cap.textContent = b.dataset.cap;
        if (article && b.dataset.pane) {
          article.querySelectorAll('.poster-pane').forEach(function(p) {
            p.hidden = (p.dataset.pane !== b.dataset.pane);
          });
        }
      });
    });
  });

  // ===== 4. Filter Karya + Dynamic Numbering & Alternating Sides =====
  var fb = document.querySelectorAll('.filters button');
  var items = document.querySelectorAll('#karya article[data-cat]');

  function updateAlternatingRows() {
    var vis = 0;
    items.forEach(function(it) {
      if (!it.hidden) {
        it.classList.toggle('flip', vis % 2 === 1);
        it.querySelectorAll('.row-idx').forEach(function(idxEl) {
          idxEl.textContent = String(vis + 1).padStart(2, '0');
        });
        vis++;
      }
    });
  }

  fb.forEach(function(b) {
    b.addEventListener('click', function() {
      fb.forEach(function(x) { x.setAttribute('aria-pressed', String(x === b)); });
      var f = b.dataset.f;
      items.forEach(function(it) {
        var cats = (it.dataset.cat || '').split(/\s+/);
        it.hidden = (f !== 'all' && cats.indexOf(f) === -1);
      });
      updateAlternatingRows();
    });
  });
  updateAlternatingRows();

  // ===== 5. Project Detail Modal (Clean Single-Column Structured) =====
  var D = {
    rag: {
      k: 'Skripsi S1 Sistem Informasi, 2026 — AI Engineering & Fullstack RAG',
      t: 'Chatbot Informasi Akademik BAAK Universitas Gunadarma',
      s: 'Sistem tanya jawab akademik cerdas berbasis Retrieval-Augmented Generation (RAG) untuk layanan informasi Biro Administrasi Akademik & Kemahasiswaan (BAAK) Universitas Gunadarma. Mengimplementasikan Hybrid Search Engine (BM25 Okapi + Dense Vector multilingual-e5-base) dengan Reciprocal Rank Fusion (RRF), Query Transformation otomatis (Groq LLaMA 3.3 70B & Google Gemini), transparansi sitasi dokumen resmi, panel admin incremental indexing, serta perlindungan keamanan stateless JWT.',
      m: [
        ['Akurasi Jawaban', '86,67% (Valid BAAK)'],
        ['Bebas Halusinasi', '90,00% (Tanpa Halusinasi)'],
        ['Hit Rate@5 Hybrid', '76,7% (+13,4 pt)'],
        ['Mean Reciprocal Rank', '0,644 (Tertinggi)'],
        ['Waktu Respons', '4,81 detik'],
        ['Retrieval Latency', '175 ms']
      ],
      h: [
        'Pengujian Akurasi Skripsi: Diuji pada 30 skenario pertanyaan akademik resmi BAAK, menghasilkan akurasi jawaban 86,67%, 90,00% bebas halusinasi, dan rata-rata waktu respons 4,81 detik.',
        'Ablation Study Retrieval: Pengujian kuantitatif 4 skenario membuktikan integrasi hybrid BM25 + Vektor menaikkan Hit Rate@5 menjadi 76,7% dan MRR 0,644 dengan retrieval latency hanya 175 ms.',
        'Hybrid Search Engine: Menggabungkan Sparse Search (BM25 Okapi) dan Dense Vector Search (ChromaDB + multilingual-e5-base) menggunakan Reciprocal Rank Fusion (RRF) untuk menjamin akurasi nama dosen dan kode kelas spesifik.',
        'Query Transformation Otomatis: Mentransformasikan pertanyaan bahasa alami mahasiswa menjadi query pencarian formal terstruktur menggunakan model LLM sebelum proses retrieval.',
        'Multi-LLM & Key Rotation Resilience: Integrasi Groq (LLaMA 3.3 70B) dengan failover ke Google Gemini API yang dilengkapi rotasi dinamis 3 API Key dan model cascade fallback.',
        'Transparansi Sitasi Sumber: Setiap bubble jawaban secara transparan menyematkan badge dokumen resmi kampus ([Sumber: ...]) untuk menjamin akurasi faktual.',
        'Incremental Indexing Admin: Panel kontrol administrator kampus untuk mengunggah PDF/TXT secara otomatis dengan ekstraksi tabel pintar, serta sinkronisasi vektor instan berbasis MD5 hash tanpa rebuild total.',
        'Keamanan Terstandarisasi: Dilindungi otentikasi Stateless JWT (HS256) dengan in-memory blacklist, hashing password Bcrypt (12 rounds), reset password OTP via email, dan Rate Limiting (SlowAPI).'
      ],
      x: 'Python 3.11, FastAPI, ChromaDB, BM25 Okapi, HuggingFace (multilingual-e5-base), Groq API, Google Gemini, PyJWT, Bcrypt, SlowAPI, JavaScript, HTML5/CSS3'
    },
    rt: {
      k: 'Penulisan Ilmiah, UI/UX dan web · Versi Awal',
      t: 'Platform iuran dan kas RT 02 di Figma (Versi Awal)',
      s: 'Perancangan UI/UX website tata kelola iuran warga dan laporan kas yang transparan sebagai fondasi awal sebelum iterasi Redesain Prestige. Dilengkapi portal Warga dan Admin RT, alur pembayaran QRIS, transparansi arus kas, dan riwayat transaksi, lalu diuji langsung lewat Maze.',
      m: [
        ['Penyelesaian tugas', '100%'],
        ['Partisipan', '17 warga dan pengurus'],
        ['Metode', 'Design Thinking, 5 tahap']
      ],
      h: [
        'Empathize, Define, Ideate, Prototype, Test, membagi antarmuka menjadi mode Warga dan Admin RT.',
        'Dashboard Admin memuat kontrol kas, aksi cepat tambah warga & buat tagihan, serta verifikasi konfirmasi pembayaran warga.',
        'Uji Maze pada alur navigasi beranda, verifikasi kas masuk, dan pembayaran iuran QRIS.'
      ],
      x: 'Figma, Design Thinking, Maze, Wireframing, Prototyping',
      link: 'https://www.figma.com/design/MJfDGNE7hkUOc93Ey9SGgQ/FILE-ASLI--2-?node-id=0-1&p=f&t=LynvMIPhusCoYndW-0',
      linkText: 'Buka prototipe awal di Figma ↗'
    },
    rt_redesign: {
      k: 'UI/UX Redesign · Luminous Porcelain (Edisi Prestige)',
      t: 'Redesain Platform Iuran & Kas RT 002 (57 Layar Figma Pro)',
      s: 'Pembaruan visual dan arsitektur informasi menyeluruh dari desain awal kas RT 02 menggunakan pendekatan Luminous Porcelain, navigasi kapsul melayang (Floating Pill Navigation), tipografi Inter Tight display & tabular numerals, serta perluasan ke pengalaman mobile native 390px.',
      m: [
        ['Total Layar Desain', '57 Frame Auto-Layout'],
        ['Desktop & DS', '35 Desktop + 1 Design System'],
        ['Mobile 390px', '21 Layar Responsif'],
        ['Prototipe Interaktif', '3 Alur Terhubung'],
        ['Bahasa Desain', 'Luminous Porcelain']
      ],
      h: [
        'Transparansi Kas Publik Terbuka: menampilkan kartu saldo kolektif Rp 17.632.500, pemasukan Rp 39.985.000, pengeluaran Rp 22.352.500, grafik arus kas, dan distribusi anggaran tanpa perlu login.',
        'Paspor Iuran Warga & QRIS Instan: kartu progres jejak 12 bulan per blok rumah (10 Lunas, 2 Aktif), scan QRIS resmi RT 002, dan e-kuitansi PDF otomatis.',
        'Panel Bendahara & Mobile Approver: antrean verifikasi transfer/QRIS masuk Rp 480.000 dengan aksi Setujui/Tolak satu klik di desktop maupun versi mobile 390px.',
        'Design System Terkunci 100% Native Auto-Layout: palet Royal Sapphire & Deep Obsidian, ikon Frosted Porcelain, dan Inter Tabular Numerals agar seluruh nominal rupiah sejajar presisi.'
      ],
      x: 'Figma, 100% Native Auto-Layout, Design System, Mobile UI (390px), Interactive Prototyping, Tabular Typography',
      link: 'https://www.figma.com/design/M6BpaoTpmjzvcyeAhCsjJt/Iuran_Kas_RT002_REDESAIN?node-id=1-1&p=f&t=EaQp75faT92iEo6s-0',
      linkText: 'Buka redesain di Figma ↗'
    },
    brandedym: {
      k: 'Aplikasi Web (Laravel & MySQL) · PHP 8.4 & Dual-Theme UI',
      t: 'BrandedYM — Sistem Informasi Persediaan Toko Pakaian',
      s: 'Aplikasi web berbasis Laravel & MySQL untuk manajemen inventaris dan rantai pasok toko pakaian. Dilengkapi tampilan Tema Terang & Tema Gelap, valuasi aset stok, grafik arus 6 bulan & komposisi kategori, Command Palette (Ctrl+K), lonceng peringatan stok menipis, pencarian & filter server-side, pemulihan kata sandi, serta ekspor laporan PDF dan Excel.',
      m: [
        ['Stack Backend', 'Laravel 13 / PHP 8.4'],
        ['Antarmuka', 'Dual-Theme (Gelap & Terang)'],
        ['Akses Cepat', 'Command Search Ctrl+K'],
        ['Laporan Cetak', 'Export PDF & Excel']
      ],
      h: [
        'Dashboard Eksekutif Dual-Theme: banner valuasi aset inventaris (modal, potensi jual, margin), grafik arus barang 6 bulan, dan komposisi stok per kategori (Chart.js).',
        'Peringatan Stok Menipis & Aksi Cepat: lonceng notifikasi real-time di topbar dengan pintasan + Restock langsung ke SKU kritis serta simulasi perubahan stok.',
        'Master Data & Filter Server-Side: pencarian lintas halaman, filter kategori & status stok, kode SKU otomatis anti-duplikat, serta kalkulator margin laba.',
        'Keamanan & Manajemen Akun Lengkap: pembagian hak akses Admin & Pimpinan, halaman Profil & Ganti Sandi mandiri, proteksi mass-assignment, dan fitur Lupa Kata Sandi.',
        'Laporan Mutasi Dinamis: ringkasan total unit & nilai transaksi periode berjalan dengan ekspor instan ke Microsoft Excel (.xlsx) dan dokumen PDF (DomPDF).'
      ],
      x: 'Laravel, PHP 8.4, MySQL, Blade Engine, Bootstrap 5, Chart.js, DomPDF, OpenSpout Excel, Dual-Theme CSS'
    },
    ares_pmdc: {
      k: 'PUBG Mobile Design Challenge S2 • Generative AI & Directed Pose Synthesis',
      t: 'Poster Super Team Alter Ego Ares (144 Points Week 3)',
      s: 'Karya desain poster esports resmi bertema "Super Team Back in Action" untuk merayakan rekor performa 144 poin Alter Ego Ares di Super Brief Week 3 2026 PMPL ID Spring. Seluruh visual diproduksi melalui alur kerja Generative AI terarah: merekayasa pose tubuh para atlet via AI pose transfer, menyusun staging multi-subjek secara proporsional, lalu menyatukan pencahayaan api medan tempur secara generatif (image-to-image).',
      m: [
        ['Ajang', 'PMDC Season 2 (2026 PMPL ID)'],
        ['Metode Produksi', 'Directed Generative AI Pipeline'],
        ['Teknik Kunci', 'AI Pose Transfer & Img2Img'],
        ['Subjek & Rekor', 'Alter Ego Ares (144 Poin)'],
        ['Akun Kreator', '@spidiron (Instagram)'],
        ['Format', '1.080 × 1.440 px (Portrait 3:4)']
      ],
      h: [
        'AI Pose Manipulation & Directed Staging: Mengarahkan pose dinamis para pemain esports agar gestur tubuh (hero center "ground smash" berapi) memiliki aksi dinamis yang intens.',
        'Multi-Subject Composition: Menata tata letak, skala, dan hierarki visual antar-pemain dalam satu kanvas komposit sebelum tahap sintesis visual.',
        'Generative Image-to-Image Blending: Menyelaraskan pencahayaan dramatis, kobaran api kendaraan off-road, partikel suar airdrop, dan trofi Golden Helmet PUBG Mobile secara organik.',
        'Penyelarasan Tipografi Statistik: Menyematkan tipografi statistik "144 POINTS PMPL WEEK 3" selaras dengan identitas broadcast turnamen.'
      ],
      x: 'Generative AI, AI Pose Transfer, Multi-Subject Staging, Image-to-Image Synthesis, Esports Branding, Tipografi Statistik',
      link: 'https://www.instagram.com/spidiron/',
      linkText: 'Instagram @spidiron ↗'
    },
    fmvp: {
      k: 'PUBG Mobile Design Challenge S2 • Generative AI & Cinematic Lighting',
      t: 'Poster Final MVP BOOM Esports (2026 PMPL ID Spring)',
      s: 'Karya desain poster esports resmi untuk merayakan gelar Final MVP 2026 PMPL ID Spring bagi pemain BOOM Esports. Diproduksi melalui manipulasi pose karakter berbasis AI, penataan aset supercar dan latar hutan malam, serta sintesis warna ungu-emas yang kohesif secara generatif.',
      m: [
        ['Ajang', 'PMDC Season 2 (2026 PMPL ID)'],
        ['Metode Produksi', 'Directed Generative AI Pipeline'],
        ['Teknik Kunci', 'AI Pose Staging & Rim-Light'],
        ['Subjek', 'BOOM Esports Final MVP'],
        ['Akun Kreator', '@spidiron (Instagram)'],
        ['Format', '1.080 × 1.440 px (Portrait 3:4)']
      ],
      h: [
        'AI Pose Manipulation: Menata gestur pemain inti secara presisi untuk menghasilkan pose berwibawa bersama atribut kejuaraan.',
        'Multi-Layer Visual Staging: Menyusun posisi subjek utama, bayangan atlet di latar belakang, supercar eksotis, dan hutan malam berkabut.',
        'Generative Atmospheric Synthesis: Menghasilkan pencahayaan rim-light ungu-merah tua yang menyinari siluet subjek secara konsisten.',
        'Integrasi Tipografi Statistik: Penataan metrik statistik turnamen resmi (damage, total elims, knockouts, avg survival time).'
      ],
      x: 'Generative AI, AI Pose Manipulation, Cinematic Lighting, Image-to-Image Synthesis, Color Grading, Esports Branding',
      link: 'https://www.instagram.com/spidiron/',
      linkText: 'Instagram @spidiron ↗'
    },
    geologika: {
      k: 'Video Dokumenter Sains & Geologi, Alur Kerja AI Agent',
      t: 'GeoLogika',
      s: 'Channel YouTube dokumenter investigatif sains dan geologi kebumian Nusantara. Seluruh produksinya dieksekusi dengan pipeline otomatisasi AI agent: riset literatur ilmiah, penulisan naskah edukatif, tata letak visual mixed media, kinetic typography tersinkronisasi, dan desain suara organik zero-gap.',
      m: [
        ['Investigasi', 'Geologi & Sains Nusantara'],
        ['Sinkronisasi', 'Faster-Whisper Zero-Gap'],
        ['Alur Kerja', 'AI Agent Automation']
      ],
      h: [
        'Mengarahkan perumusan topik, struktur 8-bab narasi ilmiah, prompt engineering, dan verifikasi fakta geologi.',
        'AI agent mengeksekusi ekstraksi beat fonemik audio, subtitle karaoke DP phoneme-alignment, dan animasi kinetic typography.',
        'Episode unggulan: "Kenapa Tidak Ada Jembatan Selat Bali?" dan "Mengalir Tiap Hari Kenapa Tak Habis?".'
      ],
      x: 'Prompt engineering, AI agent automation, Faster-Whisper, Python, MoviePy/FFmpeg, Kinetic typography',
      link: 'https://www.youtube.com/@GeoLogikaOfficial',
      linkText: 'Buka Channel @GeoLogikaOfficial ↗'
    },
    lemminoid: {
      k: 'Dokumenter Investigatif & Animasi Remotion 2D Berbasis Kode',
      t: 'Lemminoid',
      s: 'Channel YouTube dokumenter investigatif mendalam yang memadukan footage arsip nyata dengan animasi 2D berbasis kode deterministik (React & Remotion). Menerapkan standar broadcast lower-third, provenance footnote, serta visualisasi data geospasial presisi.',
      m: [
        ['Format', 'Investigasi & Analisis Geopolitik'],
        ['Animasi', 'Remotion 2D (Code-driven)'],
        ['Standar Visual', 'Broadcast Lower-Third']
      ],
      h: [
        'Memimpin riset data rantai pasok global, narasi investigatif, arsitektur alur cerita, dan arahan visual motion.',
        'AI agent mengompilasi kode animasi 2D berbasis TypeScript/React untuk menghasilkan grafik data dan peta geospasial akurat.',
        'Episode unggulan: "Nikel Indonesia Dikeruk Terus!! 13 Tahun Lagi Habis?!" dan "Setelah Diangkut Truk, Ini Yang Sebenarnya Terjadi".'
      ],
      x: 'React, Remotion 2D, TypeScript, Python, Prompt engineering, Broadcast motion design, FFmpeg',
      link: 'https://www.youtube.com/@Lemminoid',
      linkText: 'Buka Channel @Lemminoid ↗'
    },
    himpaudi: {
      k: 'Mata Kuliah Pengelolaan Proyek Sistem Informasi (4 SKS) • Figma Pro & SDD',
      t: 'Sistem Informasi & Desain Antarmuka HIMPAUDI Bekasi Timur (Figma Pro)',
      s: 'Proyek perancangan sistem informasi terpadu dan pembaruan antarmuka komprehensif (HIMPAUDI_Bekasi_Timur_Figma_Pro) pada mata kuliah Pengelolaan Proyek Sistem Informasi (4 SKS) di Universitas Gunadarma oleh Kelompok MIRACLE (Lead UI/UX Designer: Muhammad Thufeil Putrayama). Memfasilitasi digitalisasi 38 lembaga PAUD dan 184 pendidik aktif mencakup KTA digital ber-QR Code, e-tiket seminar, scanner presensi QR, direktori lembaga, dan dokumen SDD 92 halaman.',
      m: [
        ['Mata Kuliah', 'Pengelolaan Proyek SI (4 SKS)'],
        ['Total Layar Desain', '71 Frame Figma Auto-Layout'],
        ['Komposisi Layar', '1 DS · 61 Desktop · 9 Mobile'],
        ['Alur Prototipe', '4 Flow Interaktif'],
        ['Dokumentasi Teknis', '92 Halaman Dokumen SDD'],
        ['Skala Data', '38 PAUD · 184 Pendidik']
      ],
      h: [
        'Arsitektur 3 Halaman Figma Pro (Design System, Desktop App & Prototype 61 layar, Mobile Responsive 9 layar 390px) dengan 100% Native Auto-Layout.',
        'Menyusun Software Design Document (SDD) 92 halaman meliputi struktur navigasi, use case diagram, sekuens interaksi, dan rancangan basis data.',
        'Portal 3 Peran Independen: Masyarakat/Publik, Pendidik/Guru PAUD (dashboard, profil & KTA PDF, e-tiket diklat, live chat), dan Admin Cabang (13 menu panel kontrol).',
        'KTA Digital Nomor Resmi (32.75.02.XXXX) & Scanner Presensi QR langsung dari panel admin untuk validasi keanggotaan dan check-in peserta seminar.',
        'Direktori 38 Lembaga PAUD se-Kecamatan Bekasi Timur (22 SPS, 14 KB, 2 TPA) lengkap dengan filter kategori, NPSN, dan status kelurahan.'
      ],
      x: 'Figma, 100% Native Auto-Layout, Pengelolaan Proyek SI (4 SKS), Design System, Software Design Document (SDD), Prototyping',
      link: 'https://www.figma.com/design/zJw1JfStvHeKm7YPoN2UJV/HIMPAUDI_Bekasi_Timur_Figma_Pro?node-id=1-1&p=f&t=wjqwnJG7HVCDNLJL-0',
      linkText: 'Buka Figma Pro terbaru ↗'
    },
    bstation: {
      k: 'Aplikasi Multi-Platform, Network & OTT Protocol Engineering',
      t: 'Bstation & Bilibili Views Booster (Telemetry Protocol Engine)',
      s: 'Platform riset eksperimental dan aplikasi klien multi-platform (Desktop PC Windows, Node.js Backend, dan Android Native APK) yang dirancang untuk mereplikasi siklus negosiasi sesi pemutaran video, pembuatan token sidik jari (fingerprinting) perangkat unik, serta pemantauan metrik telemetri pada jaringan streaming video OTT.',
      m: [
        ['Platform Klien', 'Desktop PC (C#) & APK'],
        ['Engine Protokol', 'Node.js Async Handshake'],
        ['Simulasi Perangkat', 'Unique Device Fingerprint'],
        ['Anti-Rate Limit', 'Randomized Delay (5-600s)'],
        ['Antarmuka', 'Cyberpunk Glassmorphic'],
        ['Monitoring', '4 Real-Time Gauges']
      ],
      h: [
        'Unified Multi-Platform Engine: Launcher desktop Windows mandiri (C# .NET), server kontrol Node.js, dan aplikasi mobile native Android (Java API 34).',
        'Replikasi Siklus Protokol OTT: Simulasi handshake telemetri asinkron multi-tahap untuk mencatat metrik QoS dan buffer.',
        'Device Fingerprinting Unik: Menghasilkan metadata identitas perangkat dinamis di setiap sesi.',
        'Algoritma Randomized Interval: Configurable jitter di antara siklus pemutaran.',
        'Panel Monitoring Telemetri Real-Time dengan 4 circular gauge interaktif dan live activity log.'
      ],
      x: 'Node.js, JavaScript (ES6+), Android Native (Java API 34), C# .NET Launcher, Glassmorphic UI, OTT Telemetry Protocol, REST API'
    }
  };

  var dlg = document.getElementById('dlg'), body = document.getElementById('dbody');
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  document.addEventListener('click', function(e) {
    var b = e.target.closest('.detail[data-p]');
    if (!b || !dlg || !body) return;
    var d = D[b.dataset.p];
    if (!d) return;
    body.textContent = '';
    body.appendChild(el('p', 'kind', d.k));
    var h3 = el('h3', '', d.t);
    h3.id = 'dt';
    body.appendChild(h3);
    body.appendChild(el('p', '', d.s));

    var mx = el('div', 'mx');
    d.m.forEach(function(m) {
      var v = el('div');
      v.appendChild(el('b', '', m[1]));
      v.appendChild(document.createTextNode(m[0]));
      mx.appendChild(v);
    });
    body.appendChild(mx);

    var ul = el('ul');
    d.h.forEach(function(item) { ul.appendChild(el('li', '', item)); });
    body.appendChild(ul);
    body.appendChild(el('p', 'meta', d.x));

    if (d.link) {
      var acts = el('div', 'acts');
      var lk = el('a', 'detail', d.linkText || 'Buka tautan ↗');
      lk.href = d.link; lk.target = '_blank'; lk.rel = 'noopener';
      acts.appendChild(lk);
      body.appendChild(acts);
    }
    dlg.showModal();
  });

  var dx = document.getElementById('dx');
  if (dx && dlg) dx.addEventListener('click', function() { dlg.close(); });
  if (dlg) dlg.addEventListener('click', function(e) { if (e.target === dlg) dlg.close(); });

  // ===== 6. Lightbox Fullscreen Preview =====
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = document.getElementById('lbImg');
    var lbCap = document.getElementById('lbCap');
    var lbClose = document.getElementById('lbClose');
    var lbPrev = document.getElementById('lbPrev');
    var lbNext = document.getElementById('lbNext');
    var lbCounter = document.getElementById('lbCounter');
    var presScreens = null, presIndex = 0, presNavCallback = null;

    function setCap(t) {
      if (!lbCap) return;
      lbCap.textContent = '';
      if (!t) { lbCap.style.display = 'none'; return; }
      var i = t.indexOf(': '), a = (i > 0 && i <= 48) ? t.slice(0, i) : '', b = a ? t.slice(i + 2) : t;
      b = b.charAt(0).toUpperCase() + b.slice(1);
      if (a) { var s1 = document.createElement('span'); s1.className = 'cap-t'; s1.textContent = a; lbCap.appendChild(s1); }
      var s2 = document.createElement('span'); s2.className = 'cap-d'; s2.textContent = b; lbCap.appendChild(s2);
      lbCap.style.display = 'block';
    }

    function updateSlide(idx) {
      if (!presScreens || !presScreens.length) return;
      var n = presScreens.length;
      presIndex = (idx + n) % n;
      var s = presScreens[presIndex];
      lbImg.src = s.img;
      lbImg.alt = s.title || ('Layar ' + (presIndex + 1));
      setCap((s.title ? s.title + ': ' : '') + (s.note || ''));
      if (lbCounter) {
        lbCounter.textContent = 'Layar ' + (presIndex + 1) + ' dari ' + n + (s.title ? ' • ' + s.title : '');
        lbCounter.hidden = false;
      }
      if (presNavCallback) presNavCallback(presIndex);
    }

    function openLb(src, alt, cap, opt) {
      if (!src && (!opt || !opt.screens)) return;
      if (opt && opt.screens && opt.screens.length) {
        presScreens = opt.screens;
        presIndex = opt.index || 0;
        presNavCallback = opt.onNavigate || null;
        if (lbPrev) lbPrev.hidden = presScreens.length <= 1;
        if (lbNext) lbNext.hidden = presScreens.length <= 1;
        updateSlide(presIndex);
      } else {
        presScreens = null; presNavCallback = null;
        if (lbPrev) lbPrev.hidden = true;
        if (lbNext) lbNext.hidden = true;
        if (lbCounter) lbCounter.hidden = true;
        lbImg.src = src; lbImg.alt = alt || 'Pratinjau gambar';
        setCap(cap || alt || '');
      }
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(function() { lb.classList.add('open'); if (lbClose) lbClose.focus(); });
    }
    window.openLightbox = openLb;

    function closeLb() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(function() { lb.hidden = true; lbImg.src = ''; presScreens = null; presNavCallback = null; }, 240);
      if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (err) {} }
    }

    if (lbPrev) lbPrev.addEventListener('click', function(e) { e.stopPropagation(); updateSlide(presIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function(e) { e.stopPropagation(); updateSlide(presIndex + 1); });

    document.addEventListener('click', function(e) {
      if (e.target.closest('.tabs, a, button, dialog, .cx')) return;
      var img = e.target.closest('.shot-stage img, .portrait img');
      if (!img) return;
      var sheet = img.closest('.sheet'), cap = '';
      if (sheet) {
        var activeTab = sheet.querySelector('.tabs button[aria-selected="true"]');
        if (activeTab && activeTab.dataset.cap) cap = activeTab.dataset.cap;
        else { var figcap = sheet.querySelector('figcaption'); if (figcap) cap = figcap.textContent; }
      } else if (img.closest('.photo')) {
        cap = 'Muhammad Thufeil Putrayama: S1 Sistem Informasi Universitas Gunadarma, IPK 3,72';
      }
      openLb(img.currentSrc || img.src, img.alt, cap);
    });

    if (lbClose) lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function(e) { if (e.target === lb || e.target.classList.contains('lightbox-content')) closeLb(); });
    document.addEventListener('keydown', function(e) {
      if (!lb.hidden) {
        if (e.key === 'Escape') closeLb();
        else if (e.key === 'ArrowLeft' && presScreens && presScreens.length > 1) updateSlide(presIndex - 1);
        else if (e.key === 'ArrowRight' && presScreens && presScreens.length > 1) updateSlide(presIndex + 1);
      }
    });
  }

  // ===== 7. Sticky Navbar: Yellow Sliding Marker, Progress Bar, Mobile Menu =====
  var nv = document.getElementById('nv');
  if (nv) {
    var wrap = document.getElementById('nvLinks');
    var mark = wrap.querySelector('.nv-mark');
    var burger = document.getElementById('nvBurger');
    var links = [].slice.call(wrap.querySelectorAll('a:not(.nv-cvm)'));
    var secs = links.map(function(a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var cur = 0, tick = false;

    function place(a) {
      if (!a || getComputedStyle(mark).display === 'none') return;
      mark.style.left = a.offsetLeft + 'px';
      mark.style.width = a.offsetWidth + 'px';
      mark.classList.add('on');
    }
    function upd() {
      tick = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      nv.style.setProperty('--p', max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0);
      var mid = innerHeight * 0.35, k = 0;
      secs.forEach(function(el, i) { if (el && el.getBoundingClientRect().top <= mid) k = i; });
      links.forEach(function(a, i) { i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      if (k !== cur || !mark.classList.contains('on')) { cur = k; place(links[cur]); }
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(upd); } }
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', function() { place(links[cur]); req(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() { place(links[cur]); });
    links.forEach(function(a) {
      a.addEventListener('pointerenter', function(e) { if (e.pointerType === 'mouse') place(a); });
      a.addEventListener('focus', function() { place(a); });
    });
    wrap.addEventListener('pointerleave', function() { place(links[cur]); });
    wrap.addEventListener('focusout', function() { place(links[cur]); });

    function setOpen(o) {
      nv.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', String(o));
      burger.setAttribute('aria-label', o ? 'Tutup menu' : 'Buka menu');
    }
    burger.addEventListener('click', function() { setOpen(!nv.classList.contains('open')); });
    wrap.addEventListener('click', function(e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('click', function(e) { if (!nv.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') setOpen(false); });
    upd();
    setTimeout(function() { place(links[cur]); }, 260);
  }

  // ===== 8. Latar: Animated BNSP & IPK Bars =====
  var tl = document.getElementById('tl');
  if (tl && 'IntersectionObserver' in window && !reduce) {
    var tlItems = [].slice.call(tl.querySelectorAll('.tli'));
    tl.classList.add('js');
    var io = new IntersectionObserver(function(es) {
      es.forEach(function(e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.22 });
    tlItems.forEach(function(i) { io.observe(i); });
  }

  // ===== 9. Copy Email Button + Toast =====
  var copyBtn = document.getElementById('btnCopyEmail');
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    requestAnimationFrame(function() { toast.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
      toast.classList.remove('show');
      setTimeout(function() { toast.hidden = true; }, 240);
    }, 2400);
  }
  if (copyBtn) {
    copyBtn.addEventListener('click', function() {
      var val = copyBtn.dataset.copy || 'putrayama63@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function() { showToast('Email disalin: ' + val); }).catch(function() { showToast(val); });
      } else {
        showToast(val);
      }
    });
  }
})();
