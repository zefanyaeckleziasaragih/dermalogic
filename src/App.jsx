import { useState, useEffect } from "react";

/* ─────────────────────────────────────────────
   KNOWLEDGE BASE
───────────────────────────────────────────── */
const DISEASES = {
  P01: { name: "Dermatitis Alergi", short: "DA", hue: "#0EA5E9" },
  P02: { name: "Dermatitis Atopik", short: "DAT", hue: "#6366F1" },
  P03: { name: "Urtikaria", short: "URT", hue: "#F59E0B" },
  P04: { name: "Panu", short: "PAN", hue: "#10B981" },
  P05: { name: "Tinea / Kurap", short: "TNK", hue: "#EF4444" },
  P06: { name: "Herpes Zooster", short: "HZO", hue: "#8B5CF6" },
  P07: { name: "Biang Keringat", short: "BK", hue: "#EC4899" },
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

/* ─────────────────────────────────────────────
   INFERENCE ENGINE
───────────────────────────────────────────── */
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

/* ─────────────────────────────────────────────
   HOOKS
───────────────────────────────────────────── */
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

/* ─────────────────────────────────────────────
   SMALL COMPONENTS
───────────────────────────────────────────── */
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
          background: `linear-gradient(90deg, ${color}88, ${color})`,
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

/* ─────────────────────────────────────────────
   PROCESSING OVERLAY
───────────────────────────────────────────── */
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
      <style>{`@keyframes ring{0%{transform:scale(.4);opacity:.8}100%{transform:scale(2.2);opacity:0}}`}</style>
    </div>
  );
}

/* ─────────────────────────────────────────────
   INPUT VIEW
───────────────────────────────────────────── */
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
      {/* ── LEFT: Symptom Selector */}
      <div>
        {/* Search bar */}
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

      {/* ── RIGHT: Panel */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          position: "sticky",
          top: 24,
        }}
      >
        {/* Selected */}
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
              <div style={{ fontSize: 26, marginBottom: 6 }}>🩺</div>
              Belum ada gejala dipilih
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

        {/* Coverage */}
        <Card>
          <SectionLabel>Cakupan Basis Pengetahuan</SectionLabel>
          {Object.entries(RULES).map(([code, dRules]) => {
            const matched = [...selected].filter((s) => dRules[s]).length;
            const total = Object.keys(dRules).length;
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

        {/* CF formula */}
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
            CF<sub>combine</sub> = CF<sub>old</sub> + CF<sub>new</sub> × (1 − CF
            <sub>old</sub>)
          </code>
        </div>

        <button
          onClick={run}
          disabled={selected.size === 0}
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
            : `Mulai Diagnosis →`}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   RESULT VIEW
───────────────────────────────────────────── */
function ResultView({ results, selected, reset }) {
  const [active, setActive] = useState(0);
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
          background: `linear-gradient(135deg, ${top.hue}12 0%, #fff 55%)`,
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

      {/* Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 380px",
          gap: 22,
          alignItems: "start",
          width: "100%",
        }}
      >
        {/* LEFT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Differential table */}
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
                {results.length} kandidat ditemukan · Klik baris untuk melihat
                detail CF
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
                    onClick={() => setActive(i)}
                    style={{
                      cursor: "pointer",
                      background: active === i ? `${res.hue}08` : "transparent",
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
                        style={{ fontSize: 10, color: "#94A3B8", marginTop: 2 }}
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

          {/* Evidence chain */}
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
                  minWidth: 580,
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

            {/* Final result box */}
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
                  Nilai CF Final Terkombinasi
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
        </div>

        {/* RIGHT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card>
            <SectionLabel>Ringkasan Sesi</SectionLabel>
            {[
              { label: "Gejala Dimasukkan", val: selected.size, mono: true },
              { label: "Penyakit Terdeteksi", val: results.length, mono: true },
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
            <SectionLabel>Gejala yang Diinput</SectionLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[...selected].map((c) => (
                <span
                  key={c}
                  style={{
                    padding: "4px 11px",
                    borderRadius: 99,
                    background: "#F0F9FF",
                    border: "1px solid #BAE6FD",
                    fontSize: 11,
                    color: "#0369A1",
                    fontWeight: 500,
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
          </Card>

          <Card>
            <SectionLabel>Semua Kandidat</SectionLabel>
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
                    boxShadow: active === i ? `0 0 6px ${res.hue}` : "none",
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
              transition: "all .15s",
            }}
          >
            ← Diagnosis Baru
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   ROOT APP
───────────────────────────────────────────── */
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
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; width: 100%; }
        body { background: #F1F5F9; overflow-x: hidden; }
        input::placeholder { color: #CBD5E1; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #F1F5F9; }
        ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 99px; }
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

        {/* NAV */}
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
                Sistem Pakar · Certainty Factor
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

        {/* PAGE HEADER */}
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
                    Pilih gejala pasien → sistem akan menghitung tingkat
                    kepercayaan menggunakan metode CF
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

        {/* MAIN */}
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

        {/* FOOTER */}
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
          DermaLogic AI · Expert System Kelompok 4 · Metode Certainty Factor ·{" "}
          {Object.keys(DISEASES).length} Penyakit ·{" "}
          {Object.keys(SYMPTOMS).length} Gejala · {totalRules} Aturan
        </footer>
      </div>

      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </>
  );
}
