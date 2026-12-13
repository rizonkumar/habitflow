import {
  createTodo,
  deleteTodo,
  listTodos,
  setTodoStatus,
  updateTodo,
} from "../services/todoService.js";
import { serializeTodo } from "../serializers/index.js";

export const listTodosController = async (req, res) => {
  const todos = await listTodos({ ...req.valid.query, ownerId: req.userId });
  res.json({ todos: todos.map(serializeTodo) });
};

export const createTodoController = async (req, res) => {
  const todo = await createTodo({ ...req.valid.body, ownerId: req.userId });
  res.status(201).json({ todo: serializeTodo(todo) });
};

export const updateTodoController = async (req, res) => {
  const todo = await updateTodo({
    ...req.valid.body,
    todoId: req.valid.params.todoId,
    ownerId: req.userId,
  });
  res.json({ todo: serializeTodo(todo) });
};

export const toggleTodoController = async (req, res) => {
  const { todo, next } = await setTodoStatus({
    todoId: req.valid.params.todoId,
    ownerId: req.userId,
    status: req.valid.body.status,
  });
  res.json({ todo: serializeTodo(todo), next: next ? serializeTodo(next) : null });
};

export const deleteTodoController = async (req, res) => {
  await deleteTodo({ todoId: req.valid.params.todoId, ownerId: req.userId });
  res.status(204).end();
};
