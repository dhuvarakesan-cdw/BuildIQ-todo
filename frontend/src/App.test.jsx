import { act, StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import useTasks from './hooks/useTasks.js';

jest.mock('./hooks/useTasks.js', () => ({ __esModule: true, default: jest.fn() }));

const { default: useTaskState } = jest.requireActual('./hooks/useTasks.js');

let root;
let container;
const dialogPrototype = HTMLDialogElement.prototype;

function renderPage(path) {
  window.history.replaceState(null, '', path);
  act(() => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
}

beforeEach(() => {
  Object.defineProperties(dialogPrototype, {
    showModal: {
      configurable: true,
      value() { this.open = true; },
    },
    close: {
      configurable: true,
      value() { this.open = false; },
    },
  });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete dialogPrototype.showModal;
  delete dialogPrototype.close;
});

/** Run 6f6690fd73bf48b6a55bfad98f84b62c, TASK-003, AC-003: nav is tabbable and hands focus to main. */
test('keeps navigation tabbable and focuses main when the active page changes', () => {
  renderPage('/#dashboard');
  expect(document.activeElement).toBe(document.body);

  const nav = container.querySelector('nav[aria-label="Primary"]');
  const links = Array.from(nav.querySelectorAll('a[href]'));
  expect(links.map((link) => link.hash)).toEqual(['#dashboard', '#tasks', '#create']);
  expect(links.map((link) => link.tabIndex)).toEqual([0, 0, 0]);
  expect(nav.querySelector('[aria-current="page"]').hash).toBe('#dashboard');

  const tasksLink = nav.querySelector('a[href="#tasks"]');
  tasksLink.focus();
  expect(document.activeElement).toBe(tasksLink);
  act(() => {
    window.history.pushState(null, '', tasksLink.hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

  expect(container.querySelector('h1').textContent).toBe('Tasks');
  expect(Array.from(nav.querySelectorAll('[aria-current="page"]'))).toEqual([tasksLink]);
  expect(document.activeElement).toBe(container.querySelector('main'));
});

/** Run 6f6690fd73bf48b6a55bfad98f84b62c, TASK-003, AC-003: the first tab stop skips to main. */
test('focuses main from the skip link without changing the route', () => {
  renderPage('/#create');

  const skipLink = container.querySelector('.skip-link');
  const main = container.querySelector('main');
  expect(container.querySelector('a[href]')).toBe(skipLink);
  expect(skipLink.tabIndex).toBe(0);
  expect(skipLink.hash).toBe(`#${main.id}`);
  expect(main.tabIndex).toBe(-1);
  skipLink.focus();
  expect(document.activeElement).toBe(skipLink);
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  act(() => {
    skipLink.dispatchEvent(click);
  });

  expect(click.defaultPrevented).toBe(true);
  expect(window.location.hash).toBe('#create');
  expect(document.activeElement).toBe(main);
});

/** Run 84c8b74065784fc7ad0984714a359440, TASK-004, AC-006: prefills, saves and discards drafts. */
test('edits a task only after valid submission and restores focus when dismissed', () => {
  renderPage('/#create');
  const createTitle = container.querySelector('input[name="title"]');
  const { set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  act(() => {
    set.call(createTitle, 'Original task');
    createTitle.dispatchEvent(new Event('input', { bubbles: true }));
  });
  act(() => container.querySelector('button[type="submit"]').click());
  act(() => {
    window.history.replaceState(null, '', '/#tasks');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

  const trigger = container.querySelector('button[aria-label="Edit Original task"]');
  const reopen = () => {
    act(() => trigger.click());
    return document.body.querySelector('dialog[open]');
  };

  const dialog = reopen();
  const editForm = dialog.querySelector('form');
  const title = editForm.elements.namedItem('title');
  const status = editForm.elements.namedItem('status');
  const save = editForm.querySelector('button[type="submit"]');
  expect(dialog.getAttribute('aria-modal')).toBe('true');
  expect(document.activeElement).toBe(title);
  expect(Object.fromEntries(new FormData(editForm))).toEqual({
    title: 'Original task', description: '', dueDate: '', priority: '', status: 'Pending',
  });
  expect(Array.from(status.options, (option) => option.value)).toEqual([
    'Pending', 'In Progress', 'Completed',
  ]);

  title.value = '   ';
  save.focus();
  act(() => save.click());
  expect(editForm.querySelector('[role="alert"]').textContent).toBe('Title is required.');
  expect(document.activeElement).toBe(title);

  const savedFields = {
    title: 'Updated task',
    description: 'Review the updated itinerary',
    dueDate: '2027-03-01',
    priority: 'High',
    status: 'Completed',
  };
  Object.entries(savedFields).forEach(([name, value]) => {
    editForm.elements.namedItem(name).value = value;
  });
  act(() => save.click());
  expect(document.body.querySelector('dialog')).toBeNull();
  expect(trigger.getAttribute('aria-label')).toBe('Edit Updated task');
  expect(document.activeElement).toBe(trigger);

  const dismissals = [
    (modal) => Array.from(modal.querySelectorAll('button')).find(
      (button) => button.textContent === 'Cancel',
    ).click(),
    (modal) => modal.querySelector('[aria-label="Close edit dialog"]').click(),
    (modal) => modal.dispatchEvent(new Event('cancel', { cancelable: true })),
  ];
  dismissals.forEach((dismiss) => {
    const modal = reopen();
    const form = modal.querySelector('form');
    expect(Object.fromEntries(new FormData(form))).toEqual(savedFields);
    form.elements.namedItem('title').value = 'Unsaved title';
    form.elements.namedItem('status').value = 'Pending';
    act(() => { dismiss(modal); });
    expect(document.body.querySelector('dialog')).toBeNull();
    expect(trigger.getAttribute('aria-label')).toBe('Edit Updated task');
    expect(document.activeElement).toBe(trigger);
  });

  expect(Object.fromEntries(new FormData(reopen().querySelector('form')))).toEqual(savedFields);
});
