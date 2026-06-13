import { Router, type IRouter } from "express";

const router: IRouter = Router();

interface SyncEntry {
  data: unknown;
  updatedAt: string;
}

const store = new Map<string, SyncEntry>();

router.post("/sync/push", (req, res) => {
  const { shareCode, data } = req.body as { shareCode?: string; data?: unknown };
  if (!shareCode || typeof shareCode !== "string" || !/^[A-Z0-9]{4,8}$/.test(shareCode)) {
    res.status(400).json({ error: "Ogiltig delningskod" });
    return;
  }
  if (!data || typeof data !== "object") {
    res.status(400).json({ error: "Projektdata saknas" });
    return;
  }
  store.set(shareCode, { data, updatedAt: new Date().toISOString() });
  res.json({ ok: true, shareCode, updatedAt: store.get(shareCode)!.updatedAt });
});

router.get("/sync/:code", (req, res) => {
  const code = (req.params["code"] ?? "").toUpperCase();
  const entry = store.get(code);
  if (!entry) {
    res.status(404).json({ error: "Ingen data hittades för denna kod" });
    return;
  }
  res.json({ ok: true, data: entry.data, updatedAt: entry.updatedAt });
});

export default router;
