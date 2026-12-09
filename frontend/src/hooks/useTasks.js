import { useRef, useState } from 'react';
import {
  createTask as buildTask,
  normalizeTaskInput,
  validateTaskInput,
} from '../utils/tasks.js';

function missingTask() {
  return { ok: false, errors: { id: 'Task not found.' } };
}

export default function useTasks() {
  const [tasks, setTasks] = useState([]);
  const queuedTasks = useRef(tasks);

  function commitTasks(nextTasks) {
    queuedTasks.current = nextTasks;
    setTasks(nextTasks);
  }

  function getTaskById(id) {
    return tasks.find((task) => task.id === id);
  }

  function createTask(input) {
    const fields = normalizeTaskInput(input ?? {});
    const errors = validateTaskInput(fields);

    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    const task = buildTask(fields);
    commitTasks([...queuedTasks.current, task]);
    return { ok: true, task };
  }

  function updateTask(id, changes) {
    const currentTasks = queuedTasks.current;
    const existing = currentTasks.find((task) => task.id === id);

    if (!existing) {
      return missingTask();
    }

    const fields = normalizeTaskInput({ ...existing, ...changes });
    const errors = validateTaskInput(fields);

    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    const task = { ...existing, ...fields, updatedAt: new Date().toISOString() };
    commitTasks(currentTasks.map((current) => (current.id === id ? task : current)));
    return { ok: true, task };
  }

  function deleteTask(id) {
    const currentTasks = queuedTasks.current;
    const task = currentTasks.find((current) => current.id === id);

    if (!task) {
      return missingTask();
    }

    commitTasks(currentTasks.filter((current) => current.id !== id));
    return { ok: true, task };
  }

  return { tasks, createTask, updateTask, deleteTask, getTaskById };
}
