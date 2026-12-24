import React, { useEffect, useState } from "react";

const BRIDGE_URL = "http://localhost:8088";

// Metadata tampilan default (akan di-merge otomatis dengan data live dari bridge/server.js)
const BOT_META = {
  1: {
    subtitle: "S/R Zone Rejection + ATR Trail",
    magic: "888102",
    account: "Valetax Cent #1",
    preset: "SNIPER",
    lotSl: "0.02 / 400 pts",
    winRate: "78.6%",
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

export default function JsodiqTerminal({ role = "ADMIN", onLogout }) {
  const [bots, setBots] = useState([]);
  const [bridgeLive, setBridgeLive] = useState(false);
  const [manageManual, setManageManual] = useState(true);
  const [autoSLPts, setAutoSLPts] = useState(750);
  const [rekapMode, setRekapMode] = useState("Harian");

  const fetchBots = async () => {
    try {
      const res = await fetch(`${BRIDGE_URL}/api/bots`);
      if (!res.ok) throw new Error("Bridge offline");
      const data = await res.json();
      if (data.ok && Array.isArray(data.bots)) {
        setBots(data.bots);
        if (typeof data.manageManual === "boolean") {
          setManageManual(data.manageManual);
        }
        if (typeof data.autoSLPts === "number") {
          setAutoSLPts(data.autoSLPts);
        }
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
    try {
      const res = await fetch(`${BRIDGE_URL}/api/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.ok && data.bot) {
        setBots((prev) => prev.map((b) => (b.id === id ? data.bot : b)));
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoSLPts }),
      });
      const data = await res.json();
      if (data.ok) {
        setManageManual(data.manageManual);
        if (typeof data.autoSLPts === "number") setAutoSLPts(data.autoSLPts);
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
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.ok && Array.isArray(data.bots)) {
        setBots(data.bots);
      }
    } catch {
      setBridgeLive(false);
    }
  };

  const totalPnL = bots.reduce((sum, b) => sum + (Number(b.pnl) || 0), 0);
  const activeCount = bots.filter((b) => b.status === "ON").length;

  return (
    <div style={styles.page}>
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
                    ? "rgba(16, 185, 129, 0.5)"
                    : "rgba(244, 63, 94, 0.5)",
                  backgroundColor: bridgeLive
                    ? "rgba(16, 185, 129, 0.14)"
                    : "rgba(244, 63, 94, 0.14)",
                }}
              >
                {bridgeLive ? "BRIDGE LIVE" : "OFFLINE"}
              </span>
            </div>
            <div style={styles.brandSub}>
              Live Monitoring &amp; Remote Control • {bots.length} Bot XAUUSD
            </div>
          </div>
        </div>

        <div style={styles.navRight}>
          {role === "ADMIN" && (
            <>
              <button
                onClick={handleToggleManageManual}
                style={{
                  ...styles.navBtn,
                  borderColor: manageManual
                    ? "rgba(16, 185, 129, 0.6)"
                    : "rgba(100, 116, 139, 0.5)",
                  color: manageManual ? "#34d399" : "#94a3b8",
                  backgroundColor: manageManual
                    ? "rgba(16, 185, 129, 0.12)"
                    : "rgba(30, 41, 59, 0.6)",
                }}
              >
                MANAGE MANUAL: {manageManual ? "ON" : "OFF"} ({autoSLPts} pts)
              </button>
              <button onClick={handleCloseAll} style={styles.closeAllBtn}>
                CLOSE ALL &amp; OFF
              </button>
            </>
          )}
          <div style={styles.adminPill}>{role}</div>
          {onLogout && (
            <button onClick={onLogout} style={styles.logoutBtn}>
              Keluar
            </button>
          )}
        </div>
      </header>

      {/* Ringkasan Atas */}
      <section style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Profit / Loss ({rekapMode})</div>
          <div
            style={{
              ...styles.summaryValue,
              color: totalPnL >= 0 ? "#34d399" : "#fb7185",
            }}
          >
            {totalPnL >= 0
              ? `+$${totalPnL.toFixed(2)}`
              : `-$${Math.abs(totalPnL).toFixed(2)}`}
          </div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Bot Aktif</div>
          <div style={{ ...styles.summaryValue, color: "#38bdf8" }}>
            {activeCount} / {bots.length}
          </div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Rekap Performa</div>
          <div style={styles.rekapRow}>
            {["Harian", "Bulanan", "Tahunan"].map((mode) => (
              <button
                key={mode}
                onClick={() => setRekapMode(mode)}
                style={{
                  ...styles.rekapBtn,
                  ...(rekapMode === mode ? styles.rekapBtnActive : {}),
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grid Kartu Bot (3 Kolom Rapi, Glow Neon + Inner Box) */}
      <section style={styles.botGrid}>
        {bots.map((bot) => {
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

          const cardBorder = isOn ? meta.accent : "rgba(71, 85, 105, 0.45)";
          const cardShadow = isOn
            ? `0 0 18px ${meta.glow}, inset 0 0 12px rgba(255,255,255,0.02)`
            : "0 4px 12px rgba(0,0,0,0.35)";

          return (
            <div
              key={bot.id}
              style={{
                ...styles.botCard,
                borderColor: cardBorder,
                boxShadow: cardShadow,
                opacity: isOn ? 1 : 0.78,
              }}
            >
              {/* Header Kartu */}
              <div style={styles.cardHeader}>
                <div>
                  <div style={styles.nameRow}>
                    <span
                      style={{
                        ...styles.statusDot,
                        backgroundColor: isOn ? "#10b981" : "#64748b",
                        boxShadow: isOn ? "0 0 10px #10b981" : "none",
                      }}
                    />
                    <h2 style={styles.botName}>{bot.name}</h2>
                  </div>
                  <div style={styles.botSubtitle}>{meta.subtitle}</div>
                </div>

                {role === "ADMIN" && (
                  <button
                    onClick={() => handleToggleBot(bot.id)}
                    style={{
                      ...styles.pillToggle,
                      borderColor: isOn
                        ? "rgba(16, 185, 129, 0.75)"
                        : "rgba(148, 163, 184, 0.4)",
                      color: isOn ? "#34d399" : "#cbd5e1",
                      backgroundColor: isOn
                        ? "rgba(16, 185, 129, 0.14)"
                        : "rgba(30, 41, 59, 0.65)",
                    }}
                  >
                    ⏻ {isOn ? "MATIKAN" : "NYALAKAN"}
                  </button>
                )}
              </div>

              {/* Inner Box Info (Beda Warna Gelap) */}
              <div style={styles.innerBox}>
                <div>
                  <div style={styles.innerLabel}>MAGIC / PAIR</div>
                  <div style={styles.innerValWhite}>
                    {meta.magic} • {bot.pair}
                  </div>
                </div>
                <div>
                  <div style={styles.innerLabel}>AKUN</div>
                  <div style={styles.innerValCyan}>{meta.account}</div>
                </div>
                <div>
                  <div style={styles.innerLabel}>PRESET</div>
                  <div style={styles.innerValAmber}>{meta.preset}</div>
                </div>
                <div>
                  <div style={styles.innerLabel}>LOT / MAX SL</div>
                  <div style={styles.innerValWhite}>{meta.lotSl}</div>
                </div>
              </div>

              {/* Footer Kartu: Win Rate + Trades + PnL */}
              <div style={styles.cardFooter}>
                <div style={styles.winRateText}>
                  Win Rate:{" "}
                  <span style={{ color: "#38bdf8", fontWeight: 700 }}>
                    {meta.winRate}
                  </span>
                  <span style={styles.tradeCount}> • {bot.trades} trade</span>
                </div>
                <div
                  style={{
                    ...styles.pnlText,
                    color: pnl >= 0 ? "#34d399" : "#fb7185",
                  }}
                >
                  {pnl >= 0
                    ? `+$${pnl.toFixed(2)}`
                    : `-$${Math.abs(pnl).toFixed(2)}`}
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top left, #0a192f 0%, #050a14 55%, #04070e 100%)",
    color: "#e2e8f0",
    padding: "20px 24px 36px",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    boxSizing: "border-box",
  },
  navbar: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 14,
    padding: "12px 16px",
    marginBottom: 20,
    backgroundColor: "rgba(9, 16, 30, 0.85)",
    border: "1px solid rgba(34, 211, 238, 0.25)",
    borderRadius: 14,
    boxShadow: "0 0 20px rgba(6, 182, 212, 0.12)",
  },
  navLeft: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(6, 182, 212, 0.14)",
    border: "1px solid rgba(34, 211, 238, 0.55)",
    color: "#22d3ee",
    fontWeight: 800,
    fontSize: 15,
    boxShadow: "0 0 12px rgba(34, 211, 238, 0.28)",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  brandTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 800,
    letterSpacing: 0.6,
    color: "#e2f1ff",
  },
  brandSub: {
    fontSize: 11.5,
    color: "#94a3b8",
    marginTop: 2,
  },
  liveBadge: {
    fontSize: 10.5,
    fontWeight: 800,
    padding: "2px 9px",
    borderRadius: 999,
    border: "1px solid",
    letterSpacing: 0.5,
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  navBtn: {
    padding: "7px 13px",
    borderRadius: 10,
    border: "1px solid",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
  },
  closeAllBtn: {
    padding: "7px 13px",
    borderRadius: 10,
    border: "1px solid rgba(244, 63, 94, 0.55)",
    backgroundColor: "rgba(244, 63, 94, 0.14)",
    color: "#fda4af",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
  },
  adminPill: {
    padding: "6px 12px",
    borderRadius: 10,
    border: "1px solid rgba(250, 204, 21, 0.55)",
    backgroundColor: "rgba(250, 204, 21, 0.08)",
    color: "#fde047",
    fontSize: 11.5,
    fontWeight: 800,
    letterSpacing: 0.5,
  },
  logoutBtn: {
    padding: "7px 12px",
    borderRadius: 10,
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "#cbd5e1",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 14,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: "rgba(11, 20, 36, 0.85)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    borderRadius: 14,
    padding: "14px 18px",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#94a3b8",
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 26,
    fontWeight: 800,
  },
  rekapRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  rekapBtn: {
    padding: "5px 12px",
    borderRadius: 8,
    border: "1px solid #334155",
    backgroundColor: "#070d19",
    color: "#94a3b8",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
  },
  rekapBtnActive: {
    borderColor: "#a78bfa",
    backgroundColor: "rgba(139, 92, 246, 0.25)",
    color: "#ede9fe",
  },
  botGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
    gap: 16,
  },
  botCard: {
    backgroundColor: "rgba(12, 21, 38, 0.92)",
    border: "1px solid",
    borderRadius: 16,
    padding: "18px 18px 16px",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    transition: "all 0.2s ease",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  nameRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    display: "inline-block",
    flexShrink: 0,
  },
  botName: {
    margin: 0,
    fontSize: 18,
    fontWeight: 800,
    color: "#f8fafc",
  },
  botSubtitle: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 4,
  },
  pillToggle: {
    padding: "6px 12px",
    borderRadius: 999,
    border: "1px solid",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 0.4,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  innerBox: {
    backgroundColor: "#070d19",
    border: "1px solid rgba(51, 65, 85, 0.45)",
    borderRadius: 12,
    padding: "12px 14px",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px 16px",
  },
  innerLabel: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: 0.6,
    color: "#64748b",
    marginBottom: 4,
  },
  innerValWhite: {
    fontSize: 13,
    fontWeight: 700,
    color: "#e2e8f0",
    fontFamily:
      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  innerValCyan: {
    fontSize: 13,
    fontWeight: 700,
    color: "#38bdf8",
    fontFamily:
      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  innerValAmber: {
    fontSize: 13,
    fontWeight: 800,
    color: "#fbbf24",
    fontFamily:
      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 2,
  },
  winRateText: {
    fontSize: 12.5,
    color: "#94a3b8",
    fontFamily:
      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  tradeCount: {
    color: "#64748b",
  },
  pnlText: {
    fontSize: 15.5,
    fontWeight: 800,
    fontFamily:
      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
};
