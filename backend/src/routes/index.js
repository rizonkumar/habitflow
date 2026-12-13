import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { appConfig } from "../config/env.js";
import { errors } from "../constants/errors.js";
import * as auth from "../controllers/authController.js";
import * as projects from "../controllers/projectController.js";
import * as board from "../controllers/boardController.js";
import * as todos from "../controllers/todoController.js";
import * as health from "../controllers/healthController.js";
import * as habits from "../controllers/habitController.js";
import * as focus from "../controllers/focusController.js";
import * as insights from "../controllers/insightController.js";
import * as authV from "../validators/authValidators.js";
import * as projectV from "../validators/projectValidators.js";
import * as boardV from "../validators/boardValidators.js";
import * as todoV from "../validators/todoValidators.js";
import * as healthV from "../validators/healthValidators.js";
import * as habitV from "../validators/habitValidators.js";
import * as focusV from "../validators/focusValidators.js";
import * as insightV from "../validators/insightValidators.js";

/** Sign-in and sign-up attempts per IP, per 15 minutes. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: appConfig.authRateLimit,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => appConfig.isTest,
  message: { error: errors.common.tooManyRequests },
});

export const apiRouter = Router();
const open = Router();
const api = Router();

open.post("/auth/signup", authLimiter, validate(authV.signUpSchema), auth.signUpController);
open.post("/auth/login", authLimiter, validate(authV.loginSchema), auth.loginController);
open.post("/auth/refresh", auth.refreshController);

api.use(requireAuth);

api.get("/auth/me", auth.meController);
api.patch("/auth/me", validate(authV.updateProfileSchema), auth.updateMeController);
api.post("/auth/logout", auth.logoutController);

api.get("/projects", validate(projectV.listProjectsSchema), projects.listProjectsController);
api.post("/projects", validate(projectV.createProjectSchema), projects.createProjectController);
api.get(
  "/projects/:projectId",
  validate(projectV.projectParamSchema),
  projects.getProjectController,
);
api.patch(
  "/projects/:projectId",
  validate(projectV.updateProjectSchema),
  projects.updateProjectController,
);
api.delete(
  "/projects/:projectId",
  validate(projectV.projectParamSchema),
  projects.deleteProjectController,
);
api.get(
  "/projects/:projectId/members",
  validate(projectV.projectParamSchema),
  projects.listMembersController,
);
api.post(
  "/projects/:projectId/members",
  validate(projectV.addMemberSchema),
  projects.addMemberController,
);
api.patch(
  "/projects/:projectId/members/:memberId",
  validate(projectV.updateRoleSchema),
  projects.updateMemberRoleController,
);
api.delete(
  "/projects/:projectId/members/:memberId",
  validate(projectV.removeMemberSchema),
  projects.removeMemberController,
);

api.get("/board/:projectId", validate(boardV.boardSchema), board.getBoardController);
api.post("/board/:projectId/tasks", validate(boardV.createTaskSchema), board.createTaskController);
api.post(
  "/board/:projectId/columns",
  validate(boardV.createColumnSchema),
  board.createColumnController,
);
api.patch(
  "/board/:projectId/columns/:columnId",
  validate(boardV.updateColumnSchema),
  board.updateColumnController,
);
api.delete(
  "/board/:projectId/columns/:columnId",
  validate(boardV.columnSchema),
  board.deleteColumnController,
);
api.patch("/board/tasks/:taskId", validate(boardV.updateTaskSchema), board.updateTaskController);
api.post("/board/tasks/:taskId/move", validate(boardV.moveTaskSchema), board.moveTaskController);
api.delete("/board/tasks/:taskId", validate(boardV.taskSchema), board.deleteTaskController);

api.get("/todos", validate(todoV.listTodoSchema), todos.listTodosController);
api.post("/todos", validate(todoV.createTodoSchema), todos.createTodoController);
api.patch("/todos/:todoId", validate(todoV.updateTodoSchema), todos.updateTodoController);
api.post("/todos/:todoId/toggle", validate(todoV.toggleTodoSchema), todos.toggleTodoController);
api.delete("/todos/:todoId", validate(todoV.todoSchema), todos.deleteTodoController);

api.get("/health", validate(healthV.listHealthLogsSchema), health.listHealthLogsController);
api.post("/health", validate(healthV.createHealthLogSchema), health.createHealthLogController);
api.patch(
  "/health/:logId",
  validate(healthV.updateHealthLogSchema),
  health.updateHealthLogController,
);
api.delete("/health/:logId", validate(healthV.healthLogSchema), health.deleteHealthLogController);

api.get("/habits", validate(habitV.listHabitsSchema), habits.listHabitsController);
api.post("/habits", validate(habitV.createHabitSchema), habits.createHabitController);
api.patch("/habits/:habitId", validate(habitV.updateHabitSchema), habits.updateHabitController);
api.delete("/habits/:habitId", validate(habitV.habitSchema), habits.deleteHabitController);
api.put("/habits/:habitId/check-ins", validate(habitV.checkInSchema), habits.checkInController);

api.get("/focus", validate(focusV.listSessionsSchema), focus.listSessionsController);
api.post("/focus", validate(focusV.createSessionSchema), focus.createSessionController);
api.delete("/focus/:sessionId", validate(focusV.sessionSchema), focus.deleteSessionController);

api.get("/insights/streak", insights.streakController);
api.get("/insights/heatmap", validate(insightV.heatmapSchema), insights.heatmapController);
api.get("/export/:kind", validate(insightV.exportSchema), insights.exportController);

apiRouter.use(open);
apiRouter.use(api);
