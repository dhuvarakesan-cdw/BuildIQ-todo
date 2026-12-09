import { DEFAULT_TASK_STATUS, TASK_PRIORITIES, TASK_STATUSES } from '../constants/tasks.js';

function trimField(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeChoice(value, fallback) {
  return typeof value === 'string' ? value.trim() || fallback : value ?? fallback;
}

export function normalizeTaskInput({ title, description, dueDate, priority, status } = {}) {
  return {
    title: trimField(title),
    description: trimField(description),
    dueDate: trimField(dueDate) || null,
    priority: normalizeChoice(priority, null),
    status: normalizeChoice(status, DEFAULT_TASK_STATUS),
  };
}

function validateTaskFields({ title, priority, status }) {
  const errors = {};

  if (!title) {
    errors.title = 'Title is required.';
  }
  if (priority !== null && !TASK_PRIORITIES.includes(priority)) {
    errors.priority = 'Select a valid priority.';
  }
  if (!TASK_STATUSES.includes(status)) {
    errors.status = 'Select a valid status.';
  }

  return errors;
}

export function validateTaskInput(input) {
  return validateTaskFields(normalizeTaskInput(input));
}

export function createTask(input) {
  const fields = normalizeTaskInput(input);
  const [error] = Object.values(validateTaskFields(fields));

  if (error) {
    throw new TypeError(error);
  }

  const timestamp = new Date().toISOString();

  return {
    id: globalThis.crypto.randomUUID(),
    ...fields,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
