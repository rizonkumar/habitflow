import {
  getCurrentUser,
  logIn,
  refreshSession,
  revokeRefresh,
  signUp,
  updateProfile,
} from "../services/authService.js";
import { serializeUser } from "../serializers/index.js";
import { appConfig } from "../config/env.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";

const REFRESH_COOKIE = "refreshToken";

const cookieOptions = {
  httpOnly: true,
  sameSite: appConfig.cookieSameSite,
  secure: appConfig.isProduction || appConfig.cookieSameSite === "none",
  path: "/api/auth",
};

const startSession = (res, { user, tokens }, status = 200) => {
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...cookieOptions,
    maxAge: appConfig.refreshTokenTtlDays * 24 * 60 * 60 * 1000,
  });
  res.status(status).json({ user: serializeUser(user), token: tokens.accessToken });
};

export const signUpController = async (req, res) => {
  startSession(res, await signUp(req.valid.body), 201);
};

export const loginController = async (req, res) => {
  startSession(res, await logIn(req.valid.body));
};

export const refreshController = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw fail(errors.auth.missingToken);
  startSession(res, await refreshSession(token));
};

export const logoutController = async (req, res) => {
  await revokeRefresh(req.userId);
  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  res.status(204).end();
};

export const meController = async (req, res) => {
  res.json({ user: serializeUser(await getCurrentUser(req.userId)) });
};

export const updateMeController = async (req, res) => {
  res.json({ user: serializeUser(await updateProfile(req.userId, req.valid.body)) });
};
