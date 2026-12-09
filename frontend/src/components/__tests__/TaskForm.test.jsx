import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import TaskForm from '../TaskForm.jsx';

let container;
let root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function renderForm(onSave) {
  act(() => {
    root.render(<StrictMode><TaskForm onSave={onSave} /></StrictMode>);
  });
  return container.querySelector('form');
}

function typeTitle(form, value) {
  const title = form.elements.namedItem('title');
  const { set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  act(() => {
    set.call(title, value);
    title.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

/** FEAT-001, TASK-006, AC-008: retries a rejected submission with just a title and resets. */
test('clears the focused validation error after a successful title-only retry', () => {
  const onSave = jest.fn()
    .mockReturnValueOnce({ ok: false, errors: { title: 'Title is required.' } })
    .mockReturnValueOnce({ ok: true });
  const form = renderForm(onSave);
  const title = form.elements.namedItem('title');
  const submit = form.querySelector('button[type="submit"]');

  submit.focus();
  act(() => submit.click());
  expect(form.querySelector('[role="alert"]').textContent).toBe('Title is required.');
  expect(document.activeElement).toBe(title);

  typeTitle(form, 'Review agenda');
  act(() => submit.click());

  expect(onSave).toHaveBeenCalledTimes(2);
  expect(onSave).toHaveBeenLastCalledWith({
    title: 'Review agenda', description: '', dueDate: '', priority: '',
  });
  expect(title.value).toBe('');
  expect(title.getAttribute('aria-invalid')).toBe('false');
  expect(form.querySelector('[role="alert"]')).toBeNull();
});

/** FEAT-001, TASK-006, AC-008: Clear form discards draft values without submitting them. */
test('clears unsaved title and priority without calling Save', () => {
  const onSave = jest.fn();
  const form = renderForm(onSave);
  typeTitle(form, 'Discard this draft');
  const priority = form.elements.namedItem('priority');
  act(() => {
    priority.value = 'High';
    priority.dispatchEvent(new Event('change', { bubbles: true }));
  });
  expect(new FormData(form).get('priority')).toBe('High');

  const clear = form.querySelector('button[type="button"]');
  expect(clear.textContent).toBe('Clear form');
  act(() => clear.click());

  expect(Object.fromEntries(new FormData(form))).toEqual({
    title: '', description: '', dueDate: '', priority: '',
  });
  expect(onSave).not.toHaveBeenCalled();
});
