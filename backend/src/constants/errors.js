/**
 * Every error the API can answer with, grouped by area. Services throw these
 * through `fail()` so status codes and wording stay consistent.
 */
export const errors = Object.freeze({
  common: {
    invalidRequest: { status: 400, message: "Invalid request" },
    invalidId: { status: 400, message: "Invalid id" },
    notFound: { status: 404, message: "Route not found" },
    conflict: { status: 409, message: "This already exists" },
    tooManyRequests: {
      status: 429,
      message: "Too many attempts. Try again in a few minutes.",
    },
    internal: { status: 500, message: "Something went wrong on our side" },
  },
  auth: {
    missingToken: { status: 401, message: "Missing token" },
    invalidToken: { status: 401, message: "Invalid token" },
    emailInUse: { status: 409, message: "Email already in use" },
    badCredentials: { status: 401, message: "Email or password is incorrect" },
    notFound: { status: 404, message: "User not found" },
  },
  project: {
    notFound: { status: 404, message: "Project not found" },
    forbidden: { status: 403, message: "You don't have access to this project" },
    ownerOnly: { status: 403, message: "Only the project owner can do this" },
    adminRequired: { status: 403, message: "Only admins can do this" },
    readOnly: { status: 403, message: "Viewers can't change this project" },
    userNotFound: { status: 404, message: "No user has this email" },
    alreadyMember: { status: 409, message: "This person is already a member" },
    lastAdmin: {
      status: 400,
      message: "A project needs at least one admin",
    },
    memberNotFound: { status: 404, message: "Member not found" },
  },
  board: {
    columnNotFound: { status: 404, message: "Column not found" },
    taskNotFound: { status: 404, message: "Task not found" },
    columnNotEmpty: {
      status: 409,
      message: "Move or delete this column's tasks first",
    },
    assigneeNotMember: {
      status: 400,
      message: "The assignee must be a member of the project",
    },
  },
  todo: {
    notFound: { status: 404, message: "Todo not found" },
  },
  habit: {
    notFound: { status: 404, message: "Habit not found" },
    futureCheckIn: { status: 400, message: "You can't check in a future day" },
  },
  health: {
    notFound: { status: 404, message: "Health log not found" },
    invalidSleep: {
      status: 400,
      message: "Wake time must be after bedtime",
    },
  },
  focus: {
    notFound: { status: 404, message: "Focus session not found" },
  },
});
