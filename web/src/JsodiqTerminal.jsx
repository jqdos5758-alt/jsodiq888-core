import React, { useState, useEffect } from "react";
import {
  Activity,
  Power,
  ShieldAlert,
  TrendingUp,
  LogOut,
  BarChart3,
  Bot,
  Lock,
  Wifi,
  WifiOff,
} from "lucide-react";

const BRIDGE_URL = "http://localhost:8088";

const FALLBACK_BOTS = [
  {
    id: 1,
    name: "SRZ",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 145.2,
    trades: 6,
  },
  {
    id: 2,
    name: "FollowMoney",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 88.5,
    trades: 4,
  },
  {
    id: 3,
    name: "Jsodiq88FollowDestiny",
    pair: "XAUUSD",
    broker: "Valetax",
    status: "OFF",
    pnl: -12.4,
    trades: 2,
  },
  {
    id: 4,
    name: "Jsodiq88_SMC_PRO",
    pair: "XAUUSD",
    broker: "Valetax",
    status: "ON",
    pnl: 210.0,
    trades: 5,
  },
  {
    id: 5,
    name: "Koboi",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 64.8,
    trades: 3,
  },
  {
    id: 6,
    name: "SMC PRO",
    pair: "XAUUSD",
    broker: "Valetax",
    status: "ON",
    pnl: 95.0,
    trades: 4,
  },
];

