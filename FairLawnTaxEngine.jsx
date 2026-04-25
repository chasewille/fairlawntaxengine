import { useState, useEffect, useRef, useCallback } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Sector,
} from "recharts";
import {
  Activity,
  School,
  Landmark,
  ShieldCheck,
  Trees,
  Snowflake,
  BookOpen,
  TrendingUp,
  ChevronRight,
  Zap,
  ExternalLink,
  Info,
  X,
  Users,
  FileText,
  MessageSquare,
  Quote,
  Github,
} from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────
const EFFECTIVE_RATE = 0.0345;
const SEGMENTS = [
  {
    key: "schools",
    label: "Schools",
    pct: 0.613,
    color: "#3b82f6",
    glow: "rgba(59,130,246,0.6)",
    icon: School,
    deepDive: {
      headline: "Powering Fair Lawn's Future",
      stats: [
        { label: "Students Served", value: "5,482" },
        { label: "Local Schools", value: "10" },
        { label: "Teachers & Staff", value: "~700" },
      ],
      blurb:
        "Your contribution funds AP programs, special ed services, athletics, arts, and the infrastructure that educates every child in Fair Lawn.",
    },
  },
  {
    key: "municipal",
    label: "Municipal",
    pct: 0.284,
    color: "#10b981",
    glow: "rgba(16,185,129,0.6)",
    icon: Landmark,
    deepDive: {
      headline: "Running the Borough Daily",
      stats: [
        { label: "Dept. of Public Works", value: "Active" },
        { label: "Parks & Recreation", value: "14 Parks" },
        { label: "Local Roads Maintained", value: "~120 mi" },
      ],
      blurb:
        "Municipal taxes keep the lights on — roads paved, parks maintained, permits issued, and community events funded year-round.",
    },
  },
  {
    key: "county",
    label: "County",
    pct: 0.099,
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.6)",
    icon: ShieldCheck,
    deepDive: {
      headline: "Bergen County Services",
      stats: [
        { label: "County Courts", value: "Funded" },
        { label: "Bergen Community College", value: "Supported" },
        { label: "County Roads", value: "Maintained" },
      ],
      blurb:
        "County taxes support regional infrastructure, the sheriff's department, social services, and shared facilities benefiting all Bergen residents.",
    },
  },
  {
    key: "openspace",
    label: "Open Space",
    pct: 0.004,
    color: "#06b6d4",
    glow: "rgba(6,182,212,0.6)",
    icon: Trees,
    deepDive: {
      headline: "Preserving Green Fair Lawn",
      stats: [
        { label: "Preserved Acres", value: "Growing" },
        { label: "Green Initiatives", value: "Active" },
        { label: "Future Parks", value: "Planned" },
      ],
      blurb:
        "Every cent of the Open Space levy is dedicated to acquiring and preserving undeveloped land — green lungs for the borough forever.",
    },
  },
];

const IMPACT_CARDS = [
  {
    icon: ShieldCheck,
    title: "Public Safety",
    color: "#10b981",
    glow: "rgba(16,185,129,0.4)",
    items: [
      "24/7 Police Patrols",
      "Fire & EMS Response",
      "Emergency Management",
    ],
  },
  {
    icon: School,
    title: "Education",
    color: "#3b82f6",
    glow: "rgba(59,130,246,0.4)",
    items: ["K–12 Curriculum", "Special Education", "After-School Programs"],
  },
  {
    icon: Snowflake,
    title: "DPW Services",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.4)",
    items: ["Snow Removal", "Road Maintenance", "Trash & Recycling"],
  },
  {
    icon: BookOpen,
    title: "Library & Culture",
    color: "#06b6d4",
    glow: "rgba(6,182,212,0.4)",
    items: ["Garfield-Fair Lawn Library", "Community Programs", "Digital Access"],
  },
];

// ─── Utilities ────────────────────────────────────────────────────────────────
const fmt = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const fmtVal = (n) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);

