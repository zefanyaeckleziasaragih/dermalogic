import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════
   KNOWLEDGE BASE
═══════════════════════════════════════════════════════ */
const DISEASES = {
  P01: {
    name: "Dermatitis Alergi",
    short: "DA",
    hue: "#0EA5E9",
    info: "Reaksi hipersensitivitas kulit terhadap alergen eksternal. Umumnya dipicu oleh kontak dengan bahan kimia, logam, kosmetik, atau tanaman.",
    treatment:
      "Hindari alergen pemicu. Gunakan krim kortikosteroid topikal untuk mengurangi peradangan. Antihistamin oral dapat membantu mengurangi gatal.",
    risk: "Riwayat alergi, paparan kimia, pekerjaan yang berkontak dengan iritan.",
  },
  P02: {
    name: "Dermatitis Atopik",
    short: "DAT",
    hue: "#6366F1",
    info: "Kondisi kulit kronis inflamatoris dengan eksaserbasi berulang. Sering berkaitan dengan riwayat keluarga asma atau rinitis alergi.",
    treatment:
      "Pelembap rutin untuk menjaga barrier kulit. Kortikosteroid topikal saat eksaserbasi. Hindari sabun keras dan air panas.",
    risk: "Genetik, paparan alergen lingkungan, stres, perubahan cuaca.",
  },
  P03: {
    name: "Urtikaria",
    short: "URT",
    hue: "#F59E0B",
    info: "Reaksi kulit berupa bentol-bentol merah yang timbul dan hilang dalam hitungan jam. Bisa dipicu makanan, obat, infeksi, atau stres.",
    treatment:
      "Antihistamin generasi kedua (cetirizine, loratadine) sebagai lini pertama. Hindari pemicu yang diketahui. Kasus berat butuh kortikosteroid.",
    risk: "Alergi makanan (seafood, kacang), obat-obatan (penisilin, aspirin), infeksi virus.",
  },
  P04: {
    name: "Panu",
    short: "PAN",
    hue: "#10B981",
    info: "Infeksi jamur superfisial oleh Malassezia furfur yang mengganggu pigmentasi kulit. Sangat umum di iklim tropis dan lembap.",
    treatment:
      "Antijamur topikal (ketokonazol, selenium sulfida) selama 2–4 minggu. Sampo antijamur bisa digunakan di area luas. Jaga kulit tetap kering.",
    risk: "Kelembapan tinggi, keringat berlebih, kulit berminyak, imunitas menurun.",
  },
  P05: {
    name: "Tinea / Kurap",
    short: "TNK",
    hue: "#EF4444",
    info: "Infeksi dermatofit yang membentuk pola melingkar khas. Sangat menular melalui kontak langsung atau tidak langsung dengan objek terkontaminasi.",
    treatment:
      "Antijamur topikal (clotrimazole, terbinafine) selama 2–4 minggu. Kasus luas atau berat butuh antijamur oral. Jaga kebersihan dan keringkan kulit.",
    risk: "Kontak dengan penderita, hewan peliharaan, kolam renang, handuk bersama.",
  },
  P06: {
    name: "Herpes Zooster",
    short: "HZO",
    hue: "#8B5CF6",
    info: "Reaktivasi virus varicella-zoster yang tersimpan di ganglion saraf. Ditandai ruam vesikel mengikuti dermatom, sering disertai nyeri hebat.",
    treatment:
      "Antiviral (acyclovir, valacyclovir) paling efektif bila dimulai dalam 72 jam. Analgesik untuk nyeri. Vaksinasi zooster direkomendasikan untuk usia >50 tahun.",
    risk: "Usia >50 tahun, imunokompromis, stres berat, penyakit kronis.",
  },
  P07: {
    name: "Biang Keringat",
    short: "BK",
    hue: "#EC4899",
    info: "Sumbatan kelenjar keringat akibat panas dan kelembapan berlebih. Sangat umum pada bayi dan orang yang tinggal di iklim tropis.",
    treatment:
      "Pindah ke lingkungan sejuk dan ber-AC. Kompres dingin untuk meredakan gatal. Bedak salisilat atau calamine lotion. Hindari pakaian ketat.",
    risk: "Suhu panas, kelembapan tinggi, aktivitas fisik berat, pakaian tidak menyerap keringat.",
  },
};

const SYMPTOM_GROUPS = {
  "Kulit & Ruam": [
    "G01",
    "G02",
    "G03",
    "G05",
    "G06",
    "G07",
    "G08",
    "G10",
    "G11",
    "G12",
    "G13",
    "G14",
    "G15",
    "G21",
  ],
  "Nyeri & Fisik": ["G04", "G09", "G19"],
  Sistemik: ["G16", "G17", "G18", "G20"],
};
const SYMPTOMS = {
  G01: "Ruam Kulit Kemerahan",
  G02: "Gatal",
  G03: "Tekstur Kulit Kering",
  G04: "Pembengkakan",
  G05: "Kulit Bersisik",
  G06: "Kulit Melepuh",
  G07: "Penebalan Kulit",
  G08: "Kulit Pecah-pecah",
  G09: "Nyeri / Sakit Kulit",
  G10: "Menyebar ke Area Lain",
  G11: "Luka Berair / Mengeluarkan Cairan",
  G12: "Ruam Tidak Beraturan",
  G13: "Bercak Putih / Coklat / Merah",
  G14: "Bintil Kecil & Kasar",
  G15: "Pola Melingkar Seperti Cincin",
  G16: "Demam",
  G17: "Pilek",
  G18: "Mudah Lelah",
  G19: "Nyeri Sendi",
  G20: "Pusing / Sakit Kepala",
  G21: "Kulit Sensitif",
};
const RULES = {
  P01: {
    G01: { mb: 0.8, md: 0.2 },
    G02: { mb: 0.6, md: 0.4 },
    G03: { mb: 0.8, md: 0.2 },
    G04: { mb: 0.4, md: 0.6 },
    G05: { mb: 0.6, md: 0.4 },
    G06: { mb: 0.2, md: 0.8 },
    G07: { mb: 0.4, md: 0.6 },
    G08: { mb: 0.4, md: 0.6 },
    G09: { mb: 0.6, md: 0.4 },
    G11: { mb: 0.4, md: 0.6 },
  },
  P02: {
    G01: { mb: 0.6, md: 0.4 },
    G02: { mb: 0.8, md: 0.2 },
    G03: { mb: 0.8, md: 0.2 },
    G05: { mb: 0.6, md: 0.4 },
    G07: { mb: 0.6, md: 0.4 },
    G08: { mb: 0.6, md: 0.4 },
    G09: { mb: 0.4, md: 0.6 },
    G21: { mb: 0.6, md: 0.4 },
  },
  P03: {
    G01: { mb: 0.8, md: 0.2 },
    G02: { mb: 0.8, md: 0.2 },
    G07: { mb: 0.8, md: 0.2 },
    G09: { mb: 0.4, md: 0.6 },
    G10: { mb: 0.8, md: 0.2 },
    G12: { mb: 0.6, md: 0.4 },
  },
  P04: {
    G02: { mb: 0.8, md: 0.2 },
    G05: { mb: 0.8, md: 0.2 },
    G10: { mb: 0.6, md: 0.4 },
    G13: { mb: 0.8, md: 0.2 },
  },
  P05: {
    G02: { mb: 0.8, md: 0.2 },
    G05: { mb: 0.8, md: 0.2 },
    G11: { mb: 0.8, md: 0.2 },
    G14: { mb: 0.4, md: 0.6 },
    G15: { mb: 0.8, md: 0.2 },
  },
  P06: {
    G15: { mb: 0.8, md: 0.2 },
    G06: { mb: 0.8, md: 0.2 },
    G09: { mb: 0.8, md: 0.2 },
    G11: { mb: 0.8, md: 0.2 },
    G16: { mb: 0.6, md: 0.4 },
    G17: { mb: 0.6, md: 0.4 },
    G18: { mb: 0.8, md: 0.2 },
    G19: { mb: 0.8, md: 0.2 },
    G20: { mb: 0.8, md: 0.2 },
    G21: { mb: 0.8, md: 0.2 },
  },
  P07: {
    G01: { mb: 0.6, md: 0.4 },
    G02: { mb: 0.8, md: 0.2 },
    G14: { mb: 0.8, md: 0.2 },
  },
};

