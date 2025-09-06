// Vercel Serverless Function (Node.js)
// 役割：フロントから受けたJSONを n8n Webhook にサーバ間POSTし、レスポンス(report)をそのまま返却。
// dev では最小ログ（PIIは伏字）。prod ではPIIログは出さない。

export default async function handler(req, res) {
    if (req.method !== "POST") {
      res.setHeader("Cache-Control", "no-store");
      return res.status(405).json({ error: "Method Not Allowed" });
    }
  
    const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
    const DEBUG = process.env.DEBUG === "1";
  
    if (!N8N_WEBHOOK_URL) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(500).json({ error: "N8N_WEBHOOK_URL is not set" });
    }
  
    try {
      const body = req.body || {};
      // マスク表示用ログ（devのみ）
      if (DEBUG) {
        const maskedName = mask(body?.targetName);
        console.log("[DPR] relay -> n8n", {
          targetName: maskedName,
          workSummaryLen: (body?.workSummary || "").length,
          itemsCount: Array.isArray(body?.items) ? body.items.length : 0,
        });
      }
  
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 55_000); // Hobbyの余裕を見て55s
  
      const upstream = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      }).finally(() => clearTimeout(timeout));
  
      if (!upstream.ok) {
        const text = await upstream.text().catch(() => "");
        throw new Error(`n8n upstream error ${upstream.status}: ${text}`);
      }
  
      const contentType = upstream.headers.get("content-type") || "";
      let payload;
      if (contentType.includes("application/json")) {
        payload = await upstream.json().catch(() => ({}));
      } else {
        // テキスト等に対応
        payload = await upstream.text().catch(() => "");
      }

      // 上流の様々な形式に対応して report を抽出
      const getFirstNonEmptyString = (arr) => arr.find((v) => typeof v === "string" && v.trim().length > 0) || "";
      const pickReport = (obj) => {
        if (!obj || typeof obj !== "object") return "";
        const candidate = getFirstNonEmptyString([
          obj.report,
          obj.output,
          obj.formatted,
          obj.text,
          obj.response,
          obj.content,
        ]);
        return candidate.trim();
      };

      let report = "";
      if (typeof payload === "string") {
        report = payload.trim();
      } else if (Array.isArray(payload)) {
        for (const el of payload) {
          if (typeof el === "string" && el.trim()) { report = el.trim(); break; }
          const cand = pickReport(el);
          if (cand) { report = cand; break; }
        }
      } else {
        report = pickReport(payload);
      }

      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ report });
    } catch (err) {
      console.error("[DPR] API error:", err?.message || err);
      res.setHeader("Cache-Control", "no-store");
      return res.status(502).json({ error: "Upstream error or timeout" });
    }
  }
  
  function mask(str) {
    if (!str) return "";
    const s = String(str).trim();
    if (!s) return "";
    return s.charAt(0) + "***";
  }
  
