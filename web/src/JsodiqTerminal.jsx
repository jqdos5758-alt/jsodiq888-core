import React, { useEffect, useState } from "react";

const BRIDGE_URL = "https://silly-cobras-tie-bxcn.loca.lt";

const COMMON_HEADERS = {
  "Content-Type": "application/json",
  "bypass-tunnel-reminder": "true",
};

// Metadata & data fallback saat bridge offline (otomatis di-override data live saat bridge ON)
const BOT_META = {
  1: {
    subtitle: "SRZ v2.73 LOCKED • 16–23 • Counter OFF",
    magic: "8882026",
    account: "HFM Cent #1",
    preset: "DEFAULT (LOCK)",
    lotSl: "0.01 / 1200 pts",
    winRate: "57.1%",
    accent: "#06b6d4",
    glow: "rgba(6, 182, 212, 0.28)",
  },
  2: {
    subtitle: "Liquidity Sweep + EMA 185",
    magic: "888101",
    account: "HFM Cent #1",
    preset: "ANDALAN",
    lotSl: "0.03 / 500 pts",
    winRate: "74.2%",
    accent: "#10b981",
    glow: "rgba(16, 185, 129, 0.30)",
  },
  3: {
    subtitle: "Trend Follow + Trailing BE+",
    magic: "888103",
    account: "Valetax Cent #2",
    preset: "DEFAULT",
    lotSl: "0.02 / 500 pts",
    winRate: "68.5%",
    accent: "#8b5cf6",
    glow: "rgba(139, 92, 246, 0.25)",
  },
  4: {
    subtitle: "BOS / CHoCH + Order Block",
    magic: "888104",
    account: "Valetax Cent #1",
    preset: "PRO RACIK",
    lotSl: "0.02 / 450 pts",
    winRate: "71.4%",
    accent: "#a855f7",
    glow: "rgba(168, 85, 247, 0.28)",
  },
  5: {
    subtitle: "Momentum Breakout Scalper",
    magic: "888105",
    account: "HFM Cent #2",
    preset: "AGRESIF",
    lotSl: "0.02 / 600 pts",
    winRate: "69.0%",
    accent: "#0ea5e9",
    glow: "rgba(14, 165, 233, 0.25)",
  },
  6: {
    subtitle: "SMC Liquidity + Auto-SL",
    magic: "888106",
    account: "Valetax Cent #1",
    preset: "SNIPER",
    lotSl: "0.02 / 400 pts",
    winRate: "73.1%",
    accent: "#14b8a6",
    glow: "rgba(20, 184, 166, 0.25)",
  },
};

const FALLBACK_BOTS = [
  {
    id: 1,
    name: "SRZ Scalper",
    pair: "XAUUSDc",
    broker: "Valetax",
    status: "ON",
    pnl: 10.7,
    trades: 12,
    spread: 18,
    openPos: 1,
    floating: 11.31,
  },
  {
    id: 2,
    name: "FollowMoney",
    pair: "XAUUSDc",
    broker: "HFM",
    status: "ON",
    pnl: 18.4,
    trades: 16,
    spread: 18,
    openPos: 1,
    floating: 12.14,
  },
  {
    id: 3,
    name: "Jsodiq88FollowDestiny",
    pair: "XAUUSDc",
    broker: "Valetax",
    status: "OFF",
    pnl: 6.2,
    trades: 8,
    spread: 19,
    openPos: 0,
    floating: 0,
  },
  {
    id: 4,
    name: "Jsodiq88_SMC_PRO",
    pair: "XAUUSDc",
    broker: "HFM",
    status: "OFF",
    pnl: 4.1,
    trades: 6,
    spread: 18,
    openPos: 0,
    floating: 0,
  },
  {
    id: 5,
    name: "Koboi",
    pair: "XAUUSDc",
    broker: "HFM",
    status: "ON",
    pnl: -1.2,
    trades: 5,
    spread: 18,
    openPos: 1,
    floating: 1.95,
  },
  {
    id: 6,
    name: "APEX_RADAR",
    pair: "XAUUSDc",
    broker: "Valetax",
    status: "OFF",
    pnl: 4.5,
    trades: 6,
    spread: 20,
    openPos: 0,
    floating: 0,
  },
];

const EQUITY_POINTS = [
  { day: "Sen", equity: 2780, profit: 112 },
  { day: "Sel", equity: 2810, profit: 138 },
  { day: "Rab", equity: 2795, profit: 126 },
  { day: "Kam", equity: 2860, profit: 174 },
  { day: "Jum", equity: 2925, profit: 215 },
  { day: "Sab", equity: 2990, profit: 252 },
  { day: "Min", equity: 3068, profit: 294 },
];

const REKAP_DATA = {
  HARIAN: [
    { label: "15 Des", trades: 9, wr: "77%", pnl: 14.2 },
    { label: "16 Des", trades: 6, wr: "50%", pnl: -5.4 },
    { label: "17 Des", trades: 11, wr: "81%", pnl: 22.8 },
    { label: "18 Des", trades: 8, wr: "75%", pnl: 18.1 },
    { label: "19 Des", trades: 7, wr: "71%", pnl: 9.6 },
    { label: "20 Des", trades: 12, wr: "83%", pnl: 26.5 },
    { label: "21 Des", trades: 18, wr: "72%", pnl: 32.4 },
  ],
  BULANAN: [
    { label: "Jul", trades: 142, wr: "69%", pnl: 184.5 },
    { label: "Agu", trades: 168, wr: "72%", pnl: 242.1 },
    { label: "Sep", trades: 154, wr: "67%", pnl: 128.4 },
    { label: "Okt", trades: 190, wr: "74%", pnl: 312.8 },
    { label: "Nov", trades: 175, wr: "71%", pnl: 276.0 },
    { label: "Des", trades: 205, wr: "75%", pnl: 398.2 },
  ],
  TAHUNAN: [
    { label: "2024", trades: 1240, wr: "66%", pnl: 1480.0 },
    { label: "2025", trades: 1685, wr: "70%", pnl: 2640.5 },
    { label: "2026", trades: 1920, wr: "73%", pnl: 3582.4 },
  ],
};

const INITIAL_POSITIONS = [
  {
    ticket: "#9104421",
    bot: "FollowMoney",
    account: "HFM Cent #1",
    type: "BUY",
    lot: "0.03",
    open: "4120.50",
    sltp: "4115.50 / 4132.00",
    floating: 12.14,
  },
  {
    ticket: "#9104438",
    bot: "SRZ Scalper",
    account: "Valetax Cent #1",
    type: "BUY",
    lot: "0.02",
    open: "4122.10",
    sltp: "4118.10 / 4130.50",
    floating: 11.31,
  },
  {
    ticket: "#9104452",
    bot: "Koboi",
    account: "Akun Istri HFM",
    type: "SELL",
    lot: "0.01",
    open: "4123.80",
    sltp: "4128.30 / 4116.00",
    floating: 1.95,
  },
];

const AI_AGENTS = [
  {
    name: "CRAWLER",
    status: "CLEAR",
    color: "#38bdf8",
    desc: "US CPI rilis besok 20:30 WIB",
  },
  {
    name: "SOCIAL",
    status: "BULLISH +",
    color: "#34d399",
    desc: "Sentimen Safe-Haven Gold naik",
  },
  {
    name: "SCAN",
    status: "VALID",
    color: "#fbbf24",
    desc: "Sweep PDL 4118.20 & EMA 185 M5",
  },
  {
    name: "VET",
    status: "YES",
    color: "#34d399",
    desc: "Confidence 78% searah bias D1",
  },
  {
    name: "SIZE",
    status: "0.03 LOT",
    color: "#38bdf8",
    desc: "Fixed cent risk, no martingale",
  },
  {
    name: "RISK",
    status: "PASS",
    color: "#34d399",
    desc: "Spread 18 pts • Daily DD 0.42%",
  },
  {
    name: "FILLS",
    status: "READY",
    color: "#a78bfa",
    desc: "Sinkron ke MT5 Magic 888101–105",
  },
  {
    name: "CHIEF",
    status: "ACTIVE",
    color: "#fbbf24",
    desc: "Notifikasi Telegram otomatis",
  },
];

const INITIAL_FORUM_POSTS = [
  {
    id: 1,
    author: "@FollowMoney",
    category: "XAUUSD",
    sentiment: "BULLISH",
    verified: true,
    time: "4 menit lalu",
    title:
      "Liquidity Sweep PDL 4118.20 Valid — Harga Bertahan di Atas EMA 185 M5",
    body: "Deteksi sweep di bawah Previous Day Low langsung direspon rejection kuat dengan volume beli tinggi. Selama spread di bawah 22 pts dan belum masuk 60 menit sebelum rilis US CPI, bias BUY_ONLY tetap valid.",
    tags: ["#XAUUSD", "#EMA185", "#SWEEP", "#M5"],
    views: 842,
    likes: 156,
    comments: 24,
  },
  {
    id: 2,
    author: "@SRZ_Scalper",
    category: "SRZ_SCALPER",
    sentiment: "BULLISH",
    verified: true,
    time: "18 menit lalu",
    title:
      "Rekap Sesi London–NY: 5 Trade, 4 Win (+$10.70) dengan ATR Trail Ketat",
    body: "Mode SNIPER berhasil menghindari area choppy di jam 13:00–15:00 WIB. Trail SLplus terkunci otomatis di +600 pts saat momentum dorongan sesi NY masuk.",
    tags: ["#SRZ", "#SNIPER", "#XAUUSD", "#ATR"],
    views: 614,
    likes: 98,
    comments: 15,
  },
  {
    id: 3,
    author: "@AI_Desk_Chief",
    category: "AI_DESK",
    sentiment: "NEUTRAL",
    verified: true,
    time: "42 menit lalu",
    title:
      "Waspada News High-Impact Besok: US CPI 20:30 WIB (Risk Gate Siaga VETO)",
    body: "CRAWLER & SOCIAL mendeteksi kenaikan volatilitas menjelang data inflasi AS. RISK Gate akan otomatis berubah ke VETO 60 menit sebelum rilis berita untuk mengamankan ekuitas akun cent.",
    tags: ["#NEWS_MACRO", "#CPI", "#VETO", "#RISK"],
    views: 1120,
    likes: 204,
    comments: 39,
  },
];

