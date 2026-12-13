import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/userModel.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { appConfig } from "../config/env.js";

const BCRYPT_ROUNDS = 12;

/**
 * A real hash compared against when the email is unknown, so a failed login
 * takes the same time whether or not the account exists.
 */
const TIMING_DUMMY_HASH = bcrypt.hashSync("timing-equaliser", BCRYPT_ROUNDS);

const issueTokens = (user) => ({
  accessToken: jwt.sign({ sub: user.id }, appConfig.jwtSecret, {
    expiresIn: `${appConfig.accessTokenTtlMinutes}m`,
  }),
  refreshToken: jwt.sign(
    { sub: user.id, ver: user.refreshTokenVersion },
    appConfig.jwtRefreshSecret,
    { expiresIn: `${appConfig.refreshTokenTtlDays}d` },
  ),
});

export const signUp = async ({ name, email, password }) => {
  if (await User.exists({ email })) throw fail(errors.auth.emailInUse);

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({ name, email, passwordHash });
  return { user, tokens: issueTokens(user) };
};

export const logIn = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");
  const matches = await bcrypt.compare(password, user?.passwordHash ?? TIMING_DUMMY_HASH);
  if (!user || !matches) throw fail(errors.auth.badCredentials);
  return { user, tokens: issueTokens(user) };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw fail(errors.auth.notFound);
  return user;
};

export const updateProfile = async (userId, { name, preferences }) => {
  const user = await getCurrentUser(userId);
  if (name !== undefined) user.name = name;
  if (preferences) {
    for (const [key, value] of Object.entries(preferences)) {
      if (value !== undefined) user.preferences[key] = value;
    }
  }
  await user.save();
  return user;
};

export const refreshSession = async (refreshToken) => {
  let payload;
  try {
    payload = jwt.verify(refreshToken, appConfig.jwtRefreshSecret);
  } catch {
    throw fail(errors.auth.invalidToken);
  }
  const user = await User.findById(payload.sub);
  if (!user || user.refreshTokenVersion !== payload.ver) {
    throw fail(errors.auth.invalidToken);
  }
  return { user, tokens: issueTokens(user) };
};

/** Sign out everywhere: every refresh token issued so far stops working. */
export const revokeRefresh = async (userId) => {
  await User.findByIdAndUpdate(userId, { $inc: { refreshTokenVersion: 1 } });
};
