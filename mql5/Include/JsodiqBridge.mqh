//+------------------------------------------------------------------+
//| JsodiqBridge.mqh - Connector 2 Arah MT5 <-> JSODIQ888 Bridge     |
//+------------------------------------------------------------------+
#property strict

string JSODIQ_BASE_URL = "http://127.0.0.1:8088";

// Kirim update PnL & jumlah trade + cek apakah EA harus ON/OFF/CLOSE ALL
string JsodiqSync(int botId, string botName)
{
   double floatingPnL = 0.0;
   int totalTrades = 0;

   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong ticket = PositionGetTicket(i);
      if(ticket > 0)
      {
         floatingPnL += PositionGetDouble(POSITION_PROFIT);
         totalTrades++;
      }
   }

   string json = StringFormat("{\"id\":%d,\"name\":\"%s\",\"status\":\"ON\",\"pnl\":%.2f,\"trades\":%d}", botId, botName, floatingPnL, totalTrades);

   char data[];
   char result[];
   string resultHeaders;
   StringToCharArray(json, data, 0, WHOLE_ARRAY, CP_UTF8);
   int len = ArraySize(data);
   if(len > 0 && data[len - 1] == 0) ArrayResize(data, len - 1);

   string headers = "Content-Type: application/json\r\n";
   int res = WebRequest("POST", JSODIQ_BASE_URL + "/api/mt5/update", headers, 2000, data, result, resultHeaders);

   if(res == 200)
   {
      string resp = CharArrayToString(result);
      if(StringFind(resp, "CLOSE_ALL") >= 0) return "CLOSE_ALL";
      if(StringFind(resp, "\"status\":\"OFF\"") >= 0) return "OFF";
   }
   return "ON";
}

// Tutup semua posisi terbuka (untuk tombol CLOSE ALL & OFF dari dashboard)
void JsodiqCloseAll()
{
   for(int i = PositionsTotal() - 1; i >= 0; i--)
   {
      ulong ticket = PositionGetTicket(i);
      if(ticket > 0)
      {
         MqlTradeRequest req;
         MqlTradeResult  res;
         ZeroMemory(req);
         ZeroMemory(res);

         req.action    = TRADE_ACTION_DEAL;
         req.position  = ticket;
         req.symbol    = PositionGetString(POSITION_SYMBOL);
         req.volume    = PositionGetDouble(POSITION_VOLUME);
         long type     = PositionGetInteger(POSITION_TYPE);
         req.type      = (type == POSITION_TYPE_BUY) ? ORDER_TYPE_SELL : ORDER_TYPE_BUY;
         req.price     = (req.type == ORDER_TYPE_SELL) ? SymbolInfoDouble(req.symbol, SYMBOL_BID) : SymbolInfoDouble(req.symbol, SYMBOL_ASK);
         req.deviation = 20;
         OrderSend(req, res);
      }
   }
}
