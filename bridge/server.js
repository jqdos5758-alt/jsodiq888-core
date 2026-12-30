const http = require("http");

const PORT = 8088;

// Status global untuk kontrol manage trade manual (Auto-SL & BE+/Trailing)
let manageManual = true;
let autoSLPts = 750;

let botStates = {
  1: {
    id: 1,
    name: "SRZ",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 145.2,
    trades: 6,
    openPos: 0,
    floating: 0,
    spread: null,
    session: "16:00-23:00",
    hudStatus: "Menunggu sync telemetri dari MT5...",
    zoneDist: "",
    lastUpdate: new Date().toISOString(),
  },
  2: {
    id: 2,
    name: "FollowMoney",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 0,
    trades: 0,
    openPos: 0,
    floating: 0,
    spread: null,
    session: "",
    hudStatus: "",
    zoneDist: "",
    lastUpdate: new Date().toISOString(),
  },
  3: {
    id: 3,
    name: "Jsodiq88FollowDestiny",
    pair: "XAUUSD",
    broker: "Valetax",
    status: "OFF",
    pnl: -12.4,
    trades: 2,
    openPos: 0,
    floating: 0,
    spread: null,
    session: "",
    hudStatus: "",
    zoneDist: "",
    lastUpdate: new Date().toISOString(),
  },
  4: {
    id: 4,
    name: "Jsodiq88_SMC_PRO",
    pair: "XAUUSD",
    broker: "Valetax",
    status: "ON",
    pnl: 210.0,
    trades: 5,
    openPos: 0,
    floating: 0,
    spread: null,
    session: "",
    hudStatus: "",
    zoneDist: "",
    lastUpdate: new Date().toISOString(),
  },
  5: {
    id: 5,
    name: "Koboi",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 64.8,
    trades: 3,
    openPos: 0,
    floating: 0,
    spread: null,
    session: "",
    hudStatus: "",
    zoneDist: "",
    lastUpdate: new Date().toISOString(),
  },
  6: {
    id: 6,
    name: "SMC PRO",
    pair: "XAUUSD",
    broker: "Valetax",
    status: "ON",
    pnl: 95.0,
    trades: 4,
    openPos: 0,
    floating: 0,
    spread: null,
    session: "",
    hudStatus: "",
    zoneDist: "",
    lastUpdate: new Date().toISOString(),
  },
};

const sendJson = (res, statusCode, data) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Headers": "Content-Type, bypass-tunnel-reminder",
  });
  res.end(JSON.stringify(data));
};

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  // 1. Dashboard React mengambil daftar bot + status manageManual
  const cleanUrl = (req.url || "").split("?")[0].replace(/\/+$/, "") || "/";

  if (req.method === "GET" && (cleanUrl === "/api/bots" || cleanUrl === "/")) {
    return sendJson(res, 200, {
      ok: true,
      bots: Object.values(botStates),
      manageManual,
      autoSLPts,
    });
  }

  // 2. Dashboard React atau MT5 mengirim perintah / update data
  if (req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const payload = JSON.parse(body || "{}");

        // Toggle ON/OFF per bot
        if (req.url === "/api/toggle" && payload.id && botStates[payload.id]) {
          const target = botStates[payload.id];
          target.status = target.status === "ON" ? "OFF" : "ON";
          target.lastUpdate = new Date().toISOString();
          console.log(`[CONTROL] Bot ${target.name} -> ${target.status}`);
          return sendJson(res, 200, { ok: true, bot: target });
        }

        // Toggle MANAGE MANUAL ON/OFF
        if (req.url === "/api/manage-manual") {
          manageManual = !manageManual;
          if (typeof payload.autoSLPts === "number" && payload.autoSLPts > 0) {
            autoSLPts = payload.autoSLPts;
          }
          console.log(
            `[CONTROL] MANAGE MANUAL -> ${manageManual ? "ON" : "OFF"} (Auto-SL: ${autoSLPts} pts)`,
          );
          return sendJson(res, 200, { ok: true, manageManual, autoSLPts });
        }

        // Close All & OFF semua bot
        if (req.url === "/api/close-all") {
          Object.values(botStates).forEach((b) => {
            b.status = "OFF";
            b.lastUpdate = new Date().toISOString();
          });
          console.log("[CONTROL] CLOSE ALL & OFF dikirim ke semua bot!");
          return sendJson(res, 200, {
            ok: true,
            bots: Object.values(botStates),
            manageManual,
            autoSLPts,
          });
        }

        // Endpoint EA MT5 mengirim update live + telemetri HUD + menerima perintah & flag manageManual
        if (
          req.url === "/api/mt5/update" &&
          payload.id &&
          botStates[payload.id]
        ) {
          const target = botStates[payload.id];
          if (typeof payload.pnl === "number") target.pnl = payload.pnl;
          if (typeof payload.trades === "number")
            target.trades = payload.trades;

          // Simpan telemetri real-time untuk innerBox
          if (typeof payload.openPos === "number")
            target.openPos = payload.openPos;
          if (typeof payload.floating === "number")
            target.floating = payload.floating;
          if (typeof payload.spread === "number")
            target.spread = payload.spread;
          if (typeof payload.session === "string" && payload.session.length > 0)
            target.session = payload.session;
          if (
            typeof payload.hudStatus === "string" &&
            payload.hudStatus.length > 0
          )
            target.hudStatus = payload.hudStatus;
          if (
            typeof payload.zoneDist === "string" &&
            payload.zoneDist.length > 0
          )
            target.zoneDist = payload.zoneDist;

          target.lastUpdate = new Date().toISOString();
          return sendJson(res, 200, {
            ok: true,
            command: target.status,
            manageManual,
            autoSLPts,
          });
        }

        return sendJson(res, 404, {
          ok: false,
          error: "Endpoint tidak ditemukan",
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: "Format JSON tidak valid",
        });
      }
    });
    return;
  }

  sendJson(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`🚀 JSODIQ888 Bridge aktif di http://localhost:${PORT}`);
});
