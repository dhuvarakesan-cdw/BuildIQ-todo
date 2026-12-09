export const DEFAULT_TASK_STATUS = 'Pending';

export const TASK_STATUSES = Object.freeze(
  /** @type {const} */ ([DEFAULT_TASK_STATUS, 'In Progress', 'Completed']),
);

export const TASK_PRIORITIES = Object.freeze(
  /** @type {const} */ (['Low', 'Medium', 'High']),
);

/**
 * @typedef {object} Task
 * @property {string} id - Task UUID.
 * @property {string} title - Trimmed, non-empty task title.
 * @property {string} description - Trimmed task description, or an empty string if unset.
 * @property {string|null} dueDate - Due date in YYYY-MM-DD format, or null if unset.
 * @property {(typeof TASK_PRIORITIES)[number]|null} priority - Priority, or null if unset.
 * @property {(typeof TASK_STATUSES)[number]} status - Current task status.
 * @property {string} createdAt - ISO 8601 creation timestamp.
 * @property {string} updatedAt - ISO 8601 last-update timestamp.
 */
