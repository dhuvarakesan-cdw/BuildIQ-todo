import { createTask, validateTaskInput } from '../tasks.js';

/** FEAT-001, TASK-006, AC-008: defaults blank optional fields and trims the title. */
test('creates a title-only task with Pending status and empty optional fields', () => {
  const task = createTask({
    title: '  Review agenda  ',
    description: '  ',
    dueDate: '  ',
    priority: '  ',
    status: '  ',
  });

  expect(task).toMatchObject({
    title: 'Review agenda',
    description: '',
    dueDate: null,
    priority: null,
    status: 'Pending',
  });
});

/** FEAT-001, TASK-006, AC-008: rejects invalid title, priority, and status together. */
test('reports each invalid field before constructing a task', () => {
  const input = { title: ' \t ', priority: 'Urgent', status: 'Archived' };

  expect(validateTaskInput(input)).toEqual({
    title: 'Title is required.',
    priority: 'Select a valid priority.',
    status: 'Select a valid status.',
  });
  expect(() => createTask(input)).toThrow(TypeError);
});