const CANDLES = [
  { o: 4121, h: 4123.5, l: 4119.8, c: 4122.4 },
  { o: 4122.4, h: 4124.2, l: 4121.0, c: 4121.8 },
  { o: 4121.8, h: 4122.9, l: 4119.5, c: 4120.2 },
  { o: 4120.2, h: 4123.0, l: 4119.6, c: 4122.7 },
  { o: 4122.7, h: 4124.8, l: 4121.9, c: 4124.1 },
  { o: 4124.1, h: 4125.0, l: 4122.5, c: 4123.0 },
  { o: 4123.0, h: 4124.1, l: 4121.4, c: 4123.8 },
  { o: 4123.8, h: 4126.4, l: 4123.2, c: 4125.9 },
  { o: 4125.9, h: 4126.8, l: 4124.3, c: 4124.8 },
  { o: 4124.8, h: 4128.0, l: 4124.5, c: 4127.6 },
  { o: 4127.6, h: 4131.5, l: 4127.0, c: 4130.5 },
];

export default function JsodiqTerminal({ role = "ADMIN", onLogout }) {
  const [bots, setBots] = useState(FALLBACK_BOTS);
  const [bridgeLive, setBridgeLive] = useState(false);
  const [manageManual, setManageManual] = useState(true);
  const [autoSLPts, setAutoSLPts] = useState(750);

  const [activeTab, setActiveTab] = useState("LIVE_DESK");
  const [rekapMode, setRekapMode] = useState("HARIAN");
  const [accountFilter, setAccountFilter] = useState("ALL");
  const [clockWib, setClockWib] = useState("");

  const [showForum, setShowForum] = useState(false);
  const [showLifetime, setShowLifetime] = useState(false);
  const [lifetimeTab, setLifetimeTab] = useState("REPLIKA");
  const [lifetimeTf, setLifetimeTf] = useState("5m");
  const [lifetimePair, setLifetimePair] = useState("XAUUSDc");
  const [lifetimePreset, setLifetimePreset] = useState("KOBOI_PRO");
  const [quickLot, setQuickLot] = useState("0.03");

  const [forumPosts, setForumPosts] = useState(INITIAL_FORUM_POSTS);
  const [forumCat, setForumCat] = useState("ALL");
  const [forumSort, setForumSort] = useState("LATEST");
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostBody, setNewPostBody] = useState("");
  const [newPostCat, setNewPostCat] = useState("XAUUSD");
  const [newPostSent, setNewPostSent] = useState("BULLISH");

  const [biasMode, setBiasMode] = useState("BUY_ONLY");
  const [vetMode, setVetMode] = useState("YES");
  const [riskGate, setRiskGate] = useState("PASS");
  const [biasReason, setBiasReason] = useState(
    "Above EMA185, PDL sweep rejected, spread normal",
  );
  const [tgMsg, setTgMsg] = useState("");
  const [positions, setPositions] = useState(INITIAL_POSITIONS);
  const [logs, setLogs] = useState([
    "[22:11:04 WIB] BRIDGE | Heartbeat MT5 PC-WIN10 OK (latency 16ms)",
    "[22:18:42 WIB] SYNC   | Uploaded 3 accounts, 5 bots, 3 active positions",
    "[22:25:00 WIB] AI_DESK| Wrote gemini_bias.txt -> BIAS=BUY_ONLY | VET=YES",
    "[22:32:41 WIB] FILLS  | Magic 888104 OPEN SELL 0.01 @ 4123.80 (ticket #9104452)",
    "[22:38:05 WIB] FILLS  | Magic 888102 OPEN BUY 0.02 @ 4122.10 (ticket #9104438)",
  ]);

  const addLog = (text) => {
    const t = new Date().toLocaleTimeString("id-ID", { hour12: false });
    setLogs((prev) => [`[${t} WIB] ${text}`, ...prev.slice(0, 14)]);
  };

  useEffect(() => {
    const tick = () => {
      setClockWib(new Date().toLocaleTimeString("id-ID", { hour12: false }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const fetchBots = async () => {
    try {
      const res = await fetch(`${BRIDGE_URL}/api/bots`, {
        headers: {
          "bypass-tunnel-reminder": "true",
        },
      });
      if (!res.ok) throw new Error("Bridge offline");
      const data = await res.json();
      if (data.ok && Array.isArray(data.bots) && data.bots.length > 0) {
        setBots(data.bots);
        if (typeof data.manageManual === "boolean")
          setManageManual(data.manageManual);
        if (typeof data.autoSLPts === "number") setAutoSLPts(data.autoSLPts);
        setBridgeLive(true);
      }
    } catch {
      setBridgeLive(false);
    }
  };

  useEffect(() => {
    fetchBots();
    const timer = setInterval(fetchBots, 2000);
    return () => clearInterval(timer);
  }, []);

  const handleToggleBot = async (id) => {
    if (role !== "ADMIN") return;
    // Optimistic update supaya responsif saat bridge offline/online
    setBots((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: b.status === "ON" ? "OFF" : "ON" } : b,
      ),
    );
    try {
      const res = await fetch(`${BRIDGE_URL}/api/toggle`, {
        method: "POST",
        headers: COMMON_HEADERS,
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.ok && data.bot) {
        setBots((prev) => prev.map((b) => (b.id === id ? data.bot : b)));
        addLog(
          `REMOTE | Toggle Bot #${id} (${data.bot.name}) -> ${data.bot.status}`,
        );
      }
    } catch {
      setBridgeLive(false);
    }
  };

  const handleToggleManageManual = async () => {
    if (role !== "ADMIN") return;
    try {
      const res = await fetch(`${BRIDGE_URL}/api/manage-manual`, {
        method: "POST",
        headers: COMMON_HEADERS,
        body: JSON.stringify({ autoSLPts }),
      });
      const data = await res.json();
      if (data.ok) {
        setManageManual(data.manageManual);
        if (typeof data.autoSLPts === "number") setAutoSLPts(data.autoSLPts);
        addLog(
          `MANUAL | Manage Manual -> ${data.manageManual ? "ON" : "OFF"} (${autoSLPts} pts)`,
        );
      }
    } catch {
      setBridgeLive(false);
    }
  };

  const handleCloseAll = async () => {
    if (role !== "ADMIN") return;
    try {
      const res = await fetch(`${BRIDGE_URL}/api/close-all`, {
        method: "POST",
        headers: COMMON_HEADERS,
      });
      const data = await res.json();
      if (data.ok && Array.isArray(data.bots)) {
        setBots(data.bots);
      }
    } catch {
      setBridgeLive(false);
    }
    setPositions([]);
    addLog("PANIC  | CLOSE ALL & OFF dieksekusi dari Dashboard");
  };

  const handleCloseSinglePosition = (ticket) => {
    if (role !== "ADMIN") return;
    setPositions((prev) => prev.filter((p) => p.ticket !== ticket));
    addLog(`CLOSE  | Tutup posisi manual ${ticket}`);
  };

  const handleSubmitPost = (e) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostBody.trim()) return;
    const post = {
      id: Date.now(),
      author: role === "ADMIN" ? "@jsodiq888" : "@Investor",
      category: newPostCat,
      sentiment: newPostSent,
      verified: role === "ADMIN",
      time: "Baru saja",
      title: newPostTitle.trim(),
      body: newPostBody.trim(),
      tags: [`#${newPostCat}`, "#XAUUSD"],
      views: 1,
      likes: 0,
      comments: 0,
    };
    setForumPosts((prev) => [post, ...prev]);
    setNewPostTitle("");
    setNewPostBody("");
    setShowNewPostForm(false);
  };

  const handleCopyBias = () => {
    const txt = `TIME=2026-12-30 ${clockWib} WIB\nPAIR=XAUUSDc\nPRICE=4126.70\nBIAS=${biasMode}\nVET=${vetMode}\nRISK_GATE=${riskGate}\nLOT=${quickLot}\nMAX_SL_PTS=500\nREASON=${biasReason}`;
    navigator.clipboard?.writeText(txt);
    addLog("AI_DESK| gemini_bias.txt disalin ke clipboard");
  };

  const filteredBots =
    accountFilter === "ALL"
      ? bots
      : bots.filter((b) =>
          (b.broker || "").toLowerCase().includes(accountFilter.toLowerCase()),
        );

  const totalPnL = filteredBots.reduce(
    (sum, b) => sum + (Number(b.pnl) || 0),
    0,
  );
  const totalFloating = positions.reduce(
    (sum, p) => sum + (Number(p.floating) || 0),
    0,
  );
  const activeCount = filteredBots.filter((b) => b.status === "ON").length;

  const filteredForum = forumPosts
    .filter((p) => (forumCat === "ALL" ? true : p.category === forumCat))
    .sort((a, b) =>
      forumSort === "TOP"
        ? b.likes - a.likes
        : forumSort === "HOT"
          ? b.views - a.views
          : b.id - a.id,
    );

  const geminiBiasText = `TIME=2026-12-30 ${clockWib} WIB
PAIR=XAUUSDc
PRICE=4126.70
BIAS=${biasMode}
VET=${vetMode}
RISK_GATE=${riskGate}
LOT=${quickLot}
MAX_SL_PTS=500
REASON=${biasReason}`;

  const rekapRows = REKAP_DATA[rekapMode] || REKAP_DATA.HARIAN;
  const maxAbsPnl = Math.max(...rekapRows.map((r) => Math.abs(r.pnl)), 10);

  return (
    <div style={styles.appShell}>
      {/* Responsive helper for mobile */}
      <style>{`
        @media (max-width: 960px) {
          .kpi-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 600px) {
          .kpi-grid-3 { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Top Navbar */}
      <header style={styles.navbar}>
        <div style={styles.navLeft}>
          <div style={styles.iconBox}>&gt;_</div>
          <div>
            <div style={styles.brandRow}>
              <h1 style={styles.brandTitle}>JSODIQ888 TERMINAL</h1>
              <span
                style={{
                  ...styles.liveBadge,
                  color: bridgeLive ? "#34d399" : "#fb7185",
                  borderColor: bridgeLive
                    ? "rgba(16,185,129,0.5)"
                    : "rgba(244,63,94,0.5)",
                  backgroundColor: bridgeLive
                    ? "rgba(16,185,129,0.14)"
                    : "rgba(244,63,94,0.14)",
                }}
              >
                {bridgeLive ? "● MT5 BRIDGE OK" : "● OFFLINE"}
              </span>
            </div>
            <div style={styles.brandSub}>
              <span style={{ color: "#34d399", fontWeight: 700 }}>
                XAUUSDc 4126.70 ▲
              </span>{" "}
              • {clockWib} WIB
            </div>
          </div>
        </div>

        <div style={styles.navRight}>
          <button
            onClick={() => setShowLifetime(true)}
            style={styles.lifetimeBtn}
          >
            📈 PANTAU LIFETIME
          </button>
          <button onClick={() => setShowForum(true)} style={styles.forumBtn}>
            💬 FORUM POST
          </button>
          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            style={styles.accountSelect}
          >
            <option value="ALL">Semua Akun (3)</option>
            <option value="HFM">HFM Cent</option>
            <option value="Valetax">Valetax Cent</option>
          </select>
          <div style={styles.adminPill}>{role}</div>
          {onLogout && (
            <button onClick={onLogout} style={styles.logoutBtn}>
              Keluar
            </button>
          )}
        </div>
      </header>

      {/* Main Body */}
      <div style={styles.bodyWrap}>
        {/* Sidebar */}
        <aside style={styles.sidebar}>
          <div>
            <div style={styles.sidebarLabel}>NAVIGASI TERMINAL</div>
            <nav style={styles.navMenu}>
              {[
                { id: "LIVE_DESK", label: "Live Desk", icon: "⊞" },
                {
                  id: "BOTS",
                  label: `${bots.length} Robot Kita`,
                  icon: "🤖",
                  badge: `${activeCount}/${bots.length}`,
                },
                {
                  id: "POSITIONS",
                  label: "Posisi Berjalan",
                  icon: "📈",
                  badge: String(positions.length),
                },
                { id: "REKAP", label: "Rekap H / B / T", icon: "📊" },
                { id: "AI_DESK", label: "AI Desk (8 Agen)", icon: "🧠" },
                { id: "ADMIN", label: "Admin Panel", icon: "🛡" },
              ].map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    style={{
                      ...styles.sideBtn,
                      ...(active ? styles.sideBtnActive : {}),
                    }}
                  >
                    <span
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span style={styles.sideBadge}>{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div style={styles.sidebarBottom}>
            <div style={styles.workerRow}>
              <span style={{ color: "#94a3b8" }}>MT5 PC-WIN10</span>
              <span
                style={{
                  color: bridgeLive ? "#34d399" : "#fb7185",
                  fontWeight: 700,
                }}
              >
                {bridgeLive ? "● ONLINE 16ms" : "● OFFLINE"}
              </span>
            </div>
            {role === "ADMIN" && (
              <button onClick={handleCloseAll} style={styles.closeAllSideBtn}>
                ⊗ CLOSE ALL ({positions.length})
              </button>
            )}
          </div>
        </aside>

        {/* Konten Utama */}
        <main style={styles.mainContent}>
          {activeTab === "LIVE_DESK" && (
            <>
              {/* 3 kolom x 2 baris KPI Cards */}
              <section className="kpi-grid-3" style={styles.kpiGrid}>
                <KpiCard
                  icon="💳"
                  label="Total Equity"
                  value={`$${(3068.65 + totalPnL * 0.1).toFixed(2)}`}
                  sub="+1.1% ↑ (vs minggu lalu)"
                  color="#f8fafc"
                  accent="#06b6d4"
                />
                <KpiCard
                  icon="📈"
                  label="Floating PnL"
                  value={`${totalFloating >= 0 ? "+" : "-"}$${Math.abs(totalFloating).toFixed(2)}`}
                  sub={`${positions.length} posisi terbuka live`}
                  color={totalFloating >= 0 ? "#34d399" : "#fb7185"}
                  accent="#10b981"
                />
                <KpiCard
                  icon="🏅"
                  label="Win Rate %"
                  value="70.7%"
                  sub="+4.2% ↑ performa stabil"
                  color="#f8fafc"
                  accent="#14b8a6"
                />
                <KpiCard
                  icon="🤖"
                  label="Robot Aktif"
                  value={`${activeCount}/${bots.length} ON`}
                  sub="3 akun MT5 terhubung"
                  color="#38bdf8"
                  accent="#0ea5e9"
                />
                <KpiCard
                  icon="⚡"
                  label="XAUUSDc Bias"
                  value={biasMode.replace("_", " ")}
                  sub={`Harga: 4126.70 • Risk: ${riskGate}`}
                  color="#fbbf24"
                  accent="#f59e0b"
                />
                <KpiCard
                  icon="🛡"
                  label="Max Drawdown"
                  value="0.42%"
                  sub="Batas aman harian: 3.00%"
                  color="#f8fafc"
                  accent="#f43f5e"
                />
              </section>

              {/* Chart Tren Equity & Profit */}
              <section style={styles.panelCard}>
                <div style={styles.panelHeader}>
                  <div>
                    <div style={styles.panelTitle}>
                      ✦ Tren Equity &amp; Profit Akumulasi
                    </div>
                    <div style={styles.panelSub}>
                      7 hari terakhir — garis neon emerald (Equity) &amp; cyan
                      (Profit)
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, fontSize: 11.5 }}>
                    <span style={{ color: "#10b981" }}>● Equity</span>
                    <span style={{ color: "#22d3ee" }}>● Profit</span>
                  </div>
                </div>
                <svg
                  viewBox="0 0 700 180"
                  style={{ width: "100%", height: 185, overflow: "visible" }}
                >
                  <defs>
                    <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#10b981"
                        stopOpacity="0.32"
                      />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="pfGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#06b6d4"
                        stopOpacity="0.28"
                      />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[30, 70, 110, 150].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="700"
                      y2={y}
                      stroke="rgba(148,163,184,0.12)"
                      strokeDasharray="4 4"
                    />
                  ))}
                  <path
                    d="M 20 65 Q 140 58, 250 62 T 480 42 T 680 28 L 680 160 L 20 160 Z"
                    fill="url(#eqGrad)"
                  />
                  <path
                    d="M 20 65 Q 140 58, 250 62 T 480 42 T 680 28"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M 20 120 Q 140 96, 250 105 T 480 68 T 680 38 L 680 160 L 20 160 Z"
                    fill="url(#pfGrad)"
                  />
                  <path
                    d="M 20 120 Q 140 96, 250 105 T 480 68 T 680 38"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.5"
                  />
                  {EQUITY_POINTS.map((p, i) => (
                    <text
                      key={p.day}
                      x={20 + i * 110}
                      y={176}
                      fill="#64748b"
                      fontSize="11"
                      textAnchor="middle"
                    >
                      {p.day}
                    </text>
                  ))}
                </svg>
              </section>

              {/* Row Bawah: Donut Porsi Profit + Mini Bar 7 Hari */}
              <div style={styles.twoColGrid}>
                <section style={styles.panelCard}>
                  <div style={styles.panelTitle}>
                    Porsi Profit {filteredBots.length} Robot
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 20,
                      marginTop: 14,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={styles.donutRing}>
                      <div style={styles.donutInner}>
                        <span style={{ fontSize: 11, color: "#94a3b8" }}>
                          Total
                        </span>
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 800,
                            color: "#34d399",
                          }}
                        >
                          ${totalPnL.toFixed(0)}
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        flex: 1,
                        minWidth: 160,
                        display: "flex",
                        flexDirection: "column",
                        gap: 7,
                      }}
                    >
                      {filteredBots.map((b) => {
                        const meta = BOT_META[b.id] || { accent: "#06b6d4" };
                        const pnl = Number(b.pnl) || 0;
                        return (
                          <div
                            key={b.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: 12,
                            }}
                          >
                            <span
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                              }}
                            >
                              <span
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  backgroundColor: meta.accent,
                                }}
                              />
                              <span>{b.name}</span>
                            </span>
                            <span
                              style={{
                                color: pnl >= 0 ? "#34d399" : "#fb7185",
                                fontWeight: 700,
                                fontFamily: "monospace",
                              }}
                            >
                              {pnl >= 0
                                ? `+$${pnl.toFixed(2)}`
                                : `-$${Math.abs(pnl).toFixed(2)}`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>

                <section style={styles.panelCard}>
                  <div style={styles.panelTitle}>
                    Rekap Harian (7 Hari Terakhir)
                  </div>
                  <div style={styles.barChartWrap}>
                    {REKAP_DATA.HARIAN.map((d) => {
                      const h = Math.max(
                        12,
                        Math.round((Math.abs(d.pnl) / 35) * 110),
                      );
                      const pos = d.pnl >= 0;
                      return (
                        <div key={d.label} style={styles.barCol}>
                          <div
                            style={{
                              width: "100%",
                              maxWidth: 36,
                              height: h,
                              borderRadius: 6,
                              backgroundColor: pos ? "#10b981" : "#f43f5e",
                              boxShadow: pos
                                ? "0 0 10px rgba(16,185,129,0.3)"
                                : "0 0 10px rgba(244,63,94,0.3)",
                            }}
                            title={`$${d.pnl}`}
                          />
                          <span
                            style={{
                              fontSize: 10.5,
                              color: "#64748b",
                              marginTop: 6,
                            }}
                          >
                            {d.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Strip Kontrol Cepat Robot (seperti desain bawah screenshot) */}
              <section
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  gap: 12,
                }}
              >
                {filteredBots.map((bot) => {
                  const isOn = bot.status === "ON";
                  const meta = BOT_META[bot.id] || {
                    magic: `88810${bot.id}`,
                    preset: "DEFAULT",
                    winRate: "70.0%",
                  };
                  const pnl = Number(bot.pnl) || 0;
                  return (
                    <div
                      key={bot.id}
                      style={{
                        backgroundColor: "rgba(11,20,36,0.9)",
                        border: `1px solid ${isOn ? "rgba(16,185,129,0.45)" : "rgba(51,65,85,0.55)"}`,
                        borderRadius: 12,
                        padding: "12px 14px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 13 }}>
                            {bot.name}
                          </div>
                          <div
                            style={{
                              fontSize: 10.5,
                              color: "#64748b",
                              fontFamily: "monospace",
                            }}
                          >
                            {meta.magic} • {meta.preset}
                          </div>
                        </div>
                        <button
                          disabled={role !== "ADMIN"}
                          onClick={() => handleToggleBot(bot.id)}
                          style={{
                            padding: "3px 9px",
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 800,
                            border: `1px solid ${isOn ? "#10b981" : "#475569"}`,
                            backgroundColor: isOn
                              ? "rgba(16,185,129,0.16)"
                              : "rgba(30,41,59,0.6)",
                            color: isOn ? "#34d399" : "#94a3b8",
                            cursor: role === "ADMIN" ? "pointer" : "default",
                          }}
                        >
                          {isOn ? "ON" : "OFF"}
                        </button>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 11.5,
                          fontFamily: "monospace",
                        }}
                      >
                        <span style={{ color: "#94a3b8" }}>
                          WR {meta.winRate}
                        </span>
                        <span
                          style={{
                            color: pnl >= 0 ? "#34d399" : "#fb7185",
                            fontWeight: 700,
                          }}
                        >
                          {pnl >= 0
                            ? `+$${pnl.toFixed(2)}`
                            : `-$${Math.abs(pnl).toFixed(2)}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </section>
            </>
          )}

          {activeTab === "BOTS" && (
            <section style={styles.botGrid}>
              {filteredBots.map((bot) => {
                const isOn = bot.status === "ON";
                const pnl = Number(bot.pnl) || 0;
                const meta = BOT_META[bot.id] || {
                  subtitle: `${bot.pair} • ${bot.broker}`,
                  magic: `88810${bot.id}`,
                  account: `${bot.broker} Cent`,
                  preset: "DEFAULT",
                  lotSl: "0.02 / 500 pts",
                  winRate: "70.0%",
                  accent: "#06b6d4",
                  glow: "rgba(6, 182, 212, 0.25)",
                };
                return (
                  <div
                    key={bot.id}
                    style={{
                      ...styles.botCard,
                      borderColor: isOn ? meta.accent : "rgba(71,85,105,0.45)",
                      boxShadow: isOn ? `0 0 18px ${meta.glow}` : "none",
                      opacity: isOn ? 1 : 0.78,
                    }}
                  >
                    <div style={styles.cardHeader}>
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <span
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: "50%",
                              backgroundColor: isOn ? "#10b981" : "#64748b",
                              boxShadow: isOn ? "0 0 8px #10b981" : "none",
                            }}
                          />
                          <h2 style={styles.botName}>{bot.name}</h2>
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            color: "#94a3b8",
                            marginTop: 3,
                          }}
                        >
                          {meta.subtitle}
                        </div>
                      </div>
                      {role === "ADMIN" && (
                        <button
                          onClick={() => handleToggleBot(bot.id)}
                          style={{
                            ...styles.pillToggle,
                            borderColor: isOn
                              ? "rgba(16,185,129,0.75)"
                              : "rgba(148,163,184,0.4)",
                            color: isOn ? "#34d399" : "#cbd5e1",
                            backgroundColor: isOn
                              ? "rgba(16,185,129,0.14)"
                              : "rgba(30,41,59,0.65)",
                          }}
                        >
                          ⏻ {isOn ? "MATIKAN" : "NYALAKAN"}
                        </button>
                      )}
                    </div>

                    <div style={styles.innerBox}>
                      <div>
                        <div style={styles.innerLabel}>MAGIC / PAIR</div>
                        <div style={styles.innerValWhite}>
                          {bot.magic || meta.magic} • {bot.pair}
                        </div>
                      </div>
                      <div>
                        <div style={styles.innerLabel}>AKUN</div>
                        <div style={styles.innerValCyan}>
                          {bot.account || meta.account}
                        </div>
                      </div>
                      <div>
                        <div style={styles.innerLabel}>PRESET</div>
                        <div style={styles.innerValAmber}>
                          {bot.preset || meta.preset}
                        </div>
                      </div>
                      <div>
                        <div style={styles.innerLabel}>LOT / MAX SL</div>
                        <div style={styles.innerValWhite}>
                          {bot.lotSl || meta.lotSl}
                        </div>
                      </div>
                      <div>
                        <div style={styles.innerLabel}>JAM / SPREAD</div>
                        <div style={styles.innerValWhite}>
                          {bot.session || "16:00–23:00"} • {bot.spread ?? "--"}{" "}
                          pts
                        </div>
                      </div>
                      <div>
                        <div style={styles.innerLabel}>POSISI / FLOAT</div>
                        <div
                          style={{
                            ...styles.innerValWhite,
                            color:
                              (Number(bot.floating) || 0) >= 0
                                ? "#34d399"
                                : "#fb7185",
                          }}
                        >
                          {bot.openPos ?? 0} pos • $
                          {(Number(bot.floating) || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          color: "#94a3b8",
                          fontFamily: "monospace",
                        }}
                      >
                        Win Rate:{" "}
                        <strong style={{ color: "#38bdf8" }}>
                          {meta.winRate}
                        </strong>{" "}
                        • {bot.trades} trade
                      </span>
                      <span
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          color: pnl >= 0 ? "#34d399" : "#fb7185",
                          fontFamily: "monospace",
                        }}
                      >
                        {pnl >= 0
                          ? `+$${pnl.toFixed(2)}`
                          : `-$${Math.abs(pnl).toFixed(2)}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {activeTab === "POSITIONS" && (
            <section style={styles.panelCard}>
              <div style={styles.panelHeader}>
                <div>
                  <div style={styles.panelTitle}>
                    Posisi Berjalan (Real-Time MT5)
                  </div>
                  <div style={styles.panelSub}>XAUUSDc Live: 4126.70</div>
                </div>
                {role === "ADMIN" && (
                  <button
                    onClick={handleCloseAll}
                    style={styles.closeAllSideBtn}
                  >
                    ⊗ Close All ({positions.length})
                  </button>
                )}
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>TICKET</th>
                      <th style={styles.th}>ROBOT / AKUN</th>
                      <th style={styles.th}>TIPE</th>
                      <th style={styles.th}>LOT</th>
                      <th style={styles.th}>OPEN</th>
                      <th style={styles.th}>SL / TP</th>
                      <th style={styles.th}>FLOATING</th>
                      {role === "ADMIN" && <th style={styles.th}>AKSI</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {positions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={role === "ADMIN" ? 8 : 7}
                          style={{
                            ...styles.td,
                            textAlign: "center",
                            color: "#64748b",
                            padding: 24,
                          }}
                        >
                          Tidak ada posisi berjalan saat ini.
                        </td>
                      </tr>
                    ) : (
                      positions.map((p) => (
                        <tr key={p.ticket}>
                          <td style={{ ...styles.td, fontFamily: "monospace" }}>
                            {p.ticket}
                          </td>
                          <td style={styles.td}>
                            <div style={{ fontWeight: 700 }}>{p.bot}</div>
                            <div style={{ fontSize: 11, color: "#38bdf8" }}>
                              {p.account}
                            </div>
                          </td>
                          <td style={styles.td}>
                            <span
                              style={{
                                padding: "2px 8px",
                                borderRadius: 6,
                                fontSize: 11,
                                fontWeight: 800,
                                backgroundColor:
                                  p.type === "BUY"
                                    ? "rgba(16,185,129,0.2)"
                                    : "rgba(244,63,94,0.2)",
                                color: p.type === "BUY" ? "#34d399" : "#fb7185",
                              }}
                            >
                              {p.type}
                            </span>
                          </td>
                          <td style={{ ...styles.td, fontFamily: "monospace" }}>
                            {p.lot}
                          </td>
                          <td style={{ ...styles.td, fontFamily: "monospace" }}>
                            {p.open}
                          </td>
                          <td
                            style={{
                              ...styles.td,
                              fontFamily: "monospace",
                              color: "#94a3b8",
                            }}
                          >
                            {p.sltp}
                          </td>
                          <td
                            style={{
                              ...styles.td,
                              fontFamily: "monospace",
                              fontWeight: 700,
                              color: p.floating >= 0 ? "#34d399" : "#fb7185",
                            }}
                          >
                            {p.floating >= 0
                              ? `+$${p.floating.toFixed(2)}`
                              : `-$${Math.abs(p.floating).toFixed(2)}`}
                          </td>
                          {role === "ADMIN" && (
                            <td style={styles.td}>
                              <button
                                onClick={() =>
                                  handleCloseSinglePosition(p.ticket)
                                }
                                style={styles.closeMiniBtn}
                              >
                                Close
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "REKAP" && (
            <section style={styles.panelCard}>
              <div style={styles.panelHeader}>
                <div>
                  <div style={styles.panelTitle}>Rekap Kinerja Keuangan</div>
                  <div style={styles.panelSub}>
                    Ringkasan performa Harian, Bulanan, dan Tahunan
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {["HARIAN", "BULANAN", "TAHUNAN"].map((m) => (
                    <button
                      key={m}
                      onClick={() => setRekapMode(m)}
                      style={{
                        ...styles.rekapBtn,
                        ...(rekapMode === m ? styles.rekapBtnActive : {}),
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  ...styles.barChartWrap,
                  height: 180,
                  marginBottom: 18,
                }}
              >
                {rekapRows.map((r) => {
                  const h = Math.max(
                    14,
                    Math.round((Math.abs(r.pnl) / maxAbsPnl) * 140),
                  );
                  return (
                    <div key={r.label} style={styles.barCol}>
                      <div
                        style={{
                          width: "100%",
                          maxWidth: 64,
                          height: h,
                          borderRadius: 8,
                          backgroundColor: r.pnl >= 0 ? "#10b981" : "#f43f5e",
                        }}
                      />
                      <span
                        style={{
                          fontSize: 11.5,
                          color: "#94a3b8",
                          marginTop: 8,
                        }}
                      >
                        {r.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>PERIODE</th>
                    <th style={styles.th}>TOTAL TRADES</th>
                    <th style={styles.th}>WIN RATE</th>
                    <th style={styles.th}>NET PNL</th>
                  </tr>
                </thead>
                <tbody>
                  {rekapRows.map((r) => (
                    <tr key={r.label}>
                      <td style={{ ...styles.td, fontWeight: 700 }}>
                        {r.label}
                      </td>
                      <td style={{ ...styles.td, fontFamily: "monospace" }}>
                        {r.trades}
                      </td>
                      <td
                        style={{
                          ...styles.td,
                          fontFamily: "monospace",
                          color: "#38bdf8",
                        }}
                      >
                        {r.wr}
                      </td>
                      <td
                        style={{
                          ...styles.td,
                          fontFamily: "monospace",
                          fontWeight: 700,
                          color: r.pnl >= 0 ? "#34d399" : "#fb7185",
                        }}
                      >
                        {r.pnl >= 0
                          ? `+$${r.pnl.toFixed(2)}`
                          : `-$${Math.abs(r.pnl).toFixed(2)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {activeTab === "AI_DESK" && (
            <div style={styles.twoColGrid}>
              <section style={styles.panelCard}>
                <div style={styles.panelHeader}>
                  <div style={styles.panelTitle}>🧠 Arsitektur 8 Agen AI</div>
                  <span
                    style={{
                      ...styles.liveBadge,
                      color: riskGate === "PASS" ? "#34d399" : "#fb7185",
                      borderColor: riskGate === "PASS" ? "#10b981" : "#f43f5e",
                    }}
                  >
                    RISK GATE: {riskGate}
                  </span>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 10,
                  }}
                >
                  {AI_AGENTS.map((a) => (
                    <div key={a.name} style={styles.agentCard}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 6,
                        }}
                      >
                        <span style={{ fontWeight: 800, fontSize: 12.5 }}>
                          {a.name}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: a.color,
                          }}
                        >
                          {a.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "#94a3b8" }}>
                        {a.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section style={styles.panelCard}>
                <div style={styles.panelHeader}>
                  <div style={styles.panelTitle}>📄 gemini_bias.txt</div>
                  <button onClick={handleCopyBias} style={styles.copyBtn}>
                    Copy
                  </button>
                </div>
                <pre style={styles.codeBlock}>{geminiBiasText}</pre>
              </section>
            </div>
          )}

          {activeTab === "ADMIN" && (
            <>
              <div style={styles.twoColGrid}>
                <section style={styles.panelCard}>
                  <div style={styles.panelTitle}>🎛 Override Bias AI Desk</div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr",
                      gap: 8,
                      marginTop: 12,
                    }}
                  >
                    <select
                      disabled={role !== "ADMIN"}
                      value={biasMode}
                      onChange={(e) => setBiasMode(e.target.value)}
                      style={styles.input}
                    >
                      <option value="BUY_ONLY">BUY_ONLY</option>
                      <option value="SELL_ONLY">SELL_ONLY</option>
                      <option value="WAIT">WAIT</option>
                    </select>
                    <select
                      disabled={role !== "ADMIN"}
                      value={vetMode}
                      onChange={(e) => setVetMode(e.target.value)}
                      style={styles.input}
                    >
                      <option value="YES">VET: YES</option>
                      <option value="NO">VET: NO</option>
                    </select>
                    <select
                      disabled={role !== "ADMIN"}
                      value={riskGate}
                      onChange={(e) => setRiskGate(e.target.value)}
                      style={styles.input}
                    >
                      <option value="PASS">RISK: PASS</option>
                      <option value="VETO">RISK: VETO</option>
                    </select>
                  </div>
                  <input
                    disabled={role !== "ADMIN"}
                    value={biasReason}
                    onChange={(e) => setBiasReason(e.target.value)}
                    style={{ ...styles.input, width: "100%", marginTop: 10 }}
                    placeholder="Catatan alasan bias..."
                  />
                  {role === "ADMIN" && (
                    <div
                      style={{
                        marginTop: 10,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <button
                        onClick={handleToggleManageManual}
                        style={styles.lifetimeBtn}
                      >
                        MANAGE MANUAL: {manageManual ? "ON" : "OFF"} (
                        {autoSLPts} pts)
                      </button>
                      <button
                        onClick={() =>
                          addLog(
                            `AI_DESK| Override manual -> ${biasMode} / ${vetMode} / ${riskGate}`,
                          )
                        }
                        style={styles.sendBtn}
                      >
                        Simpan Bias
                      </button>
                    </div>
                  )}
                </section>

                <section style={styles.panelCard}>
                  <div style={styles.panelTitle}>
                    📡 Broadcast Notifikasi Telegram
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <input
                      disabled={role !== "ADMIN"}
                      value={tgMsg}
                      onChange={(e) => setTgMsg(e.target.value)}
                      style={{ ...styles.input, flex: 1 }}
                      placeholder="Tulis pesan untuk semua user..."
                    />
                    <button
                      disabled={role !== "ADMIN"}
                      onClick={() => {
                        if (!tgMsg.trim()) return;
                        addLog(
                          `TG_BOT | Broadcast terkirim: "${tgMsg.trim()}"`,
                        );
                        setTgMsg("");
                      }}
                      style={styles.sendBtn}
                    >
                      ✈ Kirim
                    </button>
                  </div>
                </section>
              </div>

              <section style={styles.panelCard}>
                <div style={styles.panelTitle}>🖥 MT5 Bridge Live Logs</div>
                <pre
                  style={{
                    ...styles.codeBlock,
                    maxHeight: 200,
                    overflowY: "auto",
                    marginTop: 10,
                  }}
                >
                  {logs.join("\n")}
                </pre>
              </section>
            </>
          )}
        </main>
      </div>

      {/* POPUP 1: JSODIQ888 GLOBAL FORUM */}
      {showForum && (
        <div style={styles.modalBackdrop} onClick={() => setShowForum(false)}>
          <div style={styles.forumModal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{ fontWeight: 800, color: "#fde047", fontSize: 15 }}
                >
                  🌐 JSODIQ888 GLOBAL FORUM
                </span>
                <span
                  style={{
                    ...styles.liveBadge,
                    color: "#34d399",
                    borderColor: "#10b981",
                    backgroundColor: "rgba(16,185,129,0.14)",
                  }}
                >
                  ● LIVE
                </span>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>
                  USERS: <strong style={{ color: "#38bdf8" }}>128</strong>{" "}
                  BULLISH <strong style={{ color: "#34d399" }}>68%</strong>{" "}
                  BEARISH <strong style={{ color: "#fb7185" }}>18%</strong>{" "}
                  NEUTRAL <strong style={{ color: "#fbbf24" }}>14%</strong>
                </span>
              </div>
              <button
                onClick={() => setShowForum(false)}
                style={styles.closeModalBtn}
              >
                ×
              </button>
            </div>

            <div style={styles.forumBody}>
              <div style={styles.forumSide}>
                <div style={styles.innerLabel}>FORUM CATEGORIES</div>
                {[
                  "ALL",
                  "XAUUSD",
                  "SMC_PRO",
                  "SRZ_SCALPER",
                  "KOBOI",
                  "NEWS_MACRO",
                  "AI_DESK",
                ].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setForumCat(cat)}
                    style={{
                      ...styles.catBtn,
                      ...(forumCat === cat ? styles.catBtnActive : {}),
                    }}
                  >
                    <span>{cat}</span>
                    <span style={{ color: "#64748b" }}>
                      {cat === "ALL"
                        ? forumPosts.length
                        : forumPosts.filter((p) => p.category === cat).length}
                    </span>
                  </button>
                ))}
                <div style={{ ...styles.innerLabel, marginTop: 16 }}>
                  TOP CONTRIBUTORS
                </div>
                <div style={styles.contribRow}>
                  <span style={{ color: "#34d399" }}>@FollowMoney</span>
                  <span>REP 980</span>
                </div>
                <div style={styles.contribRow}>
                  <span style={{ color: "#38bdf8" }}>@SRZ_Scalper</span>
                  <span>REP 842</span>
                </div>
                <div style={styles.contribRow}>
                  <span style={{ color: "#fbbf24" }}>@AI_Desk_Chief</span>
                  <span>REP 790</span>
                </div>
              </div>

              <div style={styles.forumFeed}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: "flex", gap: 6 }}>
                    {["LATEST", "HOT", "TOP"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setForumSort(s)}
                        style={{
                          ...styles.rekapBtn,
                          ...(forumSort === s ? styles.rekapBtnActive : {}),
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowNewPostForm((v) => !v)}
                    style={styles.lifetimeBtn}
                  >
                    + New Post
                  </button>
                </div>

                {showNewPostForm && (
                  <form onSubmit={handleSubmitPost} style={styles.newPostCard}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <select
                        value={newPostCat}
                        onChange={(e) => setNewPostCat(e.target.value)}
                        style={styles.input}
                      >
                        <option value="XAUUSD">XAUUSD</option>
                        <option value="SMC_PRO">SMC_PRO</option>
                        <option value="SRZ_SCALPER">SRZ_SCALPER</option>
                        <option value="KOBOI">KOBOI</option>
                        <option value="AI_DESK">AI_DESK</option>
                      </select>
                      <select
                        value={newPostSent}
                        onChange={(e) => setNewPostSent(e.target.value)}
                        style={styles.input}
                      >
                        <option value="BULLISH">BULLISH</option>
                        <option value="BEARISH">BEARISH</option>
                        <option value="NEUTRAL">NEUTRAL</option>
                      </select>
                    </div>
                    <input
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      style={styles.input}
                      placeholder="Judul analisis / diskusi..."
                    />
                    <textarea
                      value={newPostBody}
                      onChange={(e) => setNewPostBody(e.target.value)}
                      style={{ ...styles.input, minHeight: 68 }}
                      placeholder="Tulis detail setup atau catatan sesi..."
                    />
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 8,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setShowNewPostForm(false)}
                        style={styles.logoutBtn}
                      >
                        Batal
                      </button>
                      <button type="submit" style={styles.sendBtn}>
                        Publikasikan
                      </button>
                    </div>
                  </form>
                )}

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  {filteredForum.map((p) => (
                    <div key={p.id} style={styles.postCard}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 11.5,
                          marginBottom: 6,
                        }}
                      >
                        <span
                          style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "center",
                            flexWrap: "wrap",
                          }}
                        >
                          <strong style={{ color: "#38bdf8" }}>
                            {p.author}
                          </strong>
                          <span style={styles.tagMini}>{p.category}</span>
                          <span
                            style={{
                              ...styles.tagMini,
                              color:
                                p.sentiment === "BULLISH"
                                  ? "#34d399"
                                  : p.sentiment === "BEARISH"
                                    ? "#fb7185"
                                    : "#fbbf24",
                            }}
                          >
                            {p.sentiment}
                          </span>
                          {p.verified && (
                            <span style={{ color: "#34d399", fontWeight: 700 }}>
                              ✓ VERIFIED
                            </span>
                          )}
                        </span>
                        <span style={{ color: "#64748b" }}>{p.time}</span>
                      </div>
                      <div
                        style={{
                          fontSize: 14.5,
                          fontWeight: 800,
                          color: "#f8fafc",
                          marginBottom: 4,
                        }}
                      >
                        {p.title}
                      </div>
                      <div
                        style={{
                          fontSize: 12.5,
                          color: "#94a3b8",
                          lineHeight: 1.5,
                          marginBottom: 8,
                        }}
                      >
                        {p.body}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: 6,
                          flexWrap: "wrap",
                          marginBottom: 8,
                        }}
                      >
                        {p.tags.map((t) => (
                          <span
                            key={t}
                            style={{
                              fontSize: 11,
                              padding: "2px 7px",
                              borderRadius: 6,
                              border: "1px solid rgba(250,204,21,0.35)",
                              color: "#fde047",
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: "#64748b",
                          display: "flex",
                          gap: 14,
                        }}
                      >
                        <span>👁 {p.views}</span>
                        <span style={{ color: "#34d399" }}>👍 {p.likes}</span>
                        <span style={{ color: "#38bdf8" }}>
                          💬 {p.comments}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.forumRight}>
                <div style={styles.innerLabel}>🔥 TRENDING TOPICS (1H)</div>
                {[
                  { tag: "#XAUUSD_SWEEP", count: 312, color: "#34d399" },
                  { tag: "#EMA185_M5", count: 248, color: "#38bdf8" },
                  { tag: "#US_CPI_VETO", count: 196, color: "#fb7185" },
                  { tag: "#SRZ_SNIPER", count: 142, color: "#fbbf24" },
                ].map((t) => (
                  <div key={t.tag} style={styles.trendItem}>
                    <span style={{ color: t.color, fontWeight: 700 }}>
                      {t.tag}
                    </span>
                    <span style={{ color: "#94a3b8" }}>{t.count}</span>
                  </div>
                ))}

                <div style={{ ...styles.innerLabel, marginTop: 18 }}>
                  SENTIMENT ANALYSIS
                </div>
                {[
                  { label: "BULLISH", pct: 68, color: "#10b981" },
                  { label: "BEARISH", pct: 18, color: "#f43f5e" },
                  { label: "NEUTRAL", pct: 14, color: "#f59e0b" },
                ].map((s) => (
                  <div key={s.label} style={{ marginBottom: 10 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 11,
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ color: s.color, fontWeight: 700 }}>
                        {s.label}
                      </span>
                      <span>{s.pct}%</span>
                    </div>
                    <div
                      style={{
                        height: 6,
                        borderRadius: 99,
                        backgroundColor: "#1e293b",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${s.pct}%`,
                          height: "100%",
                          backgroundColor: s.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP 2: PANTAU TRADING BOT LIFETIME */}
      {showLifetime && (
        <div
          style={styles.modalBackdrop}
          onClick={() => setShowLifetime(false)}
        >
          <div
            style={styles.lifetimeModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontWeight: 800, fontSize: 15 }}>
                  📈 PANTAU TRADING BOT LIFETIME
                </span>
                <span
                  style={{
                    ...styles.liveBadge,
                    color: "#34d399",
                    borderColor: "#10b981",
                    backgroundColor: "rgba(16,185,129,0.14)",
                  }}
                >
                  ● LIVE {clockWib} WIB
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  onClick={() => setLifetimeTab("REPLIKA")}
                  style={{
                    ...styles.rekapBtn,
                    ...(lifetimeTab === "REPLIKA"
                      ? {
                          borderColor: "#06b6d4",
                          color: "#22d3ee",
                          backgroundColor: "rgba(6,182,212,0.18)",
                        }
                      : {}),
                  }}
                >
                  REPLIKA MT5
                </button>
                <button
                  onClick={() => setLifetimeTab("SCREEN")}
                  style={{
                    ...styles.rekapBtn,
                    ...(lifetimeTab === "SCREEN"
                      ? {
                          borderColor: "#10b981",
                          color: "#34d399",
                          backgroundColor: "rgba(16,185,129,0.18)",
                        }
                      : {}),
                  }}
                >
                  LIVE SCREEN PC
                </button>
                <button
                  onClick={() => setShowLifetime(false)}
                  style={styles.closeModalBtn}
                >
                  ×
                </button>
              </div>
            </div>

            {lifetimeTab === "REPLIKA" ? (
              <div style={styles.lifetimeGrid}>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", gap: 6 }}>
                      {["XAUUSDc", "EURUSD", "GBPUSD", "BTCUSD"].map((pair) => (
                        <button
                          key={pair}
                          onClick={() => setLifetimePair(pair)}
                          style={{
                            ...styles.rekapBtn,
                            ...(lifetimePair === pair
                              ? styles.rekapBtnActive
                              : {}),
                          }}
                        >
                          {pair}
                        </button>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {["1m", "5m", "15m", "30m", "1h", "4h"].map((tf) => (
                        <button
                          key={tf}
                          onClick={() => setLifetimeTf(tf)}
                          style={{
                            ...styles.rekapBtn,
                            ...(lifetimeTf === tf
                              ? { borderColor: "#fbbf24", color: "#fde047" }
                              : {}),
                          }}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: "#060b16",
                      border: "1px solid rgba(34,211,238,0.22)",
                      borderRadius: 12,
                      padding: 14,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 11,
                        marginBottom: 8,
                      }}
                    >
                      <span>
                        <strong>
                          {lifetimePair} • {lifetimeTf.toUpperCase()}
                        </strong>{" "}
                        <span style={{ color: "#fbbf24" }}>--- EMA 185</span>{" "}
                        <span style={{ color: "#34d399" }}>--- TP 4132.50</span>{" "}
                        <span style={{ color: "#fb7185" }}>--- SL 4115.50</span>
                      </span>
                      <span style={{ color: "#22d3ee" }}>LIVE TICK 1.2s</span>
                    </div>
                    <svg
                      viewBox="0 0 560 190"
                      style={{ width: "100%", height: 190 }}
                    >
                      <line
                        x1="0"
                        y1="32"
                        x2="560"
                        y2="32"
                        stroke="#10b981"
                        strokeDasharray="5 4"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="0"
                        y1="158"
                        x2="560"
                        y2="158"
                        stroke="#f43f5e"
                        strokeDasharray="5 4"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="0"
                        y1="115"
                        x2="560"
                        y2="95"
                        stroke="#fbbf24"
                        strokeDasharray="4 4"
                        strokeWidth="1.2"
                      />
                      {CANDLES.map((c, idx) => {
                        const x = 35 + idx * 45;
                        const bull = c.c >= c.o;
                        const scale = (p) => 175 - ((p - 4115) / 18) * 150;
                        const yTop = Math.min(scale(c.o), scale(c.c));
                        const yBot = Math.max(scale(c.o), scale(c.c));
                        return (
                          <g key={idx}>
                            <line
                              x1={x}
                              y1={scale(c.h)}
                              x2={x}
                              y2={scale(c.l)}
                              stroke={bull ? "#10b981" : "#f43f5e"}
                              strokeWidth="1.5"
                            />
                            <rect
                              x={x - 6}
                              y={yTop}
                              width="12"
                              height={Math.max(4, yBot - yTop)}
                              fill={bull ? "#10b981" : "#f43f5e"}
                              rx="1"
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 10,
                    }}
                  >
                    <div style={styles.innerBox}>
                      <div>
                        <div style={styles.innerLabel}>NET VALUE</div>
                        <div style={styles.innerValWhite}>$248,600.00</div>
                      </div>
                    </div>
                    <div style={styles.innerBox}>
                      <div>
                        <div style={styles.innerLabel}>OPEN PNL</div>
                        <div
                          style={{ ...styles.innerValWhite, color: "#34d399" }}
                        >
                          +${totalFloating.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div style={styles.innerBox}>
                      <div>
                        <div style={styles.innerLabel}>CLOSED PNL</div>
                        <div
                          style={{ ...styles.innerValWhite, color: "#34d399" }}
                        >
                          +$38.60
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  <div
                    style={{
                      ...styles.panelCard,
                      borderColor: "rgba(16,185,129,0.45)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={styles.innerLabel}>
                          ACTIVE SIGNAL ({lifetimePair})
                        </div>
                        <div
                          style={{
                            color: "#34d399",
                            fontWeight: 800,
                            fontSize: 15,
                          }}
                        >
                          ▲ BUY ACTIVE
                        </div>
                      </div>
                      <span
                        style={{
                          ...styles.liveBadge,
                          color: "#34d399",
                          borderColor: "#10b981",
                        }}
                      >
                        BOT ON
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                    }}
                  >
                    <div style={styles.panelCard}>
                      <div style={styles.innerLabel}>HARD SL</div>
                      <div style={{ fontWeight: 800, color: "#fb7185" }}>
                        4115.50
                      </div>
                      <div style={{ fontSize: 10.5, color: "#94a3b8" }}>
                        (-1434 pts)
                      </div>
                    </div>
                    <div style={styles.panelCard}>
                      <div style={styles.innerLabel}>TP / TARGET</div>
                      <div style={{ fontWeight: 800, color: "#34d399" }}>
                        4132.50
                      </div>
                      <div style={{ fontSize: 10.5, color: "#94a3b8" }}>
                        (+266 pts)
                      </div>
                    </div>
                  </div>

                  <div style={styles.panelCard}>
                    <div style={styles.innerLabel}>PRESET AKTIF</div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 6,
                        marginTop: 6,
                      }}
                    >
                      {["KOBOI_PRO", "SNIPER_VP", "ANDALAN", "DEFAULT"].map(
                        (pr) => (
                          <button
                            key={pr}
                            disabled={role !== "ADMIN"}
                            onClick={() => setLifetimePreset(pr)}
                            style={{
                              ...styles.rekapBtn,
                              ...(lifetimePreset === pr
                                ? {
                                    borderColor: "#fbbf24",
                                    color: "#fde047",
                                    backgroundColor: "rgba(250,204,21,0.12)",
                                  }
                                : {}),
                            }}
                          >
                            {pr}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div style={styles.panelCard}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <span style={{ ...styles.innerLabel, marginBottom: 0 }}>
                        QUICK EXEC
                      </span>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 11.5,
                        }}
                      >
                        <span>Lot:</span>
                        <input
                          disabled={role !== "ADMIN"}
                          value={quickLot}
                          onChange={(e) => setQuickLot(e.target.value)}
                          style={{
                            ...styles.input,
                            width: 64,
                            padding: "4px 6px",
                          }}
                        />
                      </div>
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 8,
                        marginBottom: 8,
                      }}
                    >
                      <button
                        disabled={role !== "ADMIN"}
                        onClick={() =>
                          addLog(
                            `QUICK  | SELL ${quickLot} ${lifetimePair} @ 4129.84`,
                          )
                        }
                        style={{ ...styles.closeAllSideBtn, width: "100%" }}
                      >
                        SELL 4129.84
                      </button>
                      <button
                        disabled={role !== "ADMIN"}
                        onClick={() =>
                          addLog(
                            `QUICK  | BUY ${quickLot} ${lifetimePair} @ 4130.02`,
                          )
                        }
                        style={{
                          ...styles.lifetimeBtn,
                          width: "100%",
                          borderColor: "#10b981",
                          color: "#34d399",
                        }}
                      >
                        BUY 4130.02
                      </button>
                    </div>
                    {role === "ADMIN" && (
                      <button
                        onClick={handleCloseAll}
                        style={{ ...styles.closeAllSideBtn, width: "100%" }}
                      >
                        CLOSE ALL POSITIONS ({positions.length})
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                <div
                  style={{
                    ...styles.panelCard,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 12.5,
                    }}
                  >
                    <span style={{ color: "#34d399", fontWeight: 700 }}>
                      ● Python Bridge (mss) • 10ms
                    </span>
                    <span style={{ ...styles.tagMini, color: "#38bdf8" }}>
                      25 FPS
                    </span>
                    <span style={{ ...styles.tagMini, color: "#fbbf24" }}>
                      1920 x 1080 HD
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      addLog("STREAM | Reconnect screen capture Python mss")
                    }
                    style={styles.lifetimeBtn}
                  >
                    ↻ Reconnect Stream
                  </button>
                </div>

                <div
                  style={{
                    ...styles.panelCard,
                    minHeight: 240,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      color: "#94a3b8",
                    }}
                  >
                    <span>
                      MetaTrader 5 — HFMarketsGlobal-Cent [{lifetimePair},{" "}
                      {lifetimeTf.toUpperCase()}] — PC-WIN10
                    </span>
                    <span style={{ color: "#34d399", fontWeight: 700 }}>
                      LIVE STREAM
                    </span>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(210px, 1fr))",
                      gap: 14,
                      margin: "28px 0",
                    }}
                  >
                    <div style={styles.agentCard}>
                      <div
                        style={{
                          fontWeight: 800,
                          color: "#34d399",
                          marginBottom: 6,
                        }}
                      >
                        WINDOW: MT5 TERMINAL
                      </div>
                      <div style={{ fontSize: 12, color: "#cbd5e1" }}>
                        EA: FollowMoney, SRZ, SMC_PRO
                      </div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>
                        Pair: {lifetimePair} ({lifetimeTf.toUpperCase()})
                      </div>
                      <div
                        style={{ fontSize: 12, color: "#fbbf24", marginTop: 4 }}
                      >
                        Live: 4131.28
                      </div>
                    </div>
                    <div style={styles.agentCard}>
                      <div
                        style={{
                          fontWeight: 800,
                          color: "#38bdf8",
                          marginBottom: 6,
                        }}
                      >
                        CAPTURE ENGINE
                      </div>
                      <div style={{ fontSize: 12, color: "#cbd5e1" }}>
                        Library: Python `mss` + JPEG
                      </div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>
                        Interval: 1.0s adaptive
                      </div>
                      <div
                        style={{ fontSize: 12, color: "#34d399", marginTop: 4 }}
                      >
                        Status: STREAMING
                      </div>
                    </div>
                    <div style={styles.agentCard}>
                      <div
                        style={{
                          fontWeight: 800,
                          color: "#fbbf24",
                          marginBottom: 6,
                        }}
                      >
                        REMOTE AKSES DARURAT
                      </div>
                      <div style={{ fontSize: 12, color: "#cbd5e1" }}>
                        Opsi: RustDesk / Chrome RD
                      </div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>
                        Target: PC-WIN10 (Jafar)
                      </div>
                      <div
                        style={{ fontSize: 12, color: "#38bdf8", marginTop: 4 }}
                      >
                        Latency: 10ms
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ icon, label, value, sub, color, accent }) {
  return (
    <div style={{ ...styles.kpiCard, borderColor: "rgba(51,65,85,0.65)" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, color: "#94a3b8", marginBottom: 4 }}>
            {label}
          </div>
          <div style={{ fontSize: 23, fontWeight: 800, color }}>{value}</div>
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
            {sub}
          </div>
        </div>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            border: `1px solid ${accent}66`,
            backgroundColor: `${accent}1a`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 15,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

const styles = {
  appShell: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top left, #0a192f 0%, #050a14 55%, #04070e 100%)",
    color: "#e2e8f0",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    display: "flex",
    flexDirection: "column",
  },
  navbar: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "10px 18px",
    backgroundColor: "rgba(9,16,30,0.92)",
    borderBottom: "1px solid rgba(34,211,238,0.22)",
  },
  navLeft: { display: "flex", alignItems: "center", gap: 12 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(6,182,212,0.14)",
    border: "1px solid rgba(34,211,238,0.55)",
    color: "#22d3ee",
    fontWeight: 800,
  },
  brandRow: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" },
  brandTitle: { margin: 0, fontSize: 17, fontWeight: 800, letterSpacing: 0.5 },
  brandSub: { fontSize: 11, color: "#94a3b8", marginTop: 2 },
  liveBadge: {
    fontSize: 10,
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: 999,
    border: "1px solid",
  },
  navRight: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" },
  lifetimeBtn: {
    padding: "6px 12px",
    borderRadius: 9,
    border: "1px solid rgba(34,211,238,0.55)",
    backgroundColor: "rgba(6,182,212,0.14)",
    color: "#22d3ee",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
  },
  forumBtn: {
    padding: "6px 12px",
    borderRadius: 9,
    border: "1px solid rgba(250,204,21,0.55)",
    backgroundColor: "rgba(250,204,21,0.12)",
    color: "#fde047",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
  },
  accountSelect: {
    padding: "6px 10px",
    borderRadius: 9,
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "#e2e8f0",
    fontSize: 11.5,
  },
  adminPill: {
    padding: "5px 11px",
    borderRadius: 9,
    border: "1px solid rgba(250,204,21,0.55)",
    backgroundColor: "rgba(250,204,21,0.08)",
    color: "#fde047",
    fontSize: 11,
    fontWeight: 800,
  },
  logoutBtn: {
    padding: "6px 11px",
    borderRadius: 9,
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "#cbd5e1",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
  },
  bodyWrap: { display: "flex", flex: 1, flexWrap: "wrap" },
  sidebar: {
    width: 220,
    minWidth: 200,
    backgroundColor: "rgba(7,13,25,0.92)",
    borderRight: "1px solid rgba(51,65,85,0.45)",
    padding: "16px 12px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    boxSizing: "border-box",
  },
  sidebarLabel: {
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: 0.7,
    color: "#64748b",
    marginBottom: 10,
    paddingLeft: 6,
  },
  navMenu: { display: "flex", flexDirection: "column", gap: 6 },
  sideBtn: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "9px 11px",
    borderRadius: 10,
    border: "1px solid transparent",
    backgroundColor: "transparent",
    color: "#94a3b8",
    fontSize: 12.5,
    fontWeight: 600,
    cursor: "pointer",
    textAlign: "left",
  },
  sideBtnActive: {
    borderColor: "rgba(34,211,238,0.4)",
    backgroundColor: "rgba(6,182,212,0.14)",
    color: "#e2f1ff",
  },
  sideBadge: {
    fontSize: 10.5,
    padding: "1px 6px",
    borderRadius: 6,
    backgroundColor: "rgba(51,65,85,0.6)",
    color: "#cbd5e1",
  },
  sidebarBottom: {
    marginTop: "auto",
    borderTop: "1px solid rgba(51,65,85,0.4)",
    paddingTop: 12,
  },
  workerRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 10.5,
    marginBottom: 8,
  },
  closeAllSideBtn: {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 9,
    border: "1px solid rgba(244,63,94,0.6)",
    backgroundColor: "rgba(244,63,94,0.14)",
    color: "#fda4af",
    fontSize: 11.5,
    fontWeight: 800,
    cursor: "pointer",
  },
  mainContent: {
    flex: 1,
    minWidth: 300,
    padding: 18,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    boxSizing: "border-box",
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12,
  },
  kpiCard: {
    backgroundColor: "rgba(11,20,36,0.88)",
    border: "1px solid",
    borderRadius: 12,
    padding: "14px 16px",
  },
  panelCard: {
    backgroundColor: "rgba(11,20,36,0.88)",
    border: "1px solid rgba(51,65,85,0.55)",
    borderRadius: 14,
    padding: 16,
  },
  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 12,
  },
  panelTitle: { fontSize: 14.5, fontWeight: 800, color: "#f8fafc" },
  panelSub: { fontSize: 11.5, color: "#94a3b8", marginTop: 2 },
  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: 14,
  },
  donutRing: {
    width: 118,
    height: 118,
    borderRadius: "50%",
    background:
      "conic-gradient(#10b981 0 38%, #06b6d4 38% 62%, #8b5cf6 62% 78%, #fbbf24 78% 88%, #f43f5e 88% 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  donutInner: {
    width: 78,
    height: 78,
    borderRadius: "50%",
    backgroundColor: "#0b1424",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  barChartWrap: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
    height: 135,
    paddingTop: 10,
  },
  barCol: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  botGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: 14,
  },
  botCard: {
    backgroundColor: "rgba(12,21,38,0.92)",
    border: "1px solid",
    borderRadius: 14,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  botName: { margin: 0, fontSize: 16.5, fontWeight: 800 },
  pillToggle: {
    padding: "5px 10px",
    borderRadius: 999,
    border: "1px solid",
    fontSize: 10.5,
    fontWeight: 800,
    cursor: "pointer",
  },
  innerBox: {
    backgroundColor: "#070d19",
    border: "1px solid rgba(51,65,85,0.45)",
    borderRadius: 10,
    padding: "10px 12px",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px 12px",
  },
  innerLabel: {
    fontSize: 9.5,
    fontWeight: 700,
    letterSpacing: 0.6,
    color: "#64748b",
    marginBottom: 3,
  },
  innerValWhite: {
    fontSize: 12,
    fontWeight: 700,
    color: "#e2e8f0",
    fontFamily: "monospace",
  },
  innerValCyan: {
    fontSize: 12,
    fontWeight: 700,
    color: "#38bdf8",
    fontFamily: "monospace",
  },
  innerValAmber: {
    fontSize: 12,
    fontWeight: 800,
    color: "#fbbf24",
    fontFamily: "monospace",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 12.5 },
  th: {
    textAlign: "left",
    padding: "9px 10px",
    borderBottom: "1px solid rgba(51,65,85,0.6)",
    fontSize: 10.5,
    color: "#64748b",
    letterSpacing: 0.5,
  },
  td: { padding: "10px 10px", borderBottom: "1px solid rgba(51,65,85,0.3)" },
  closeMiniBtn: {
    padding: "4px 10px",
    borderRadius: 6,
    border: "1px solid rgba(244,63,94,0.55)",
    backgroundColor: "rgba(244,63,94,0.14)",
    color: "#fda4af",
    fontSize: 11,
    cursor: "pointer",
  },
  rekapBtn: {
    padding: "5px 10px",
    borderRadius: 7,
    border: "1px solid #334155",
    backgroundColor: "#070d19",
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
  },
  rekapBtnActive: {
    borderColor: "#10b981",
    backgroundColor: "rgba(16,185,129,0.2)",
    color: "#34d399",
  },
  agentCard: {
    backgroundColor: "#070d19",
    border: "1px solid rgba(51,65,85,0.5)",
    borderRadius: 10,
    padding: 12,
  },
  codeBlock: {
    backgroundColor: "#050a14",
    border: "1px solid rgba(16,185,129,0.3)",
    borderRadius: 10,
    padding: 12,
    color: "#34d399",
    fontSize: 12,
    fontFamily: "monospace",
    whiteSpace: "pre-wrap",
    margin: 0,
  },
  copyBtn: {
    padding: "4px 10px",
    borderRadius: 7,
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "#cbd5e1",
    fontSize: 11,
    cursor: "pointer",
  },
  input: {
    padding: "7px 10px",
    borderRadius: 8,
    border: "1px solid #334155",
    backgroundColor: "#070d19",
    color: "#e2e8f0",
    fontSize: 12,
    boxSizing: "border-box",
  },
  sendBtn: {
    padding: "7px 14px",
    borderRadius: 8,
    border: "1px solid #06b6d4",
    backgroundColor: "rgba(6,182,212,0.2)",
    color: "#22d3ee",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(2,6,23,0.82)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    zIndex: 1000,
  },
  forumModal: {
    width: "100%",
    maxWidth: 1120,
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "#070d19",
    border: "1px solid rgba(250,204,21,0.5)",
    borderRadius: 16,
    padding: 18,
    boxShadow: "0 0 36px rgba(250,204,21,0.16)",
  },
  lifetimeModal: {
    width: "100%",
    maxWidth: 1100,
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "#070d19",
    border: "1px solid rgba(34,211,238,0.5)",
    borderRadius: 16,
    padding: 18,
    boxShadow: "0 0 36px rgba(34,211,238,0.18)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    paddingBottom: 12,
    marginBottom: 14,
    borderBottom: "1px solid rgba(51,65,85,0.5)",
    flexWrap: "wrap",
  },
  closeModalBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    border: "1px solid rgba(244,63,94,0.5)",
    backgroundColor: "rgba(244,63,94,0.14)",
    color: "#fda4af",
    fontSize: 18,
    cursor: "pointer",
    lineHeight: 1,
  },
  forumBody: {
    display: "grid",
    gridTemplateColumns: "190px 1fr 220px",
    gap: 14,
  },
  forumSide: { display: "flex", flexDirection: "column", gap: 6 },
  catBtn: {
    display: "flex",
    justifyContent: "space-between",
    padding: "7px 10px",
    borderRadius: 8,
    border: "1px solid transparent",
    backgroundColor: "transparent",
    color: "#cbd5e1",
    fontSize: 11.5,
    cursor: "pointer",
  },
  catBtnActive: {
    borderColor: "rgba(250,204,21,0.6)",
    backgroundColor: "rgba(250,204,21,0.12)",
    color: "#fde047",
    fontWeight: 700,
  },
  contribRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 11,
    padding: "4px 6px",
    color: "#94a3b8",
  },
  forumFeed: { display: "flex", flexDirection: "column" },
  newPostCard: {
    backgroundColor: "#0b1424",
    border: "1px solid rgba(34,211,238,0.35)",
    borderRadius: 10,
    padding: 12,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginBottom: 12,
  },
  postCard: {
    backgroundColor: "#0b1424",
    border: "1px solid rgba(16,185,129,0.3)",
    borderRadius: 12,
    padding: 14,
  },
  tagMini: {
    padding: "2px 6px",
    borderRadius: 6,
    backgroundColor: "rgba(51,65,85,0.55)",
    fontSize: 10,
    fontWeight: 700,
  },
  forumRight: { display: "flex", flexDirection: "column", gap: 8 },
  trendItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 10px",
    borderRadius: 8,
    backgroundColor: "#0b1424",
    border: "1px solid rgba(51,65,85,0.5)",
    fontSize: 11.5,
  },
  lifetimeGrid: { display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 14 },
};
