import { activityHeatmap } from "../services/activityService.js";
import { getUserStreak } from "../services/streakService.js";
import { buildExport } from "../services/exportService.js";
import { toDayKey } from "../domain/dates.js";

/** Lets Excel detect UTF-8 when opening the CSV. */
const UTF8_BOM = "\uFEFF";

export const streakController = async (req, res) => {
  res.json({ streak: await getUserStreak(req.userId) });
};

export const heatmapController = async (req, res) => {
  const { today, days, offset } = req.valid.query;
  const cells = await activityHeatmap({
    userId: req.userId,
    today: today ?? toDayKey(new Date()),
    days,
    utcOffsetMinutes: offset,
  });
  res.json({ days: cells });
};

export const exportController = async (req, res) => {
  const { kind } = req.valid.params;
  const csv = await buildExport({ userId: req.userId, kind });
  const stamp = toDayKey(new Date());
  res
    .set("Content-Type", "text/csv; charset=utf-8")
    .set("Content-Disposition", `attachment; filename="habitflow-${kind}-${stamp}.csv"`)
    .set("Cache-Control", "no-store")
    .send(`${UTF8_BOM}${csv}`);
};