// ─── Animated Counter ─────────────────────────────────────────────────────────
function useAnimatedNumber(target, duration = 400) {
  const [display, setDisplay] = useState(target);
  const rafRef = useRef(null);
  const startRef = useRef({ val: target, time: null });

  useEffect(() => {
    const from = display;
    startRef.current = { val: from, time: null };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const step = (ts) => {
      if (!startRef.current.time) startRef.current.time = ts;
      const progress = Math.min((ts - startRef.current.time) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (target - from) * ease));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return display;
}

// ─── Custom Slider ────────────────────────────────────────────────────────────
function TactileSlider({ value, min, max, step, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="relative w-full" style={{ padding: "12px 0" }}>
      <style>{`
        .tax-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 8px;
          background: transparent;
          outline: none;
          cursor: pointer;
        }
        .tax-slider::-webkit-slider-runnable-track {
          width: 100%;
          height: 8px;
          border-radius: 4px;
          background: linear-gradient(
            to right,
            #3b82f6 0%,
            #10b981 ${pct}%,
            #1f2937 ${pct}%,
            #1f2937 100%
          );
          box-shadow: 0 0 12px rgba(59,130,246,0.4);
        }
        .tax-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: radial-gradient(circle at 40% 35%, #93c5fd, #3b82f6);
          border: 3px solid #1e3a5f;
          box-shadow: 0 0 20px rgba(59,130,246,0.8), 0 0 40px rgba(59,130,246,0.3);
          cursor: grab;
          transition: transform 0.1s, box-shadow 0.1s;
        }
        .tax-slider::-webkit-slider-thumb:active {
          cursor: grabbing;
          transform: scale(1.2);
          box-shadow: 0 0 30px rgba(59,130,246,1), 0 0 60px rgba(59,130,246,0.5);
        }
        .tax-slider::-moz-range-thumb {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: radial-gradient(circle at 40% 35%, #93c5fd, #3b82f6);
          border: 3px solid #1e3a5f;
          box-shadow: 0 0 20px rgba(59,130,246,0.8);
          cursor: grab;
        }
      `}</style>
      <input
        type="range"
        className="tax-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

// ─── Active Donut Shape ───────────────────────────────────────────────────────
function renderActiveShape(props) {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle,
    fill, payload,
  } = props;
  return (
    <g>
      <Sector
        cx={cx} cy={cy}
        innerRadius={innerRadius - 4}
        outerRadius={outerRadius + 12}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: `drop-shadow(0 0 12px ${payload.glow})` }}
      />
    </g>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function FairLawnTaxEngine() {
  const [homeValue, setHomeValue] = useState(500000);
  const [budgetIncrease, setBudgetIncrease] = useState(0);
  const [activeSegment, setActiveSegment] = useState(null);
  const [showDeepDive, setShowDeepDive] = useState(false);
  const [deepDiveData, setDeepDiveData] = useState(null);
  const [inputVal, setInputVal] = useState("500000");
  const [hoverCard, setHoverCard] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 100);
  }, []);

  const annualTax = homeValue * EFFECTIVE_RATE * (1 + budgetIncrease / 100);
  const baseTax = homeValue * EFFECTIVE_RATE;
  const extraDollar = annualTax - baseTax;
  const monthlyTax = annualTax / 12;

  const animTax = useAnimatedNumber(Math.round(annualTax));
  const animMonthly = useAnimatedNumber(Math.round(monthlyTax));
  const animHome = useAnimatedNumber(homeValue);

  const chartData = SEGMENTS.map((s) => ({
    ...s,
    value: s.pct * 100,
    dollars: annualTax * s.pct,
  }));

  const handleSliderChange = useCallback((val) => {
    setHomeValue(val);
    setInputVal(String(val));
  }, []);

  const handleInputChange = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    setInputVal(raw);
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed) && parsed >= 100000 && parsed <= 3000000) {
      setHomeValue(parsed);
    }
  };

  const handleSegmentClick = (data) => {
    const seg = SEGMENTS.find((s) => s.key === data.key);
    if (seg) {
      setDeepDiveData({ ...seg, dollars: annualTax * seg.pct });
      setShowDeepDive(true);
    }
  };

  const glassCard = {
    background: "rgba(15,20,30,0.7)",
    border: "1px solid rgba(59,130,246,0.2)",
    backdropFilter: "blur(16px)",
    borderRadius: "16px",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#09090b",
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
        color: "#f1f5f9",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* ── Mesh Background ── */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{
          position: "absolute", top: "-20%", left: "-10%",
          width: "60%", height: "60%",
          background: "radial-gradient(ellipse, rgba(59,130,246,0.08) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <div style={{
          position: "absolute", bottom: "-20%", right: "-10%",
          width: "50%", height: "50%",
          background: "radial-gradient(ellipse, rgba(16,185,129,0.07) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <div style={{
          position: "absolute", top: "40%", right: "20%",
          width: "30%", height: "30%",
          background: "radial-gradient(ellipse, rgba(245,158,11,0.05) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        {/* Grid lines */}
        <svg width="100%" height="100%" style={{ opacity: 0.03 }}>
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#3b82f6" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* ── Deep Dive Modal ── */}
      {showDeepDive && deepDiveData && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "16px",
          }}
          onClick={() => setShowDeepDive(false)}
        >
          <div
            style={{
              ...glassCard,
              border: `1px solid ${deepDiveData.color}60`,
              boxShadow: `0 0 60px ${deepDiveData.glow}, 0 0 120px ${deepDiveData.glow}40`,
              maxWidth: 460, width: "100%", padding: "32px",
              animation: "modalPop 0.3s cubic-bezier(0.34,1.56,0.64,1)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: `${deepDiveData.color}20`,
                  border: `1px solid ${deepDiveData.color}50`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <deepDiveData.icon size={24} color={deepDiveData.color} />
                </div>
                <div>
                  <div style={{ fontSize: 12, color: deepDiveData.color, textTransform: "uppercase", letterSpacing: 2, fontWeight: 700 }}>
                    {deepDiveData.label}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>
                    {deepDiveData.deepDive.headline}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowDeepDive(false)}
                style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", color: "#94a3b8" }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{
              background: `${deepDiveData.color}10`,
              borderRadius: 12,
              padding: "20px",
              marginBottom: 20,
              border: `1px solid ${deepDiveData.color}25`,
            }}>
              <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>Your Annual Contribution</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: deepDiveData.color }}>
                {fmt(deepDiveData.dollars)}
              </div>
              <div style={{ fontSize: 13, color: "#64748b" }}>{(deepDiveData.pct * 100).toFixed(1)}% of your total bill</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
              {deepDiveData.deepDive.stats.map((s, i) => (
                <div key={i} style={{
                  background: "rgba(255,255,255,0.04)",
                  borderRadius: 10, padding: "14px 10px", textAlign: "center",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#f1f5f9" }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: "#64748b", marginTop: 4, lineHeight: 1.3 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <p style={{ fontSize: 14, color: "#94a3b8", lineHeight: 1.7, margin: 0 }}>
              {deepDiveData.deepDive.blurb}
            </p>
          </div>
        </div>
      )}

      {/* ── Content ── */}
      <div style={{ position: "relative", zIndex: 1, maxWidth: 960, margin: "0 auto", padding: "0 20px 60px" }}>

        {/* ── Header ── */}
        <header style={{
          padding: "40px 0 32px",
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(-20px)",
          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
              boxShadow: "0 0 24px rgba(59,130,246,0.6)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Activity size={22} color="#fff" />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h1 style={{
                  fontSize: "clamp(20px, 4vw, 28px)", fontWeight: 900, margin: 0,
                  background: "linear-gradient(135deg, #f1f5f9 0%, #93c5fd 50%, #10b981 100%)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  letterSpacing: "-0.5px",
                }}>
                  Fair Lawn Tax Transparency Project
                </h1>
                <span style={{
                  fontSize: 10, fontWeight: 800, letterSpacing: 1.5,
                  padding: "3px 8px", borderRadius: 6,
                  background: "rgba(59,130,246,0.2)",
                  border: "1px solid rgba(59,130,246,0.4)",
                  color: "#93c5fd", textTransform: "uppercase",
                }}>BETA</span>
              </div>
              <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>
                A Resident-Led Initiative for an Informed Community · Fair Lawn, NJ
              </div>
            </div>
          </div>
        </header>

        {/* ── Value Controller ── */}
        <div style={{
          ...glassCard,
          boxShadow: "0 0 40px rgba(59,130,246,0.15), inset 0 1px 0 rgba(255,255,255,0.05)",
          padding: "32px",
          marginBottom: 20,
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.1s",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
            <Zap size={16} color="#3b82f6" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#3b82f6", textTransform: "uppercase", letterSpacing: 1.5 }}>
              Value Controller
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>Assessed Home Value</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 28, color: "#475569", fontWeight: 300 }}>$</span>
                <input
                  type="text"
                  value={Number(inputVal).toLocaleString("en-US")}
                  onChange={handleInputChange}
                  style={{
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: "clamp(28px, 5vw, 48px)",
                    fontWeight: 900,
                    color: "#f1f5f9",
                    width: "100%",
                    letterSpacing: "-1px",
                  }}
                />
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>Quick Select</div>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                {[350000, 500000, 750000, 1000000].map((v) => (
                  <button
                    key={v}
                    onClick={() => handleSliderChange(v)}
                    style={{
                      padding: "6px 10px", borderRadius: 8, fontSize: 12, fontWeight: 700,
                      cursor: "pointer", border: "1px solid",
                      borderColor: homeValue === v ? "#3b82f6" : "rgba(255,255,255,0.1)",
                      background: homeValue === v ? "rgba(59,130,246,0.2)" : "rgba(255,255,255,0.04)",
                      color: homeValue === v ? "#93c5fd" : "#64748b",
                      transition: "all 0.2s",
                    }}
                  >
                    {v >= 1000000 ? `$${v / 1000000}M` : `$${v / 1000}K`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <TactileSlider
            value={homeValue}
            min={100000}
            max={3000000}
            step={5000}
            onChange={handleSliderChange}
          />

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#475569", marginTop: 4 }}>
            <span>$100K</span><span>$3M</span>
          </div>
        </div>

        {/* ── KPI Row ── */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20,
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.2s",
        }}>
          {[
            { label: "Annual Tax", value: fmt(animTax), sub: "@ 3.45% effective rate", color: "#3b82f6", glow: "rgba(59,130,246,0.3)" },
            { label: "Monthly Burden", value: fmt(animMonthly), sub: "Per month escrow estimate", color: "#10b981", glow: "rgba(16,185,129,0.3)" },
            { label: "Daily Cost", value: fmt(animTax / 365), sub: "Put another way…", color: "#f59e0b", glow: "rgba(245,158,11,0.3)" },
          ].map((k, i) => (
            <div key={i} style={{
              ...glassCard,
              padding: "24px",
              boxShadow: `0 0 30px ${k.glow}`,
              borderColor: `${k.color}30`,
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}>
              <div style={{
                position: "absolute", top: 0, left: 0, right: 0, height: 2,
                background: `linear-gradient(90deg, transparent, ${k.color}, transparent)`,
              }} />
              <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, fontWeight: 700 }}>
                {k.label}
              </div>
              <div style={{ fontSize: "clamp(22px, 3.5vw, 32px)", fontWeight: 900, color: k.color, letterSpacing: "-0.5px" }}>
                {k.value}
              </div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 6 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Chart + Breakdown ── */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20,
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.3s",
        }}>
          {/* Donut */}
          <div style={{ ...glassCard, padding: "28px", boxShadow: "0 0 40px rgba(59,130,246,0.1)" }}>
            <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4 }}>
              Money Flow
            </div>
            <div style={{ fontSize: 11, color: "#475569", marginBottom: 16 }}>Click a segment for deep dive →</div>

            <div style={{ height: 220, position: "relative" }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    activeIndex={activeSegment}
                    activeShape={renderActiveShape}
                    onMouseEnter={(_, index) => setActiveSegment(index)}
                    onMouseLeave={() => setActiveSegment(null)}
                    onClick={(data) => handleSegmentClick(data)}
                    style={{ cursor: "pointer" }}
                    animationBegin={300}
                    animationDuration={1200}
                    animationEasing="ease-out"
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={entry.key}
                        fill={entry.color}
                        style={{ filter: `drop-shadow(0 0 8px ${entry.glow})` }}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div style={{
                          background: "rgba(9,9,11,0.95)",
                          border: `1px solid ${d.color}50`,
                          borderRadius: 10, padding: "10px 14px",
                          boxShadow: `0 0 20px ${d.glow}`,
                        }}>
                          <div style={{ fontWeight: 800, color: d.color }}>{d.label}</div>
                          <div style={{ color: "#f1f5f9", fontSize: 14 }}>{fmt(d.dollars)}/yr</div>
                          <div style={{ color: "#64748b", fontSize: 12 }}>{d.value.toFixed(1)}% of bill</div>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center label */}
              <div style={{
                position: "absolute", top: "50%", left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center", pointerEvents: "none",
              }}>
                <div style={{ fontSize: 11, color: "#475569" }}>Annual</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#f1f5f9" }}>{fmt(animTax)}</div>
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
              {SEGMENTS.map((s, i) => (
                <div
                  key={s.key}
                  style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
                  onClick={() => {
                    setDeepDiveData({ ...s, dollars: annualTax * s.pct });
                    setShowDeepDive(true);
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color, boxShadow: `0 0 8px ${s.glow}`, flexShrink: 0 }} />
                  <div style={{ fontSize: 12, color: "#94a3b8", flex: 1 }}>{s.label}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{(s.pct * 100).toFixed(1)}%</div>
                  <ChevronRight size={12} color="#475569" />
                </div>
              ))}
            </div>
          </div>

          {/* Breakdown Bars */}
          <div style={{ ...glassCard, padding: "28px", boxShadow: "0 0 40px rgba(16,185,129,0.08)" }}>
            <div style={{ fontSize: 12, color: "#10b981", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20 }}>
              Dollar Breakdown
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {SEGMENTS.map((s) => {
                const dollars = annualTax * s.pct;
                return (
                  <div key={s.key}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <s.icon size={14} color={s.color} />
                        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>{s.label}</span>
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 800, color: s.color }}>{fmt(dollars)}</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                      <div style={{
                        height: "100%",
                        width: `${s.pct * 100}%`,
                        background: `linear-gradient(90deg, ${s.color}80, ${s.color})`,
                        borderRadius: 4,
                        boxShadow: `0 0 10px ${s.glow}`,
                        transition: "width 0.5s cubic-bezier(0.34,1.56,0.64,1)",
                      }} />
                    </div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>
                      {fmt(dollars / 12)}/month
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Tax Future Simulator ── */}
        <div style={{
          ...glassCard,
          padding: "32px",
          marginBottom: 20,
          border: "1px solid rgba(245,158,11,0.25)",
          boxShadow: "0 0 40px rgba(245,158,11,0.08)",
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.4s",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <TrendingUp size={16} color="#f59e0b" />
            <span style={{ fontSize: 12, fontWeight: 700, color: "#f59e0b", textTransform: "uppercase", letterSpacing: 1.5 }}>
              Tax Future Simulator
            </span>
          </div>
          <div style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>
            What if next year's budget increases? Drag to simulate the impact on your bill.
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: "#94a3b8" }}>Budget Increase</span>
                <span style={{
                  fontSize: 20, fontWeight: 900,
                  color: budgetIncrease === 0 ? "#475569" : "#f59e0b",
                }}>
                  +{budgetIncrease}%
                </span>
              </div>
              <div style={{ padding: "12px 0" }}>
                <style>{`
                  .sim-slider { -webkit-appearance:none; appearance:none; width:100%; height:8px; background:transparent; outline:none; cursor:pointer; }
                  .sim-slider::-webkit-slider-runnable-track { height:8px; border-radius:4px; background:linear-gradient(to right,#f59e0b 0%,#f59e0b ${budgetIncrease * 10}%,#1f2937 ${budgetIncrease * 10}%,#1f2937 100%); box-shadow:0 0 10px rgba(245,158,11,0.3); }
                  .sim-slider::-webkit-slider-thumb { -webkit-appearance:none; width:24px; height:24px; border-radius:50%; background:radial-gradient(circle at 40% 35%,#fcd34d,#f59e0b); border:3px solid #451a03; box-shadow:0 0 16px rgba(245,158,11,0.8); cursor:grab; }
                  .sim-slider::-webkit-slider-thumb:active { cursor:grabbing; transform:scale(1.2); }
                `}</style>
                <input
                  type="range" className="sim-slider"
                  min={0} max={10} step={0.5}
                  value={budgetIncrease}
                  onChange={(e) => setBudgetIncrease(Number(e.target.value))}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#475569" }}>
                <span>No Change</span><span>+10%</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{
                background: "rgba(245,158,11,0.08)", borderRadius: 12,
                border: "1px solid rgba(245,158,11,0.2)", padding: "16px",
                textAlign: "center",
              }}>
                <div style={{ fontSize: 11, color: "#78350f", marginBottom: 6 }}>Extra Per Year</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#f59e0b" }}>
                  +{fmt(extraDollar)}
                </div>
              </div>
              <div style={{
                background: "rgba(245,158,11,0.05)", borderRadius: 12,
                border: "1px solid rgba(245,158,11,0.15)", padding: "16px",
                textAlign: "center",
              }}>
                <div style={{ fontSize: 11, color: "#78350f", marginBottom: 6 }}>Extra Per Month</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#fcd34d" }}>
                  +{fmt(extraDollar / 12)}
                </div>
              </div>
              <div style={{
                gridColumn: "1/-1",
                background: "rgba(245,158,11,0.05)", borderRadius: 12,
                border: "1px solid rgba(245,158,11,0.15)", padding: "14px",
                textAlign: "center",
              }}>
                <div style={{ fontSize: 11, color: "#78350f", marginBottom: 4 }}>New Annual Total</div>
                <div style={{ fontSize: 26, fontWeight: 900, color: budgetIncrease > 0 ? "#f59e0b" : "#475569" }}>
                  {fmt(annualTax)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Impact Cards ── */}
        <div style={{
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.5s",
        }}>
          <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 16 }}>
            What Your Taxes Buy
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
            {IMPACT_CARDS.map((card, i) => (
              <div
                key={card.title}
                onMouseEnter={() => setHoverCard(i)}
                onMouseLeave={() => setHoverCard(null)}
                style={{
                  ...glassCard,
                  padding: "20px 16px",
                  borderColor: hoverCard === i ? `${card.color}50` : "rgba(255,255,255,0.08)",
                  boxShadow: hoverCard === i ? `0 0 30px ${card.glow}, 0 20px 40px rgba(0,0,0,0.3)` : "none",
                  transform: hoverCard === i ? "translateY(-6px) scale(1.02)" : "translateY(0) scale(1)",
                  transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                  cursor: "default",
                }}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: `${card.color}15`,
                  border: `1px solid ${card.color}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 14,
                  transition: "all 0.3s",
                  boxShadow: hoverCard === i ? `0 0 16px ${card.glow}` : "none",
                }}>
                  <card.icon size={20} color={card.color} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#f1f5f9", marginBottom: 10 }}>{card.title}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {card.items.map((item) => (
                    <div key={item} style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                      <div style={{ width: 4, height: 4, borderRadius: "50%", background: card.color, marginTop: 5, flexShrink: 0 }} />
                      <span style={{ fontSize: 11, color: "#64748b", lineHeight: 1.4 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Data Note ── */}
        <div style={{
          ...glassCard,
          padding: "16px 20px", marginBottom: 20,
          display: "flex", alignItems: "center", gap: 10,
          opacity: loaded ? 1 : 0,
          transition: "all 0.7s 0.6s",
        }}>
          <Info size={14} color="#475569" style={{ flexShrink: 0 }} />
          <p style={{ fontSize: 12, color: "#475569", margin: 0, lineHeight: 1.6 }}>
            <strong style={{ color: "#64748b" }}>Data Sources:</strong> Distribution percentages derived from 2025–26 Fair Lawn Board of Education and Borough budget documents. Effective rate (3.45%) is an approximation for illustrative purposes. Actual tax bills vary by assessment, exemptions, and abatements. This tool is for educational transparency only.
          </p>
        </div>

        {/* ── About the Project ── */}
        <div style={{
          ...glassCard,
          padding: "0",
          border: "1px solid rgba(100,116,139,0.25)",
          boxShadow: "0 0 60px rgba(30,41,59,0.6), 0 2px 0 rgba(255,255,255,0.04) inset",
          overflow: "hidden",
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.65s",
        }}>

          {/* ── Subtle top rule ── */}
          <div style={{
            height: 1,
            background: "linear-gradient(90deg, transparent 0%, rgba(148,163,184,0.3) 30%, rgba(148,163,184,0.3) 70%, transparent 100%)",
          }} />

          {/* ── Card header label ── */}
          <div style={{ padding: "28px 36px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#475569",
              }} />
              <span style={{
                fontSize: 11, fontWeight: 700, letterSpacing: 2,
                color: "#475569", textTransform: "uppercase",
              }}>
                About the Project
              </span>
            </div>
          </div>

          {/* ── Main body: photo + bio ── */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "160px 1fr",
            gap: "0 36px",
            padding: "0 36px 32px",
            alignItems: "flex-start",
          }}>

            {/* Photo column */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{
                width: 128, height: 128, borderRadius: 16, overflow: "hidden",
                border: "2px solid rgba(100,116,139,0.3)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
                flexShrink: 0,
              }}>
                <img
                  src={`data:image/jpeg;base64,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`}
                  alt="Project Creator"
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
                />
              </div>
              {/* Name plate */}
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#cbd5e1" }}>FLHS · Class of 2026</div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: 3, lineHeight: 1.5 }}>
                  Finance Intern · Village of Ridgewood<br/>
                  Legislative Intern · NJ State Assembly
                </div>
              </div>
            </div>

            {/* Bio column */}
            <div>
              <h2 style={{
                fontSize: "clamp(18px, 2.5vw, 22px)", fontWeight: 800,
                color: "#e2e8f0", margin: "0 0 6px",
                letterSpacing: "-0.3px",
              }}>
                Why I Built This
              </h2>
              <div style={{ width: 40, height: 2, background: "rgba(100,116,139,0.5)", marginBottom: 16, borderRadius: 1 }} />

              <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.8, margin: "0 0 20px" }}>
                I grew up in Fair Lawn and am currently a senior at FLHS. After spending time as a Finance Intern for the
                Village of Ridgewood and a Legislative Intern in the NJ State Assembly, I realized how difficult it is for the
                average resident to parse 100+ page budget documents.{" "}
                <span style={{ color: "#94a3b8" }}>
                  I built this tool to simplify that data and give my neighbors a clearer picture of where our taxes go.
                </span>
              </p>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
                <a
                  href="https://www.fairlawnnj.org/budget"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 7,
                    padding: "10px 18px", borderRadius: 10,
                    background: "rgba(100,116,139,0.12)",
                    border: "1px solid rgba(100,116,139,0.25)",
                    color: "#94a3b8", fontSize: 13, fontWeight: 700,
                    textDecoration: "none",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(100,116,139,0.2)";
                    e.currentTarget.style.borderColor = "rgba(148,163,184,0.4)";
                    e.currentTarget.style.color = "#cbd5e1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(100,116,139,0.12)";
                    e.currentTarget.style.borderColor = "rgba(100,116,139,0.25)";
                    e.currentTarget.style.color = "#94a3b8";
                  }}
                >
                  <BookOpen size={14} />
                  View the Raw Budget PDFs
                </a>

                <a
                  href="mailto:feedback@fairlawntaxproject.com"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 7,
                    padding: "10px 18px", borderRadius: 10,
                    background: "rgba(59,130,246,0.08)",
                    border: "1px solid rgba(59,130,246,0.2)",
                    color: "#60a5fa", fontSize: 13, fontWeight: 700,
                    textDecoration: "none",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(59,130,246,0.14)";
                    e.currentTarget.style.borderColor = "rgba(59,130,246,0.35)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(59,130,246,0.08)";
                    e.currentTarget.style.borderColor = "rgba(59,130,246,0.2)";
                  }}
                >
                  <ExternalLink size={14} />
                  Feedback &amp; Suggestions
                </a>
              </div>

              {/* Disclaimer */}
              <div style={{
                padding: "12px 16px",
                background: "rgba(15,23,42,0.5)",
                borderRadius: 10,
                border: "1px solid rgba(51,65,85,0.5)",
                borderLeft: "3px solid rgba(100,116,139,0.5)",
              }}>
                <p style={{ fontSize: 12, color: "#475569", margin: 0, lineHeight: 1.7 }}>
                  <strong style={{ color: "#64748b" }}>Non-Partisan Disclaimer:</strong>{" "}
                  This is a non-partisan, independent project created for educational purposes.
                  It is not affiliated with the Borough of Fair Lawn or the Board of Education.
                </p>
              </div>
            </div>
          </div>

          {/* ── Quote footer ── */}
          <div style={{
            borderTop: "1px solid rgba(30,41,59,0.8)",
            padding: "20px 36px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            flexWrap: "wrap", gap: 12,
            background: "rgba(0,0,0,0.2)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 2, height: 28, borderRadius: 1,
                background: "linear-gradient(to bottom, #334155, transparent)",
              }} />
              <p style={{
                fontSize: 13, fontStyle: "italic", color: "#475569",
                margin: 0, letterSpacing: "0.01em",
              }}>
                "A well-informed community is a stronger community."
              </p>
            </div>
            <div style={{ fontSize: 11, color: "#1e293b", letterSpacing: 1.5, textTransform: "uppercase" }}>
              Fair Lawn Tax Transparency Project · {new Date().getFullYear()}
            </div>
          </div>
        </div>
      </div>

      {/* ── Global Styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(59,130,246,0.3); }
          50%       { box-shadow: 0 0 40px rgba(59,130,246,0.7); }
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #09090b; }
        ::-webkit-scrollbar-thumb { background: rgba(59,130,246,0.3); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(59,130,246,0.5); }
      `}</style>
    </div>
  );
}