export default function JsodiqTerminal() {
  const [role, setRole] = useState(null); // "USER" | "ADMIN" | null
  const [pin, setPin] = useState("");
  const [bots, setBots] = useState(FALLBACK_BOTS);
  const [period, setPeriod] = useState("Harian");
  const [connected, setConnected] = useState(false);

  // Ambil data live dari Bridge setiap 2 detik
  const fetchBots = async () => {
    try {
      const res = await fetch(`${BRIDGE_URL}/api/bots`);
      if (!res.ok) throw new Error("Bridge error");
      const data = await res.json();
      if (data.ok && Array.isArray(data.bots)) {
        setBots(data.bots);
        setConnected(true);
      }
    } catch (err) {
      setConnected(false);
    }
  };

  useEffect(() => {
    fetchBots();
    const timer = setInterval(fetchBots, 2000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = (selectedRole) => {
    setRole(selectedRole);
    setPin("");
  };

  const toggleBot = async (id) => {
    if (role !== "ADMIN") return;
    try {
      const res = await fetch(`${BRIDGE_URL}/api/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.ok) {
        fetchBots();
      }
    } catch (err) {
      console.error("Gagal toggle bot:", err);
    }
  };

  const handleCloseAll = async () => {
    if (role !== "ADMIN") return;
    try {
      const res = await fetch(`${BRIDGE_URL}/api/close-all`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.ok) {
        fetchBots();
      }
    } catch (err) {
      console.error("Gagal close all:", err);
    }
  };

  const totalPnl = bots.reduce((acc, b) => acc + b.pnl, 0);
  const activeCount = bots.filter((b) => b.status === "ON").length;
  const multiplier = period === "Harian" ? 1 : period === "Bulanan" ? 18 : 210;

  if (!role) {
    return (
      <div style={styles.loginPage}>
        <div style={styles.loginCard}>
          <div style={styles.brandBadge}>
            <Activity size={18} color="#00f0ff" />
            <span>JSODIQ888 TERMINAL</span>
          </div>
          <h1 style={styles.loginTitle}>Live Bot Control HUD</h1>
          <p style={styles.loginSub}>
            Pilih mode akses untuk memantau 5 bot XAUUSD MT5.
          </p>
          <input
            type="password"
            placeholder="PIN (opsional untuk preview)"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            style={styles.input}
          />
          <div style={styles.loginButtons}>
            <button style={styles.btnUser} onClick={() => handleLogin("USER")}>
              Masuk sebagai USER
            </button>
            <button
              style={styles.btnAdmin}
              onClick={() => handleLogin("ADMIN")}
            >
              <Lock size={15} /> Masuk sebagai ADMIN
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <div style={styles.brandRow}>
            <Activity size={20} color="#00f0ff" />
            <h1 style={styles.title}>JSODIQ888 TERMINAL</h1>
            <span
              style={role === "ADMIN" ? styles.badgeAdmin : styles.badgeUser}
            >
              {role}
            </span>
            <span style={connected ? styles.badgeOnline : styles.badgeOffline}>
              {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
              {connected ? "BRIDGE LIVE" : "OFFLINE"}
            </span>
          </div>
          <p style={styles.subtitle}>
            Live Monitoring & Remote Control • 5 Bot XAUUSD
          </p>
        </div>

        <div style={styles.headerActions}>
          {role === "ADMIN" && (
            <button style={styles.btnCloseAll} onClick={handleCloseAll}>
              <ShieldAlert size={16} /> CLOSE ALL & OFF
            </button>
          )}
          <button style={styles.btnLogout} onClick={() => setRole(null)}>
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </header>

      <section style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>
            <TrendingUp size={15} color="#00ff9d" /> Profit / Loss ({period})
          </div>
          <div
            style={{
              ...styles.statValue,
              color: totalPnl >= 0 ? "#00ff9d" : "#ff4d6d",
            }}
          >
            {totalPnl >= 0 ? "+" : ""}${(totalPnl * multiplier).toFixed(2)}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>
            <Bot size={15} color="#00f0ff" /> Bot Aktif
          </div>
          <div style={{ ...styles.statValue, color: "#00f0ff" }}>
            {activeCount} / {bots.length}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>
            <BarChart3 size={15} color="#a78bfa" /> Rekap Performa
          </div>
          <div style={styles.periodTabs}>
            {["Harian", "Bulanan", "Tahunan"].map((item) => (
              <button
                key={item}
                onClick={() => setPeriod(item)}
                style={period === item ? styles.tabActive : styles.tab}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section style={styles.botGrid}>
        {bots.map((bot) => (
          <div
            key={bot.id}
            style={{
              ...styles.botCard,
              borderColor: bot.status === "ON" ? "#00f0ff66" : "#334155",
              boxShadow:
                bot.status === "ON" ? "0 0 18px rgba(0,240,255,0.12)" : "none",
            }}
          >
            <div style={styles.botHeader}>
              <div>
                <div style={styles.botName}>{bot.name}</div>
                <div style={styles.botMeta}>
                  {bot.pair} • {bot.broker}
                </div>
              </div>
              <span
                style={bot.status === "ON" ? styles.statusOn : styles.statusOff}
              >
                {bot.status}
              </span>
            </div>

            <div style={styles.botBody}>
              <div>
                <div style={styles.metaLabel}>Floating / {period}</div>
                <div
                  style={{
                    ...styles.botPnl,
                    color: bot.pnl >= 0 ? "#00ff9d" : "#ff4d6d",
                  }}
                >
                  {bot.pnl >= 0 ? "+" : ""}${(bot.pnl * multiplier).toFixed(2)}
                </div>
              </div>
              <div>
                <div style={styles.metaLabel}>Total Trade</div>
                <div style={styles.botTrades}>{bot.trades * multiplier}</div>
              </div>
            </div>

            <button
              onClick={() => toggleBot(bot.id)}
              disabled={role !== "ADMIN"}
              style={{
                ...styles.btnToggle,
                opacity: role === "ADMIN" ? 1 : 0.45,
                cursor: role === "ADMIN" ? "pointer" : "not-allowed",
                background: bot.status === "ON" ? "#ff4d6d22" : "#00ff9d22",
                color: bot.status === "ON" ? "#ff4d6d" : "#00ff9d",
                borderColor: bot.status === "ON" ? "#ff4d6d66" : "#00ff9d66",
              }}
            >
              <Power size={15} />
              {bot.status === "ON" ? "Matikan Bot (OFF)" : "Nyalakan Bot (ON)"}
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "radial-gradient(circle at top, #0f172a 0%, #050811 65%)",
    color: "#e2e8f0",
    fontFamily: "system-ui, -apple-system, sans-serif",
    padding: "24px",
  },
  loginPage: {
    minHeight: "100vh",
    background: "radial-gradient(circle at center, #0f172a 0%, #050811 70%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  loginCard: {
    width: "100%",
    maxWidth: "400px",
    background: "#0b1120",
    border: "1px solid #00f0ff44",
    boxShadow: "0 0 30px rgba(0,240,255,0.12)",
    borderRadius: "16px",
    padding: "28px",
    color: "#f8fafc",
  },
  brandBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    color: "#00f0ff",
    fontWeight: 700,
    fontSize: "13px",
    letterSpacing: "1px",
    marginBottom: "12px",
  },
  loginTitle: { margin: "0 0 6px", fontSize: "24px" },
  loginSub: { margin: "0 0 20px", color: "#94a3b8", fontSize: "14px" },
  input: {
    width: "100%",
    padding: "11px 12px",
    borderRadius: "10px",
    border: "1px solid #334155",
    background: "#050811",
    color: "#f8fafc",
    marginBottom: "14px",
    boxSizing: "border-box",
  },
  loginButtons: { display: "flex", flexDirection: "column", gap: "10px" },
  btnUser: {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #334155",
    background: "#1e293b",
    color: "#e2e8f0",
    fontWeight: 600,
    cursor: "pointer",
  },
  btnAdmin: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #00f0ff88",
    background: "#00f0ff1f",
    color: "#00f0ff",
    fontWeight: 700,
    cursor: "pointer",
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    marginBottom: "24px",
    paddingBottom: "16px",
    borderBottom: "1px solid #1e293b",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  title: { margin: 0, fontSize: "22px", letterSpacing: "0.8px" },
  subtitle: { margin: "4px 0 0", color: "#94a3b8", fontSize: "13px" },
  badgeAdmin: {
    fontSize: "11px",
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: "999px",
    background: "#00f0ff22",
    color: "#00f0ff",
    border: "1px solid #00f0ff55",
  },
  badgeUser: {
    fontSize: "11px",
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: "999px",
    background: "#334155",
    color: "#cbd5e1",
  },
  badgeOnline: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "11px",
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: "999px",
    background: "#00ff9d22",
    color: "#00ff9d",
    border: "1px solid #00ff9d55",
  },
  badgeOffline: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "11px",
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: "999px",
    background: "#ff4d6d22",
    color: "#ff4d6d",
    border: "1px solid #ff4d6d55",
  },
  headerActions: { display: "flex", gap: "10px" },
  btnCloseAll: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1px solid #ff4d6d88",
    background: "#ff4d6d22",
    color: "#ff4d6d",
    fontWeight: 700,
    cursor: "pointer",
  },
  btnLogout: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1px solid #334155",
    background: "#0f172a",
    color: "#cbd5e1",
    cursor: "pointer",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  statCard: {
    background: "#0b1120",
    border: "1px solid #1e293b",
    borderRadius: "14px",
    padding: "18px",
  },
  statLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "#94a3b8",
    fontSize: "13px",
    marginBottom: "10px",
  },
  statValue: { fontSize: "26px", fontWeight: 700 },
  periodTabs: { display: "flex", gap: "6px", flexWrap: "wrap" },
  tab: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid #334155",
    background: "#050811",
    color: "#94a3b8",
    cursor: "pointer",
    fontSize: "12px",
  },
  tabActive: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid #a78bfa",
    background: "#a78bfa22",
    color: "#c4b5fd",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 700,
  },
  botGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "16px",
  },
  botCard: {
    background: "#0b1120",
    border: "1px solid #334155",
    borderRadius: "14px",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  botHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  botName: { fontWeight: 700, fontSize: "16px", color: "#f8fafc" },
  botMeta: { fontSize: "12px", color: "#94a3b8", marginTop: "2px" },
  statusOn: {
    fontSize: "11px",
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: "999px",
    background: "#00ff9d22",
    color: "#00ff9d",
    border: "1px solid #00ff9d55",
  },
  statusOff: {
    fontSize: "11px",
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: "999px",
    background: "#ff4d6d22",
    color: "#ff4d6d",
    border: "1px solid #ff4d6d55",
  },
  botBody: { display: "flex", justifyContent: "space-between" },
  metaLabel: { fontSize: "11px", color: "#64748b", marginBottom: "4px" },
  botPnl: { fontSize: "18px", fontWeight: 700 },
  botTrades: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#e2e8f0",
    textAlign: "right",
  },
  btnToggle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "10px",
    borderRadius: "10px",
    border: "1px solid",
    fontWeight: 600,
    fontSize: "13px",
  },
};
