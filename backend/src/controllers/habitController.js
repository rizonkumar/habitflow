import {
  createHabit,
  deleteHabit,
  listHabits,
  setCheckIn,
  updateHabit,
} from "../services/habitService.js";
import { serializeHabit } from "../serializers/index.js";
import { toDayKey } from "../domain/dates.js";

const todayOf = (req) => req.valid.query.today ?? toDayKey(new Date());

export const listHabitsController = async (req, res) => {
  const habits = await listHabits({
    userId: req.userId,
    today: todayOf(req),
    includeArchived: req.valid.query.archived,
  });
  res.json({ habits: habits.map(serializeHabit) });
};

export const createHabitController = async (req, res) => {
  const habit = await createHabit({ ...req.valid.body, userId: req.userId });
  res.status(201).json({ habit: serializeHabit({ habit }) });
};

export const updateHabitController = async (req, res) => {
  const habit = await updateHabit({
    ...req.valid.body,
    habitId: req.valid.params.habitId,
    userId: req.userId,
  });
  res.json({ habit: serializeHabit({ habit }) });
};

export const deleteHabitController = async (req, res) => {
  await deleteHabit({ habitId: req.valid.params.habitId, userId: req.userId });
  res.status(204).end();
};

export const checkInController = async (req, res) => {
  const result = await setCheckIn({
    ...req.valid.body,
    habitId: req.valid.params.habitId,
    userId: req.userId,
  });
  res.json({ habit: serializeHabit(result) });
};