/* Symptom suggestion map — related symptoms per symptom */
const RELATED = {
  G01: ["G02", "G04", "G12"],
  G02: ["G01", "G03", "G21"],
  G03: ["G02", "G07", "G08"],
  G04: ["G01", "G09", "G19"],
  G05: ["G03", "G07", "G13"],
  G06: ["G09", "G11", "G15"],
  G07: ["G03", "G05", "G08"],
  G08: ["G03", "G07", "G09"],
  G09: ["G04", "G11", "G21"],
  G10: ["G01", "G02", "G12"],
  G11: ["G06", "G09", "G15"],
  G12: ["G01", "G10", "G21"],
  G13: ["G05", "G10", "G14"],
  G14: ["G02", "G13", "G05"],
  G15: ["G06", "G11", "G09"],
  G16: ["G17", "G18", "G20"],
  G17: ["G16", "G18", "G20"],
  G18: ["G16", "G19", "G20"],
  G19: ["G04", "G18", "G16"],
  G20: ["G16", "G17", "G18"],
  G21: ["G02", "G09", "G03"],
};

/* Chat Q&A knowledge base */
const CHAT_KB = [
  {
    keys: ["penyebab", "sebab", "kenapa", "mengapa"],
    gen: (r, s) =>
      `${r.name} umumnya disebabkan oleh ${r.info.split(".")[0].toLowerCase()}. Berdasarkan gejala Anda (${[
        ...s,
      ]
        .slice(0, 3)
        .map((c) => SYMPTOMS[c])
        .join(", ")}), pola ini konsisten dengan kondisi tersebut.`,
  },
  {
    keys: ["obat", "pengobatan", "terapi", "treatment", "sembuh"],
    gen: (r) =>
      `Untuk ${r.name}, penanganan yang direkomendasikan: ${r.treatment}`,
  },
  {
    keys: ["mencegah", "pencegahan", "hindari", "preventif"],
    gen: (r) =>
      `Pencegahan ${r.name}: Kenali dan hindari faktor risiko utama yaitu ${r.risk}. Jaga kebersihan kulit, gunakan pelembap rutin, dan segera konsultasi jika gejala muncul.`,
  },
  {
    keys: ["berbahaya", "parah", "serius", "komplikasi"],
    gen: (r) =>
      `${r.name} umumnya tidak mengancam jiwa, namun bila tidak ditangani dapat menyebabkan infeksi sekunder, perluasan area, atau kondisi kronis. Segera konsultasi ke dokter jika gejala memburuk atau muncul demam tinggi.`,
  },
  {
    keys: ["berapa lama", "sembuh", "durasi", "lama"],
    gen: (r) =>
      `Dengan penanganan tepat, ${r.name} biasanya membaik dalam 1–4 minggu. Faktor seperti keparahan, kepatuhan pengobatan, dan kondisi imun mempengaruhi durasi pemulihan.`,
  },
  {
    keys: ["menular", "kontak", "menyebar"],
    gen: (r) =>
      `${r.name === "Tinea / Kurap" || r.name === "Panu" ? `${r.name} bersifat menular melalui kontak langsung atau tidak langsung. Hindari berbagi handuk, pakaian, atau bersentuhan dengan area yang terinfeksi.` : `${r.name} umumnya tidak menular dari orang ke orang. Kondisi ini lebih dipengaruhi faktor individual seperti genetik, alergen, atau daya tahan tubuh.`}`,
  },
  {
    keys: ["dokter", "rumah sakit", "spesialis", "periksa"],
    gen: () =>
      `Disarankan konsultasi ke dokter spesialis kulit (Sp.KK/Dermatologis). Bawa catatan gejala, kapan mulai, dan obat yang sudah pernah digunakan untuk membantu diagnosis yang lebih akurat.`,
  },
  {
    keys: ["anak", "bayi", "anak-anak"],
    gen: (r) =>
      `${r.name} dapat terjadi pada anak-anak. Untuk pasien anak, dosis obat harus disesuaikan dan beberapa obat mungkin tidak direkomendasikan. Selalu konsultasikan ke dokter anak atau dokter kulit anak.`,
  },
];
const FALLBACK_REPLIES = [
  (r) =>
    `Berdasarkan hasil analisis, kondisi yang paling mungkin adalah ${r.name}. Apakah ada gejala spesifik yang ingin Anda tanyakan lebih lanjut?`,
  (r) =>
    `Untuk ${r.name} dengan tingkat kepercayaan ini, saya sarankan segera berkonsultasi dengan dokter spesialis kulit untuk konfirmasi dan penanganan yang tepat.`,
  () =>
    `Pertanyaan bagus! Untuk informasi yang lebih spesifik dan akurat, sangat disarankan berkonsultasi langsung dengan dokter spesialis kulit (Sp.KK).`,
];

/* ═══════════════════════════════════════════════════════
   INFERENCE ENGINE
═══════════════════════════════════════════════════════ */
const cfSingle = (mb, md) => mb - md;
const cfCombine = (old, nw) => old + nw * (1 - old);
function diagnose(syms) {
  return Object.entries(RULES)
    .map(([code, dRules]) => {
      let cf = 0,
        first = true;
      const evidence = [];
      for (const s of syms) {
        if (!dRules[s]) continue;
        const { mb, md } = dRules[s];
        const single = cfSingle(mb, md);
        evidence.push({ code: s, name: SYMPTOMS[s], mb, md, single });
        cf = first ? ((first = false), single) : cfCombine(cf, single);
      }
      return {
        code,
        ...DISEASES[code],
        cf,
        pct: +(cf * 100).toFixed(1),
        evidence,
        matched: evidence.length,
        total: Object.keys(dRules).length,
      };
    })
    .filter((r) => r.evidence.length > 0)
    .sort((a, b) => b.cf - a.cf);
}

