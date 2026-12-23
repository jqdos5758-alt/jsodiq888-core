const http = require("http");

const PORT = 8088;

// Penyimpanan sementara status 5 bot (nanti disinkronkan langsung dari EA MT5 via WebRequest)
let botStates = {
  1: {
    id: 1,
    name: "SRZ",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 145.2,
    trades: 6,
    lastUpdate: new Date().toISOString(),
  },
  2: {
    id: 2,
    name: "FollowMoney",
    pair: "XAUUSD",
    broker: "HFM",
    status: "ON",
    pnl: 88.5,
    trades: 4,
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
    lastUpdate: new Date().toISOString(),
  },
};

const sendJson = (res, statusCode, data) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
};

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  // 1. Dashboard React mengambil daftar & status terbaru 5 bot
  if (req.method === "GET" && req.url === "/api/bots") {
    return sendJson(res, 200, { ok: true, bots: Object.values(botStates) });
  }

  // 2. Dashboard React atau MT5 mengirim perintah / update data
  if (req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const payload = JSON.parse(body || "{}");

        // Toggle ON/OFF dari Dashboard
        if (req.url === "/api/toggle" && payload.id && botStates[payload.id]) {
          const target = botStates[payload.id];
          target.status = target.status === "ON" ? "OFF" : "ON";
          target.lastUpdate = new Date().toISOString();
          console.log(`[CONTROL] Bot ${target.name} -> ${target.status}`);
          return sendJson(res, 200, { ok: true, bot: target });
        }

        // Close All & OFF semua bot dari Dashboard
        if (req.url === "/api/close-all") {
          Object.values(botStates).forEach((b) => {
            b.status = "OFF";
            b.lastUpdate = new Date().toISOString();
          });
          console.log("[CONTROL] CLOSE ALL & OFF dikirim ke semua bot!");
          return sendJson(res, 200, {
            ok: true,
            bots: Object.values(botStates),
          });
        }

        // Endpoint untuk EA MT5 mengirim update live (PnL, trades, dll)
        if (
          req.url === "/api/mt5/update" &&
          payload.id &&
          botStates[payload.id]
        ) {
          const target = botStates[payload.id];
          if (typeof payload.pnl === "number") target.pnl = payload.pnl;
          if (typeof payload.trades === "number")
            target.trades = payload.trades;
          target.lastUpdate = new Date().toISOString();
          return sendJson(res, 200, { ok: true, command: target.status });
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
