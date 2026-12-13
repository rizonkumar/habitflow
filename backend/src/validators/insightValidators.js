import { z } from "zod";
import { todayQuery } from "./common.js";
import { EXPORT_KINDS } from "../services/exportService.js";

export const heatmapSchema = z.object({
  query: todayQuery.extend({
    days: z.coerce.number().int().min(7).max(371).default(182),
    /** Minutes to add to UTC to get the user's local time (e.g. 330 for IST). */
    offset: z.coerce.number().int().min(-840).max(840).default(0),
  }),
});

export const exportSchema = z.object({
  params: z.object({ kind: z.enum(EXPORT_KINDS) }),
});