/* ═══════════════════════════════════════════════════════
   AI SIMULATION ENGINE
═══════════════════════════════════════════════════════ */
function generateReport(results, selected) {
  const top = results[0];
  const d = DISEASES[top.code];
  const syms = [...selected].map((c) => SYMPTOMS[c]);
  const conf = top.pct >= 75 ? "tinggi" : top.pct >= 50 ? "sedang" : "rendah";
  const runner_up = results[1]
    ? ` Diagnosis banding yang perlu dipertimbangkan adalah ${results[1].name} (CF: ${results[1].pct}%)${results[2] ? ` dan ${results[2].name} (CF: ${results[2].pct}%)` : ""}.`
    : "";

  return [
    `Berdasarkan analisis sistem pakar dengan metode Certainty Factor, pasien menunjukkan ${syms.length} gejala klinis yang relevan: ${syms.slice(0, 4).join(", ")}${syms.length > 4 ? `, dan ${syms.length - 4} gejala lainnya` : ""}. Pola gejala ini dianalisis terhadap 7 entitas penyakit kulit dalam basis pengetahuan.`,
    `Hasil inferensi menunjukkan ${top.name} sebagai diagnosis utama dengan nilai Certainty Factor ${top.cf.toFixed(4)} (${top.pct}%), mengindikasikan tingkat kepercayaan yang ${conf}.${runner_up} ${top.matched} dari ${top.total} kriteria diagnostik ${top.name} terpenuhi oleh gejala yang dilaporkan.`,
    `Tentang kondisi ini: ${d.info}`,
    `Rekomendasi penanganan awal: ${d.treatment} Faktor risiko yang perlu diwaspadai: ${d.risk}.`,
    `⚠️ Laporan ini dihasilkan oleh sistem pakar berbasis aturan dan tidak menggantikan diagnosis klinis oleh tenaga medis profesional. Sangat disarankan untuk berkonsultasi dengan dokter spesialis kulit (Sp.KK) untuk konfirmasi diagnosis dan penanganan yang tepat.`,
  ];
}

function getSuggestions(selected) {
  const counts = {};
  for (const c of selected) {
    for (const rel of RELATED[c] || []) {
      if (!selected.has(rel)) counts[rel] = (counts[rel] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([c]) => c);
}

function getChatReply(question, top, selected) {
  const q = question.toLowerCase();
  for (const entry of CHAT_KB) {
    if (entry.keys.some((k) => q.includes(k))) {
      return entry.gen(DISEASES[top.code], selected);
    }
  }
  const idx = Math.abs(question.length) % FALLBACK_REPLIES.length;
  return FALLBACK_REPLIES[idx](DISEASES[top.code]);
}

/* ═══════════════════════════════════════════════════════
   HOOKS
═══════════════════════════════════════════════════════ */
function useCountUp(target, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    setV(0);
    const t0 = Date.now();
    const id = setInterval(() => {
      const p = Math.min((Date.now() - t0) / ms, 1);
      setV(target * (1 - Math.pow(1 - p, 4)));
      if (p >= 1) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [target]);
  return v;
}

function useTypewriter(lines, active, delayPerChar = 18) {
  const [displayed, setDisplayed] = useState([]);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!active || !lines.length) return;
    setDisplayed([]);
    setDone(false);
    let lineIdx = 0,
      charIdx = 0;
    const tick = () => {
      if (lineIdx >= lines.length) {
        setDone(true);
        return;
      }
      const line = lines[lineIdx];
      charIdx++;
      setDisplayed((prev) => {
        const next = [...prev];
        next[lineIdx] = line.slice(0, charIdx);
        return next;
      });
      if (charIdx >= line.length) {
        lineIdx++;
        charIdx = 0;
      }
      setTimeout(tick, charIdx === 0 ? 120 : delayPerChar);
    };
    const id = setTimeout(tick, 400);
    return () => clearTimeout(id);
  }, [active, lines.join("|")]);
  return { displayed, done };
}

