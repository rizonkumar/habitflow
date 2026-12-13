import { createSession, deleteSession, listSessions } from "../services/focusService.js";
import { serializeFocusSession } from "../serializers/index.js";

export const listSessionsController = async (req, res) => {
  const sessions = await listSessions({ ...req.valid.query, userId: req.userId });
  res.json({ sessions: sessions.map(serializeFocusSession) });
};

export const createSessionController = async (req, res) => {
  const session = await createSession({ ...req.valid.body, userId: req.userId });
  await session.populate("todoId", "title");
  res.status(201).json({ session: serializeFocusSession(session) });
};

export const deleteSessionController = async (req, res) => {
  await deleteSession({ sessionId: req.valid.params.sessionId, userId: req.userId });
  res.status(204).end();
};
