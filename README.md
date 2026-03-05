# 🩺 DermaLogic AI — Skin Disease Expert System

> Sistem Pakar Diagnosa Penyakit Kulit berbasis **Certainty Factor (CF)** dengan antarmuka klinis modern.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?style=flat-square&logo=javascript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 📌 Tentang Proyek

**DermaLogic AI** adalah aplikasi sistem pakar (_expert system_) untuk mendiagnosa penyakit kulit menggunakan metode **Certainty Factor (CF)**. Sistem ini merepresentasikan pengetahuan seorang dokter spesialis kulit ke dalam basis aturan (_rule base_), lalu melakukan inferensi berdasarkan gejala yang diinputkan pengguna.

Proyek ini dibangun sebagai demonstrasi implementasi **AI berbasis pengetahuan** (_Knowledge-Based AI_) dengan visualisasi proses inferensi secara real-time — cocok sebagai portofolio AI Developer.

---

## ✨ Fitur Utama

- **Inference Engine** — Mesin inferensi CF sequential dengan kalkulasi kombinasi otomatis
- **Differential Diagnosis** — Semua kandidat penyakit diranking berdasarkan nilai CF tertinggi
- **CF Evidence Chain** — Visualisasi langkah-langkah perhitungan CF secara transparan
- **Coverage Preview** — Bar progress real-time yang menunjukkan cakupan gejala per penyakit
- **Animated Gauge** — Donut chart animasi untuk menampilkan persentase kepercayaan
- **Medical UI** — Antarmuka bersih bergaya software klinis profesional (EHR/EMR style)
- **Responsive Layout** — Mendukung berbagai ukuran layar

---

## 🧠 Metode: Certainty Factor (CF)

Metode CF diperkenalkan oleh **Shortliffe & Buchanan (1975)** dalam sistem MYCIN. CF merepresentasikan tingkat keyakinan seorang pakar terhadap suatu hipotesis berdasarkan bukti yang ada.

### Formula

```
CF(H, E) = MB(H, E) - MD(H, E)
```

| Simbol | Keterangan                                                         |
| ------ | ------------------------------------------------------------------ |
| `CF`   | Certainty Factor — tingkat kepercayaan akhir                       |
| `MB`   | Measure of Belief — tingkat kepercayaan bahwa hipotesis benar      |
| `MD`   | Measure of Disbelief — tingkat ketidakpercayaan terhadap hipotesis |

### Kombinasi CF Sequential

Jika terdapat lebih dari satu gejala, CF dikombinasikan secara berurutan:

```
CF_combine = CF_old + CF_new × (1 - CF_old)
```

### Interpretasi Hasil

| Rentang CF | Persentase | Keterangan             |
| ---------- | ---------- | ---------------------- |
| 0.8 – 1.0  | 80% – 100% | Kepercayaan **Tinggi** |
| 0.5 – 0.79 | 50% – 79%  | Kepercayaan **Sedang** |
| 0.0 – 0.49 | 0% – 49%   | Kepercayaan **Rendah** |

---

## 🗃️ Basis Pengetahuan

### Penyakit (7)

| Kode | Nama Penyakit     |
| ---- | ----------------- |
| P01  | Dermatitis Alergi |
| P02  | Dermatitis Atopik |
| P03  | Urtikaria         |
| P04  | Panu              |
| P05  | Tinea / Kurap     |
| P06  | Herpes Zooster    |
| P07  | Biang Keringat    |

### Gejala (21)

Gejala dikelompokkan ke dalam 3 kategori:

- **Kulit & Ruam** — Ruam kemerahan, gatal, kulit bersisik, melepuh, bercak, dll.
- **Nyeri & Fisik** — Pembengkakan, nyeri kulit, nyeri sendi
- **Sistemik** — Demam, pilek, mudah lelah, pusing

### Aturan

Total **46 aturan** (rule) yang menghubungkan gejala dengan penyakit, masing-masing dengan nilai MB dan MD yang telah dikalibrasi oleh pakar.

---

## 🚀 Cara Menjalankan

### Prerequisites

- [Node.js](https://nodejs.org/) v16 atau lebih baru
- npm v7+

### Instalasi

```bash
# 1. Clone repositori
git clone https://github.com/username/dermalogic-ai.git
cd dermalogic-ai

# 2. Buat project Vite baru (jika belum ada)
npm create vite@latest . -- --template react

# 3. Install dependencies
npm install

# 4. Salin file App.jsx
# Ganti isi src/App.jsx dengan SkinDiagnosisExpertSystem.jsx

# 5. Jalankan development server
npm run dev
```

Buka browser di `http://localhost:5173`

### Build untuk Produksi

```bash
npm run build
npm run preview
```

---

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────┐
│                   UI Layer (React)               │
│  InputView │ ResultView │ Components & Hooks     │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│              Inference Engine                    │
│   cfSingle(mb, md) → CF = MB - MD               │
│   cfCombine(old, new) → sequential combination  │
│   diagnose(symptoms[]) → sorted results[]        │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│              Knowledge Base                      │
│   DISEASES  │  SYMPTOMS  │  RULES               │
│   7 entries │  21 entries│  46 rules             │
└─────────────────────────────────────────────────┘
```

### Struktur File

```
src/
└── App.jsx          # Seluruh aplikasi (Knowledge Base + Engine + UI)
    ├── DISEASES     # Data 7 penyakit
    ├── SYMPTOMS     # Data 21 gejala
    ├── RULES        # 46 aturan CF (MB & MD per gejala-penyakit)
    ├── diagnose()   # Pure function inference engine
    ├── InputView    # Halaman pemilihan gejala
    ├── ResultView   # Halaman laporan diagnosis
    └── App          # Root component & state management
```

---

## 🖥️ Screenshot

| Halaman Input                                            | Halaman Hasil                               |
| -------------------------------------------------------- | ------------------------------------------- |
| Pilih gejala dengan checkbox, coverage preview real-time | Hero banner diagnosis utama + gauge animasi |
| Grouped per kategori, search filter                      | Tabel diagnosis diferensial + CF chain      |

---

## 🛠️ Tech Stack

| Teknologi          | Kegunaan                           |
| ------------------ | ---------------------------------- |
| **React 18**       | UI framework, hooks-based state    |
| **Vite 5**         | Build tool & dev server            |
| **DM Sans**        | Tipografi utama (Google Fonts)     |
| **DM Mono**        | Tipografi monospace untuk angka CF |
| **SVG**            | Animated gauge / donut chart       |
| **Pure CSS-in-JS** | Styling tanpa library eksternal    |

> Tidak menggunakan library UI eksternal (no Tailwind, no MUI, no Chakra) — semua styling ditulis manual dengan inline styles untuk kontrol penuh.

---

## 📚 Referensi

- Shortliffe, E.H. & Buchanan, B.G. (1975). _A model of inexact reasoning in medicine_. Mathematical Biosciences, 23(3-4), 351–379.
- Giarratano, J. & Riley, G. (2005). _Expert Systems: Principles and Programming_. Thomson Course Technology.
- Kusumadewi, S. (2003). _Artificial Intelligence: Teknik dan Aplikasinya_. Graha Ilmu.

---

## 👨‍💻 Developer

Dibuat sebagai proyek **Sistem Pakar** dengan implementasi metode Certainty Factor untuk diagnosa penyakit kulit.

- **Metode AI**: Knowledge-Based System, Certainty Factor
- **Domain**: Dermatologi (Penyakit Kulit)
- **Kelompok**: 4

---

## 📄 Lisensi

MIT License — bebas digunakan dan dimodifikasi dengan mencantumkan kredit.