/* ═══════════════════════════════════════════════════════
   SHARED COMPONENTS
═══════════════════════════════════════════════════════ */
function Card({ children, style = {} }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 14,
        padding: "20px 22px",
        border: "1px solid #E2E8F0",
        boxShadow: "0 1px 4px rgba(0,0,0,.05)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
function SectionLabel({ children }) {
  return (
    <div
      style={{
        fontSize: 10,
        fontWeight: 700,
        color: "#94A3B8",
        letterSpacing: ".09em",
        textTransform: "uppercase",
        marginBottom: 14,
      }}
    >
      {children}
    </div>
  );
}
function ConfidenceBadge({ pct }) {
  const color = pct >= 75 ? "#059669" : pct >= 50 ? "#D97706" : "#DC2626";
  const bg = pct >= 75 ? "#ECFDF5" : pct >= 50 ? "#FFFBEB" : "#FEF2F2";
  const label = pct >= 75 ? "Tinggi" : pct >= 50 ? "Sedang" : "Rendah";
  return (
    <span
      style={{
        padding: "3px 10px",
        borderRadius: 99,
        fontSize: 11,
        fontWeight: 600,
        color,
        background: bg,
        border: `1px solid ${color}33`,
      }}
    >
      {label}
    </span>
  );
}
function AnimatedBar({ value, color }) {
  const v = useCountUp(value * 100);
  return (
    <div
      style={{
        position: "relative",
        height: 7,
        background: "#F1F5F9",
        borderRadius: 99,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "0 auto 0 0",
          width: `${v}%`,
          background: `linear-gradient(90deg,${color}88,${color})`,
          borderRadius: 99,
        }}
      />
    </div>
  );
}
function Gauge({ pct, color }) {
  const v = useCountUp(pct);
  const r = 48,
    circ = 2 * Math.PI * r;
  return (
    <svg width={120} height={120} viewBox="0 0 120 120">
      <circle
        cx={60}
        cy={60}
        r={r}
        fill="none"
        stroke="#E2E8F0"
        strokeWidth={9}
      />
      <circle
        cx={60}
        cy={60}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray={`${(circ * v) / 100} ${circ}`}
        transform="rotate(-90 60 60)"
        style={{ filter: `drop-shadow(0 0 5px ${color}66)` }}
      />
      <text
        x={60}
        y={56}
        textAnchor="middle"
        fill={color}
        fontSize={20}
        fontWeight={700}
        fontFamily="'DM Mono',monospace"
      >
        {v.toFixed(1)}
      </text>
      <text
        x={60}
        y={73}
        textAnchor="middle"
        fill="#94A3B8"
        fontSize={11}
        fontFamily="'DM Sans',sans-serif"
      >
        %
      </text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════
   AI COMPONENTS
═══════════════════════════════════════════════════════ */

/* ── Symptom Suggester */
function SymptomSuggester({ selected, onAdd }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const analyze = () => {
    if (!selected.size || loading) return;
    setLoading(true);
    setSuggestions([]);
    setDone(false);
    setTimeout(() => {
      setSuggestions(getSuggestions(selected));
      setLoading(false);
      setDone(true);
    }, 1200);
  };

  return (
    <Card
      style={{
        border: "1px solid #E0F2FE",
        background: "linear-gradient(135deg,#F0F9FF,#fff)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: "linear-gradient(135deg,#0EA5E9,#38BDF8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            <svg
              width={15}
              height={15}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth={2.5}
            >
              <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#0C4A6E",
                marginBottom: 3,
              }}
            >
              Symptom Pattern Analyzer
            </div>
            <div style={{ fontSize: 11, color: "#64748B" }}>
              Analisis pola gejala untuk menemukan gejala yang mungkin terlewat
            </div>
          </div>
        </div>
        <button
          onClick={analyze}
          disabled={!selected.size || loading}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            fontSize: 11,
            fontWeight: 700,
            cursor: selected.size && !loading ? "pointer" : "not-allowed",
            background:
              selected.size && !loading
                ? "linear-gradient(135deg,#0EA5E9,#38BDF8)"
                : "#F1F5F9",
            color: selected.size && !loading ? "#fff" : "#94A3B8",
            whiteSpace: "nowrap",
            flexShrink: 0,
            boxShadow:
              selected.size && !loading ? "0 2px 8px #0EA5E944" : "none",
            transition: "all .2s",
          }}
        >
          {loading ? "Menganalisis..." : "Analisis Pola"}
        </button>
      </div>

      {loading && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 0",
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#0EA5E9",
                animation: `dotpulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
          <span style={{ fontSize: 11, color: "#64748B" }}>
            Memindai pola korelasi gejala dalam basis pengetahuan...
          </span>
        </div>
      )}

      {done && suggestions.length > 0 && (
        <div>
          <div
            style={{
              fontSize: 11,
              color: "#0369A1",
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            Ditemukan {suggestions.length} gejala yang berkorelasi tinggi — klik
            untuk menambahkan:
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {suggestions.map((code) => (
              <div
                key={code}
                onClick={() => {
                  onAdd(code);
                  setSuggestions((s) => s.filter((x) => x !== code));
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1.5px dashed #38BDF8",
                  background: "#F0F9FF",
                  cursor: "pointer",
                  transition: "all .15s",
                }}
              >
                <span
                  style={{ fontSize: 10, fontWeight: 700, color: "#0EA5E9" }}
                >
                  {code}
                </span>
                <span style={{ fontSize: 11, color: "#0C4A6E" }}>
                  {SYMPTOMS[code]}
                </span>
                <span
                  style={{
                    fontSize: 14,
                    color: "#38BDF8",
                    fontWeight: 700,
                    lineHeight: 1,
                  }}
                >
                  +
                </span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 8 }}>
            Berdasarkan korelasi klinis dalam basis pengetahuan dermatologi
          </div>
        </div>
      )}
      {done && suggestions.length === 0 && (
        <div style={{ fontSize: 12, color: "#64748B", padding: "6px 0" }}>
          Pola gejala sudah cukup komprehensif. Tidak ada gejala korelatif
          tambahan yang signifikan.
        </div>
      )}
    </Card>
  );
}

/* ── AI Clinical Report */
function AIReportPanel({ results, selected }) {
  const [started, setStarted] = useState(false);
  const lines = started ? generateReport(results, selected) : [];
  const { displayed, done } = useTypewriter(lines, started, 14);

  return (
    <Card
      style={{
        border: "1px solid #EDE9FE",
        background: "linear-gradient(135deg,#FAF5FF,#fff)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: "linear-gradient(135deg,#7C3AED,#A78BFA)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            <svg
              width={15}
              height={15}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth={2.5}
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14,2 14,8 20,8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#4C1D95",
                marginBottom: 3,
              }}
            >
              Laporan Klinis Otomatis
            </div>
            <div style={{ fontSize: 11, color: "#64748B" }}>
              Narasi diagnostik berdasarkan hasil inferensi sistem pakar
            </div>
          </div>
        </div>
        {!started && (
          <button
            onClick={() => setStarted(true)}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: "none",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              background: "linear-gradient(135deg,#7C3AED,#A78BFA)",
              color: "#fff",
              whiteSpace: "nowrap",
              flexShrink: 0,
              boxShadow: "0 2px 8px #7C3AED44",
            }}
          >
            Generate Laporan
          </button>
        )}
        {done && (
          <button
            onClick={() => {
              setStarted(false);
              setTimeout(() => setStarted(true), 50);
            }}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: "1px solid #DDD6FE",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              background: "#FAF5FF",
              color: "#7C3AED",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            ↺ Regenerasi
          </button>
        )}
      </div>

      {!started && (
        <div
          style={{ textAlign: "center", padding: "28px 0", color: "#CBD5E1" }}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
          <div style={{ fontSize: 13 }}>
            Klik "Generate Laporan" untuk membuat narasi klinis otomatis
          </div>
        </div>
      )}

      {started && (
        <div style={{ flex: 1 }}>
          {/* Typing indicator */}
          {!done && displayed.length === 0 && (
            <div
              style={{
                display: "flex",
                gap: 5,
                padding: "12px 0",
                alignItems: "center",
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#7C3AED",
                    animation: `dotpulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
              <span style={{ fontSize: 11, color: "#7C3AED", marginLeft: 4 }}>
                Menyusun laporan klinis...
              </span>
            </div>
          )}

          <div
            style={{
              padding: "16px",
              borderRadius: 10,
              background: "#FAF5FF",
              border: "1px solid #EDE9FE",
            }}
          >
            {displayed.map(
              (para, i) =>
                para !== undefined && (
                  <p
                    key={i}
                    style={{
                      fontSize: 13,
                      color:
                        i === displayed.length - 1 && para.startsWith("⚠️")
                          ? "#92400E"
                          : "#1E293B",
                      lineHeight: 1.85,
                      marginBottom: i < displayed.length - 1 ? 12 : 0,
                      background: para.startsWith("⚠️")
                        ? "#FFFBEB"
                        : "transparent",
                      padding: para.startsWith("⚠️") ? "10px 12px" : 0,
                      borderRadius: para.startsWith("⚠️") ? 8 : 0,
                      border: para.startsWith("⚠️")
                        ? "1px solid #FDE68A"
                        : "none",
                    }}
                  >
                    {para}
                    {/* blinking cursor on last actively typing line */}
                    {!done && i === displayed.length - 1 && (
                      <span
                        style={{
                          display: "inline-block",
                          width: 2,
                          height: 13,
                          background: "#7C3AED",
                          marginLeft: 2,
                          animation: "blink 0.8s steps(1) infinite",
                          verticalAlign: "middle",
                        }}
                      />
                    )}
                  </p>
                ),
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

/* ── AI Doctor Chat */
function AIDoctorChat({ results, selected }) {
  const top = results[0];
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Halo! Saya asisten diagnostik berbasis sistem pakar dermatologi. Hasil analisis menunjukkan **${top.name}** sebagai diagnosis utama dengan nilai kepercayaan **${top.pct}%**. Silakan tanyakan seputar kondisi, gejala, atau penanganan yang perlu Anda ketahui.`,
      typed: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    const q = input.trim();
    if (!q || loading) return;
    const userMsg = { role: "user", text: q, typed: true };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setTimeout(
      () => {
        const reply = getChatReply(q, top, selected);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: reply, typed: false },
        ]);
        setLoading(false);
      },
      800 + Math.random() * 600,
    );
  };

  const renderText = (text) =>
    text
      .split(/\*\*(.*?)\*\*/g)
      .map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));

  return (
    <Card
      style={{
        border: "1px solid #DCFCE7",
        background: "linear-gradient(135deg,#F0FDF4,#fff)",
        display: "flex",
        flexDirection: "column",
        height: 420,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 14,
          paddingBottom: 12,
          borderBottom: "1px solid #DCFCE7",
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: "linear-gradient(135deg,#059669,#34D399)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth={2.2}
          >
            <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-5 5v-5z" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#064E3B" }}>
            Konsultasi Diagnostik
          </div>
          <div style={{ fontSize: 11, color: "#64748B" }}>
            Tanya seputar diagnosis, gejala, dan penanganan
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            color: "#059669",
            fontWeight: 600,
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#22C55E",
              animation: "blink 1.5s infinite",
            }}
          />
          Online
        </div>
      </div>

      {/* Quick questions */}
      {messages.length === 1 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginBottom: 10,
          }}
        >
          {[
            "Apa penyebabnya?",
            "Bagaimana pengobatannya?",
            "Apakah menular?",
            "Berapa lama sembuh?",
          ].map((q) => (
            <button
              key={q}
              onClick={() => {
                setInput(q);
                setTimeout(() => {
                  const q2 = q;
                  const userMsg = { role: "user", text: q2, typed: true };
                  setMessages((prev) => [...prev, userMsg]);
                  setInput("");
                  setLoading(true);
                  setTimeout(() => {
                    const reply = getChatReply(q2, top, selected);
                    setMessages((prev) => [
                      ...prev,
                      { role: "assistant", text: reply, typed: false },
                    ]);
                    setLoading(false);
                  }, 700);
                }, 0);
              }}
              style={{
                padding: "5px 12px",
                borderRadius: 99,
                border: "1px solid #BBF7D0",
                background: "#F0FDF4",
                fontSize: 11,
                color: "#047857",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          paddingRight: 2,
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              gap: 8,
            }}
          >
            {msg.role === "assistant" && (
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  background: "linear-gradient(135deg,#059669,#34D399)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                <svg
                  width={12}
                  height={12}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth={2.5}
                >
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>
            )}
            <TypedMessage msg={msg} color="#059669" />
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 8 }}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 8,
                background: "linear-gradient(135deg,#059669,#34D399)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg
                width={12}
                height={12}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth={2.5}
              >
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <div
              style={{
                padding: "10px 14px",
                borderRadius: "10px 10px 10px 2px",
                background: "#F0FDF4",
                border: "1px solid #DCFCE7",
                display: "flex",
                gap: 5,
                alignItems: "center",
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#34D399",
                    animation: `dotpulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginTop: 10,
          paddingTop: 10,
          borderTop: "1px solid #DCFCE7",
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ketik pertanyaan Anda..."
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 10,
            border: "1.5px solid #BBF7D0",
            background: "#fff",
            fontSize: 12,
            fontFamily: "'DM Sans',sans-serif",
            outline: "none",
            color: "#1E293B",
          }}
        />
        <button
          onClick={send}
          disabled={!input.trim() || loading}
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            border: "none",
            flexShrink: 0,
            background:
              input.trim() && !loading
                ? "linear-gradient(135deg,#059669,#34D399)"
                : "#F1F5F9",
            color: input.trim() && !loading ? "#fff" : "#94A3B8",
            cursor: input.trim() && !loading ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width={15}
            height={15}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22,2 15,22 11,13 2,9" />
          </svg>
        </button>
      </div>
    </Card>
  );
}

/* Typewriter for chat bubbles */
function TypedMessage({ msg, color }) {
  const [shown, setShown] = useState(msg.typed ? msg.text : "");
  const [cursor, setCursor] = useState(false);

  useEffect(() => {
    if (msg.typed) {
      setShown(msg.text);
      return;
    }
    setShown("");
    setCursor(true);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setShown(msg.text.slice(0, i));
      if (i >= msg.text.length) {
        clearInterval(id);
        setCursor(false);
      }
    }, 16);
    return () => clearInterval(id);
  }, [msg.text]);

  const renderText = (text) =>
    text
      .split(/\*\*(.*?)\*\*/g)
      .map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));

  if (msg.role === "user") {
    return (
      <div
        style={{
          maxWidth: "75%",
          padding: "9px 13px",
          borderRadius: "10px 10px 2px 10px",
          background: `linear-gradient(135deg,#059669,#10B981)`,
          color: "#fff",
          fontSize: 12.5,
          lineHeight: 1.65,
        }}
      >
        {shown}
      </div>
    );
  }
  return (
    <div
      style={{
        maxWidth: "78%",
        padding: "10px 14px",
        borderRadius: "10px 10px 10px 2px",
        background: "#F0FDF4",
        border: "1px solid #DCFCE7",
        fontSize: 12.5,
        lineHeight: 1.65,
        color: "#1E293B",
      }}
    >
      {renderText(shown)}
      {cursor && (
        <span
          style={{
            display: "inline-block",
            width: 2,
            height: 13,
            background: color,
            marginLeft: 2,
            animation: "blink 0.7s steps(1) infinite",
            verticalAlign: "middle",
          }}
        />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   PROCESSING OVERLAY
═══════════════════════════════════════════════════════ */
function ProcessingOverlay() {
  const [dot, setDot] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setDot((d) => (d + 1) % 4), 400);
    return () => clearInterval(id);
  }, []);
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(248,250,252,0.96)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        style={{
          position: "relative",
          width: 80,
          height: 80,
          marginBottom: 28,
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "2px solid #2563EB",
              opacity: 0,
              animation: `ring 1.8s ease-out ${i * 0.6}s infinite`,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#1D4ED8,#60A5FA)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width={17}
            height={17}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth={2.5}
          >
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        </div>
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 700,
          color: "#1E293B",
          marginBottom: 6,
        }}
      >
        Memproses Diagnosis{".".repeat(dot)}
      </div>
      <div style={{ fontSize: 13, color: "#94A3B8" }}>
        Menjalankan mesin inferensi Certainty Factor
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   INPUT VIEW
═══════════════════════════════════════════════════════ */
function InputView({ selected, toggle, clear, run }) {
  const [search, setSearch] = useState("");
  const filtered = Object.keys(SYMPTOMS).filter((c) =>
    SYMPTOMS[c].toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 380px",
        gap: 24,
        alignItems: "start",
        width: "100%",
      }}
    >
      <div>
        <div style={{ position: "relative", marginBottom: 20 }}>
          <svg
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
            }}
            width={15}
            height={15}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#94A3B8"
            strokeWidth={2.5}
          >
            <circle cx={11} cy={11} r={8} />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari gejala..."
            style={{
              width: "100%",
              padding: "11px 14px 11px 42px",
              borderRadius: 10,
              border: "1.5px solid #E2E8F0",
              background: "#fff",
              fontSize: 13,
              fontFamily: "'DM Sans',sans-serif",
              outline: "none",
              color: "#1E293B",
              boxSizing: "border-box",
              boxShadow: "0 1px 3px rgba(0,0,0,.04)",
            }}
          />
        </div>
        {Object.entries(SYMPTOM_GROUPS).map(([group, codes]) => {
          const rows = codes.filter((c) => filtered.includes(c));
          if (!rows.length) return null;
          return (
            <div key={group} style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#64748B",
                  letterSpacing: ".07em",
                  textTransform: "uppercase",
                  marginBottom: 10,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
                {group}
                <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 8,
                }}
              >
                {rows.map((code) => {
                  const on = selected.has(code);
                  return (
                    <div
                      key={code}
                      onClick={() => toggle(code)}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        padding: "12px 13px",
                        borderRadius: 10,
                        cursor: "pointer",
                        border: `1.5px solid ${on ? "#2563EB" : "#E2E8F0"}`,
                        background: on ? "#EFF6FF" : "#fff",
                        boxShadow: on
                          ? "0 0 0 3px #DBEAFE"
                          : "0 1px 2px rgba(0,0,0,.04)",
                        transition: "all .15s",
                        userSelect: "none",
                      }}
                    >
                      <div
                        style={{
                          width: 17,
                          height: 17,
                          borderRadius: 4,
                          flexShrink: 0,
                          marginTop: 1,
                          border: `2px solid ${on ? "#2563EB" : "#CBD5E1"}`,
                          background: on ? "#2563EB" : "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all .15s",
                        }}
                      >
                        {on && (
                          <svg width={10} height={10} viewBox="0 0 12 12">
                            <path
                              d="M2 6l3 3 5-5"
                              stroke="#fff"
                              strokeWidth={1.8}
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: ".05em",
                            color: on ? "#2563EB" : "#94A3B8",
                            marginBottom: 2,
                          }}
                        >
                          {code}
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            color: on ? "#1D4ED8" : "#475569",
                            lineHeight: 1.4,
                          }}
                        >
                          {SYMPTOMS[code]}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          position: "sticky",
          top: 24,
        }}
      >
        <SymptomSuggester selected={selected} onAdd={toggle} />
        <Card>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <SectionLabel>Gejala Terpilih</SectionLabel>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#2563EB",
                background: "#EFF6FF",
                padding: "2px 10px",
                borderRadius: 99,
              }}
            >
              {selected.size}
            </span>
          </div>
          {selected.size === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "16px 0",
                color: "#CBD5E1",
                fontSize: 13,
              }}
            >
              <div style={{ fontSize: 26, marginBottom: 6 }}>🩺</div>Belum ada
              gejala dipilih
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[...selected].map((c) => (
                <span
                  key={c}
                  onClick={() => toggle(c)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "3px 10px 3px 12px",
                    background: "#EFF6FF",
                    border: "1px solid #BFDBFE",
                    borderRadius: 99,
                    fontSize: 11,
                    color: "#1D4ED8",
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  {c}
                  <span
                    style={{ color: "#93C5FD", fontWeight: 700, fontSize: 14 }}
                  >
                    ×
                  </span>
                </span>
              ))}
            </div>
          )}
          {selected.size > 0 && (
            <button
              onClick={clear}
              style={{
                marginTop: 10,
                fontSize: 11,
                color: "#94A3B8",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                textDecoration: "underline",
                fontFamily: "'DM Sans',sans-serif",
              }}
            >
              Hapus semua
            </button>
          )}
        </Card>
        <Card>
          <SectionLabel>Cakupan Basis Pengetahuan</SectionLabel>
          {Object.entries(RULES).map(([code, dRules]) => {
            const matched = [...selected].filter((s) => dRules[s]).length,
              total = Object.keys(dRules).length;
            const { name, hue } = DISEASES[code];
            return (
              <div key={code} style={{ marginBottom: 10 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      color: matched ? "#1E293B" : "#94A3B8",
                      fontWeight: matched ? 600 : 400,
                    }}
                  >
                    {name}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: matched ? hue : "#CBD5E1",
                      fontFamily: "'DM Mono',monospace",
                      fontWeight: 600,
                    }}
                  >
                    {matched}/{total}
                  </span>
                </div>
                <div
                  style={{
                    height: 5,
                    background: "#F1F5F9",
                    borderRadius: 99,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${total ? (matched / total) * 100 : 0}%`,
                      background: matched ? hue : "#E2E8F0",
                      borderRadius: 99,
                      transition: "width .3s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </Card>
        <div
          style={{
            padding: "13px 15px",
            borderRadius: 10,
            background: "#FFFBEB",
            border: "1px solid #FDE68A",
            fontSize: 12,
            color: "#92400E",
            lineHeight: 1.8,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            📐 Metode Certainty Factor
          </div>
          <code style={{ fontSize: 11 }}>CF = MB − MD</code>
          <br />
          <code style={{ fontSize: 11 }}>
            CF_combine = CF_old + CF_new × (1 − CF_old)
          </code>
        </div>
        <button
          onClick={run}
          disabled={!selected.size}
          style={{
            padding: "15px",
            borderRadius: 12,
            border: "none",
            background: selected.size
              ? "linear-gradient(135deg,#1D4ED8,#3B82F6)"
              : "#F1F5F9",
            color: selected.size ? "#fff" : "#94A3B8",
            fontSize: 14,
            fontWeight: 700,
            cursor: selected.size ? "pointer" : "not-allowed",
            fontFamily: "'DM Sans',sans-serif",
            boxShadow: selected.size ? "0 4px 18px #2563EB44" : "none",
            transition: "all .2s",
          }}
        >
          {selected.size === 0
            ? "Pilih gejala terlebih dahulu"
            : "Mulai Diagnosis →"}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   RESULT VIEW
═══════════════════════════════════════════════════════ */
function ResultView({ results, selected, reset }) {
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState("overview");
  const top = results[0];
  const r = results[active];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 22,
        width: "100%",
      }}
    >
      {/* Hero */}
      <div
        style={{
          borderRadius: 16,
          padding: "28px 32px",
          background: `linear-gradient(135deg,${top.hue}12 0%,#fff 55%)`,
          border: `1.5px solid ${top.hue}33`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 20,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -50,
            top: -50,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: `${top.hue}08`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{ display: "flex", alignItems: "center", gap: 18, zIndex: 1 }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 14,
              background: `linear-gradient(135deg,${top.hue}22,${top.hue}44)`,
              border: `2px solid ${top.hue}44`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              fontWeight: 800,
              color: top.hue,
              fontFamily: "'DM Mono',monospace",
            }}
          >
            {top.short}
          </div>
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: top.hue,
                letterSpacing: ".1em",
                textTransform: "uppercase",
                marginBottom: 5,
              }}
            >
              Diagnosis Utama
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: "#0F172A",
                marginBottom: 7,
              }}
            >
              {top.name}
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <ConfidenceBadge pct={top.pct} />
              <span style={{ fontSize: 12, color: "#64748B" }}>
                {top.matched} dari {top.total} kriteria diagnostik terpenuhi
              </span>
            </div>
          </div>
        </div>
        <div style={{ zIndex: 1 }}>
          <Gauge pct={top.pct} color={top.hue} />
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: 4,
          padding: 4,
          background: "#F1F5F9",
          borderRadius: 12,
          width: "fit-content",
        }}
      >
        {[
          { key: "overview", label: "📊 Hasil & Diferensial" },
          { key: "cf", label: "🔬 CF Trace" },
          { key: "ai", label: "🧠 Analisis & Konsultasi" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "9px 18px",
              borderRadius: 9,
              border: "none",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              background: tab === t.key ? "#fff" : "transparent",
              color: tab === t.key ? "#1E293B" : "#64748B",
              boxShadow: tab === t.key ? "0 1px 4px rgba(0,0,0,.08)" : "none",
              transition: "all .15s",
              fontFamily: "'DM Sans',sans-serif",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB: OVERVIEW */}
      {tab === "overview" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 380px",
            gap: 22,
            alignItems: "start",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Card>
              <div style={{ marginBottom: 18 }}>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#0F172A",
                    marginBottom: 3,
                  }}
                >
                  📋 Diagnosis Diferensial
                </div>
                <div style={{ fontSize: 12, color: "#94A3B8" }}>
                  {results.length} kandidat · klik baris untuk lihat CF trace
                </div>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #F1F5F9" }}>
                    {[
                      "#",
                      "Penyakit",
                      "Kepercayaan",
                      "Nilai CF",
                      "Match",
                      "Status",
                    ].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: "8px 12px",
                          fontSize: 10,
                          fontWeight: 700,
                          color: "#94A3B8",
                          textAlign: "left",
                          textTransform: "uppercase",
                          letterSpacing: ".06em",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((res, i) => (
                    <tr
                      key={res.code}
                      onClick={() => {
                        setActive(i);
                        setTab("cf");
                      }}
                      style={{
                        cursor: "pointer",
                        background:
                          active === i ? `${res.hue}08` : "transparent",
                        borderBottom: "1px solid #F8FAFC",
                        transition: "background .12s",
                      }}
                    >
                      <td style={{ padding: "12px 12px" }}>
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 6,
                            background: i === 0 ? res.hue : "#F1F5F9",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            fontWeight: 800,
                            color: i === 0 ? "#fff" : "#64748B",
                          }}
                        >
                          {i + 1}
                        </div>
                      </td>
                      <td style={{ padding: "12px 12px" }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#1E293B",
                          }}
                        >
                          {res.name}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            color: "#94A3B8",
                            marginTop: 2,
                          }}
                        >
                          {res.code}
                        </div>
                      </td>
                      <td style={{ padding: "12px 12px", minWidth: 150 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <AnimatedBar value={res.cf} color={res.hue} />
                          </div>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: res.hue,
                              fontFamily: "'DM Mono',monospace",
                              minWidth: 44,
                            }}
                          >
                            {res.pct}%
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "12px 12px",
                          fontSize: 12,
                          color: "#475569",
                          fontFamily: "'DM Mono',monospace",
                        }}
                      >
                        {res.cf.toFixed(4)}
                      </td>
                      <td
                        style={{
                          padding: "12px 12px",
                          fontSize: 12,
                          color: "#64748B",
                        }}
                      >
                        {res.matched}/{res.total}
                      </td>
                      <td style={{ padding: "12px 12px" }}>
                        <ConfidenceBadge pct={res.pct} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            {/* Disease info card */}
            <Card style={{ border: `1px solid ${top.hue}22` }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: top.hue,
                  }}
                />
                <span
                  style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}
                >
                  Tentang {top.name}
                </span>
              </div>
              {[
                { label: "Deskripsi", val: DISEASES[top.code].info },
                { label: "Penanganan", val: DISEASES[top.code].treatment },
                { label: "Faktor Risiko", val: DISEASES[top.code].risk },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    marginBottom: 12,
                    paddingBottom: 12,
                    borderBottom: "1px solid #F1F5F9",
                  }}
                >
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: "#94A3B8",
                      textTransform: "uppercase",
                      letterSpacing: ".08em",
                      marginBottom: 5,
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "#334155",
                      lineHeight: 1.7,
                    }}
                  >
                    {item.val}
                  </div>
                </div>
              ))}
            </Card>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Card>
              <SectionLabel>Ringkasan Sesi</SectionLabel>
              {[
                { label: "Gejala Dimasukkan", val: selected.size, mono: true },
                {
                  label: "Penyakit Terdeteksi",
                  val: results.length,
                  mono: true,
                },
                { label: "Kandidat Teratas", val: top.name },
                {
                  label: "Nilai CF Tertinggi",
                  val: top.cf.toFixed(4),
                  mono: true,
                },
                {
                  label: "Persentase",
                  val: `${top.pct}%`,
                  mono: true,
                  color: top.hue,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "9px 0",
                    borderBottom: "1px solid #F8FAFC",
                  }}
                >
                  <span style={{ fontSize: 12, color: "#64748B" }}>
                    {item.label}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: item.color || "#1E293B",
                      fontFamily: item.mono ? "'DM Mono',monospace" : "inherit",
                      maxWidth: 140,
                      textAlign: "right",
                    }}
                  >
                    {item.val}
                  </span>
                </div>
              ))}
            </Card>
            <Card>
              <SectionLabel>Semua Kandidat</SectionLabel>
              {results.map((res, i) => (
                <div
                  key={res.code}
                  onClick={() => {
                    setActive(i);
                    setTab("cf");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 10px",
                    borderRadius: 8,
                    cursor: "pointer",
                    marginBottom: 4,
                    background: active === i ? `${res.hue}0E` : "transparent",
                    border: `1px solid ${active === i ? res.hue + "44" : "transparent"}`,
                    transition: "all .12s",
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: res.hue,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      flex: 1,
                      fontSize: 12,
                      color: active === i ? "#1E293B" : "#64748B",
                      fontWeight: active === i ? 600 : 400,
                    }}
                  >
                    {res.name}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: res.hue,
                      fontFamily: "'DM Mono',monospace",
                    }}
                  >
                    {res.pct}%
                  </span>
                </div>
              ))}
            </Card>
            <button
              onClick={reset}
              style={{
                padding: "13px",
                borderRadius: 10,
                background: "#fff",
                border: "1.5px solid #E2E8F0",
                color: "#475569",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'DM Sans',sans-serif",
              }}
            >
              ← Diagnosis Baru
            </button>
          </div>
        </div>
      )}

      {/* ── TAB: CF TRACE */}
      {tab === "cf" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 320px",
            gap: 22,
            alignItems: "start",
          }}
        >
          <Card>
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#0F172A",
                  marginBottom: 3,
                }}
              >
                🔬 Rantai Bukti — {r.name}
              </div>
              <div style={{ fontSize: 12, color: "#94A3B8" }}>
                Perhitungan CF sequential dari {r.evidence.length} gejala yang
                cocok
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 540,
                }}
              >
                <thead>
                  <tr style={{ background: "#F8FAFC" }}>
                    {[
                      "No",
                      "Kode",
                      "Gejala",
                      "MB",
                      "MD",
                      "CF Tunggal",
                      "CF Kumulatif",
                    ].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: "9px 12px",
                          fontSize: 10,
                          fontWeight: 700,
                          color: "#94A3B8",
                          textAlign: "left",
                          textTransform: "uppercase",
                          letterSpacing: ".06em",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.evidence.map((ev, i) => {
                    const cumCF = r.evidence
                      .slice(0, i + 1)
                      .reduce(
                        (acc, e, idx) =>
                          idx === 0 ? e.single : cfCombine(acc, e.single),
                        0,
                      );
                    const isLast = i === r.evidence.length - 1;
                    return (
                      <tr
                        key={ev.code}
                        style={{
                          borderBottom: isLast ? "none" : "1px solid #F1F5F9",
                        }}
                      >
                        <td style={{ padding: "11px 12px" }}>
                          <div
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 6,
                              background: isLast ? r.hue : "#F1F5F9",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 11,
                              fontWeight: 700,
                              color: isLast ? "#fff" : "#64748B",
                            }}
                          >
                            {i + 1}
                          </div>
                        </td>
                        <td style={{ padding: "11px 12px" }}>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: r.hue,
                              background: `${r.hue}12`,
                              padding: "2px 8px",
                              borderRadius: 6,
                            }}
                          >
                            {ev.code}
                          </span>
                        </td>
                        <td
                          style={{
                            padding: "11px 12px",
                            fontSize: 12,
                            color: "#334155",
                          }}
                        >
                          {ev.name}
                        </td>
                        <td
                          style={{
                            padding: "11px 12px",
                            fontSize: 12,
                            color: "#059669",
                            fontFamily: "'DM Mono',monospace",
                            fontWeight: 600,
                          }}
                        >
                          {ev.mb}
                        </td>
                        <td
                          style={{
                            padding: "11px 12px",
                            fontSize: 12,
                            color: "#DC2626",
                            fontFamily: "'DM Mono',monospace",
                            fontWeight: 600,
                          }}
                        >
                          {ev.md}
                        </td>
                        <td
                          style={{
                            padding: "11px 12px",
                            fontSize: 12,
                            color: "#D97706",
                            fontFamily: "'DM Mono',monospace",
                            fontWeight: 600,
                          }}
                        >
                          {ev.single.toFixed(4)}
                        </td>
                        <td style={{ padding: "11px 12px" }}>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: isLast ? r.hue : "#475569",
                              fontFamily: "'DM Mono',monospace",
                              ...(isLast
                                ? {
                                    background: `${r.hue}14`,
                                    padding: "2px 10px",
                                    borderRadius: 6,
                                  }
                                : {}),
                            }}
                          >
                            {cumCF.toFixed(4)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div
              style={{
                marginTop: 16,
                padding: "14px 18px",
                borderRadius: 10,
                background: `linear-gradient(135deg,${r.hue}0A,${r.hue}18)`,
                border: `1px solid ${r.hue}33`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: r.hue,
                    letterSpacing: ".08em",
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Nilai CF Final
                </div>
                <div style={{ fontSize: 12, color: "#64748B" }}>
                  Setelah {r.evidence.length} kombinasi CF sequential
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 800,
                    color: r.hue,
                    fontFamily: "'DM Mono',monospace",
                    lineHeight: 1,
                  }}
                >
                  {r.cf.toFixed(4)}
                </div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>
                  {r.pct}% kepercayaan
                </div>
              </div>
            </div>
          </Card>
          <Card>
            <SectionLabel>Pilih Penyakit</SectionLabel>
            {results.map((res, i) => (
              <div
                key={res.code}
                onClick={() => setActive(i)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 10px",
                  borderRadius: 8,
                  cursor: "pointer",
                  marginBottom: 4,
                  background: active === i ? `${res.hue}0E` : "transparent",
                  border: `1px solid ${active === i ? res.hue + "44" : "transparent"}`,
                  transition: "all .12s",
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: res.hue,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    flex: 1,
                    fontSize: 12,
                    color: active === i ? "#1E293B" : "#64748B",
                    fontWeight: active === i ? 600 : 400,
                  }}
                >
                  {res.name}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: res.hue,
                    fontFamily: "'DM Mono',monospace",
                  }}
                >
                  {res.pct}%
                </span>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ── TAB: AI */}
      {tab === "ai" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            width: "100%",
          }}
        >
          <AIReportPanel results={results} selected={selected} />
          <AIDoctorChat results={results} selected={selected} />
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════ */
export default function App() {
  const [selected, setSelected] = useState(new Set());
  const [results, setResults] = useState([]);
  const [phase, setPhase] = useState("input");

  const toggle = (c) =>
    setSelected((p) => {
      const n = new Set(p);
      n.has(c) ? n.delete(c) : n.add(c);
      return n;
    });
  const clear = () => setSelected(new Set());
  const run = () => {
    if (!selected.size) return;
    setPhase("processing");
    setTimeout(() => {
      setResults(diagnose([...selected]));
      setPhase("result");
    }, 1800);
  };
  const reset = () => {
    setSelected(new Set());
    setResults([]);
    setPhase("input");
  };
  const totalRules = Object.values(RULES).reduce(
    (a, r) => a + Object.keys(r).length,
    0,
  );

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=DM+Mono:wght@400;500;600&display=swap"
        rel="stylesheet"
      />
      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        html,body,#root{height:100%;width:100%;}
        body{background:#F1F5F9;overflow-x:hidden;}
        input::placeholder{color:#CBD5E1;}
        ::-webkit-scrollbar{width:5px;height:5px;}
        ::-webkit-scrollbar-track{background:#F1F5F9;}
        ::-webkit-scrollbar-thumb{background:#CBD5E1;border-radius:99px;}
        @keyframes ring{0%{transform:scale(.4);opacity:.8}100%{transform:scale(2.2);opacity:0}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @keyframes dotpulse{0%,80%,100%{transform:scale(0.6);opacity:.4}40%{transform:scale(1);opacity:1}}
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          width: "100%",
          background: "#F1F5F9",
          fontFamily: "'DM Sans',sans-serif",
          color: "#1E293B",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {phase === "processing" && <ProcessingOverlay />}

        <nav
          style={{
            background: "#fff",
            borderBottom: "1px solid #E2E8F0",
            padding: "0 40px",
            height: 62,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 100,
            boxShadow: "0 1px 3px rgba(0,0,0,.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg,#1D4ED8,#3B82F6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 8px #2563EB44",
              }}
            >
              <svg
                width={18}
                height={18}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth={2.2}
              >
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: "#0F172A",
                  lineHeight: 1.2,
                }}
              >
                DermaLogic AI
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: "#94A3B8",
                  letterSpacing: ".04em",
                }}
              >
                Sistem Pakar Diagnosa Kulit · Certainty Factor
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
            {[
              {
                label: "Gejala",
                val: Object.keys(SYMPTOMS).length,
                color: "#2563EB",
              },
              {
                label: "Penyakit",
                val: Object.keys(DISEASES).length,
                color: "#7C3AED",
              },
              { label: "Aturan", val: totalRules, color: "#059669" },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: s.color,
                    fontFamily: "'DM Mono',monospace",
                  }}
                >
                  {s.val}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: "#94A3B8",
                    letterSpacing: ".04em",
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
            <div style={{ width: 1, height: 32, background: "#E2E8F0" }} />
            <div
              style={{
                padding: "5px 12px",
                borderRadius: 99,
                background: "#F0FDF4",
                border: "1px solid #BBF7D0",
                fontSize: 11,
                color: "#16A34A",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#22C55E",
                  animation: "blink 1.5s ease-in-out infinite",
                }}
              />
              Sistem Aktif
            </div>
          </div>
        </nav>

        <div
          style={{
            background: "#fff",
            borderBottom: "1px solid #E2E8F0",
            padding: "22px 40px",
            width: "100%",
          }}
        >
          <div style={{ width: "100%" }}>
            {phase === "input" ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <h1
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: "#0F172A",
                      marginBottom: 4,
                    }}
                  >
                    Diagnosa Penyakit Kulit
                  </h1>
                  <p style={{ fontSize: 13, color: "#64748B" }}>
                    Pilih gejala → sistem inferensi CF akan menganalisis dan
                    menghasilkan laporan diagnostik otomatis
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {Object.entries(DISEASES).map(([, d]) => (
                    <div
                      key={d.short}
                      title={d.name}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 7,
                        background: `${d.hue}18`,
                        border: `1.5px solid ${d.hue}44`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 9,
                        fontWeight: 700,
                        color: d.hue,
                        fontFamily: "'DM Mono',monospace",
                      }}
                    >
                      {d.short}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <h1
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: "#0F172A",
                      marginBottom: 4,
                    }}
                  >
                    Laporan Hasil Diagnosis
                  </h1>
                  <p style={{ fontSize: 13, color: "#64748B" }}>
                    {selected.size} gejala dianalisis · {results.length}{" "}
                    kandidat teridentifikasi
                  </p>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {results.slice(0, 3).map((res) => (
                    <span
                      key={res.code}
                      style={{
                        padding: "5px 13px",
                        borderRadius: 99,
                        fontSize: 12,
                        fontWeight: 600,
                        color: res.hue,
                        background: `${res.hue}12`,
                        border: `1px solid ${res.hue}33`,
                      }}
                    >
                      {res.name} {res.pct}%
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <main style={{ width: "100%", padding: "26px 40px", flex: 1 }}>
          {phase === "input" && (
            <InputView
              selected={selected}
              toggle={toggle}
              clear={clear}
              run={run}
            />
          )}
          {phase === "result" && results.length > 0 && (
            <ResultView results={results} selected={selected} reset={reset} />
          )}
        </main>

        <footer
          style={{
            borderTop: "1px solid #E2E8F0",
            padding: "16px 40px",
            background: "#fff",
            textAlign: "center",
            width: "100%",
            fontSize: 11,
            color: "#94A3B8",
            letterSpacing: ".04em",
          }}
        >
          DermaLogic AI · Sistem Pakar Penyakit Kulit · Certainty Factor Method
          · {Object.keys(DISEASES).length} Penyakit ·{" "}
          {Object.keys(SYMPTOMS).length} Gejala · {totalRules} Aturan
        </footer>
      </div>
    </>
  );
}
