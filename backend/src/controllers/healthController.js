import { createLog, deleteLog, listLogs, updateLog } from "../services/healthService.js";
import { serializeHealthLog } from "../serializers/index.js";

export const listHealthLogsController = async (req, res) => {
  const logs = await listLogs({ ...req.valid.query, userId: req.userId });
  res.json({ logs: logs.map(serializeHealthLog) });
};

export const createHealthLogController = async (req, res) => {
  const log = await createLog({ ...req.valid.body, userId: req.userId });
  res.status(201).json({ log: serializeHealthLog(log) });
};

export const updateHealthLogController = async (req, res) => {
  const log = await updateLog({
    ...req.valid.body,
    logId: req.valid.params.logId,
    userId: req.userId,
  });
  res.json({ log: serializeHealthLog(log) });
};

export const deleteHealthLogController = async (req, res) => {
  await deleteLog({ logId: req.valid.params.logId, userId: req.userId });
  res.status(204).end();
};
