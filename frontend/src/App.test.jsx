import { act, StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import useTasks from './hooks/useTasks.js';

jest.mock('./hooks/useTasks.js', () => ({ __esModule: true, default: jest.fn() }));

const { default: useTaskState } = jest.requireActual('./hooks/useTasks.js');

let root;
let container;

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
  useTasks.mockReset().mockImplementation(useTaskState);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  jest.restoreAllMocks();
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

/** Run 84c8b74065784fc7ad0984714a359440, TASK-005, AC-007: only confirmation deletes. */
test('keeps the selected task on dismissal and removes only that task on confirmation', () => {
  let addTask;
  useTasks.mockImplementation(function useObservedTasks() {
    const state = useTaskState();
    const { createTask } = state;
    useEffect(() => {
      addTask = createTask;
    }, [createTask]);
    return state;
  });

  const createElement = document.createElement.bind(document);
  jest.spyOn(document, 'createElement').mockImplementation((tag, ...options) => {
    const element = createElement(tag, ...options);
    if (tag === 'dialog') {
      element.showModal = () => element.setAttribute('open', '');
      element.close = () => element.removeAttribute('open');
    }
    return element;
  });

  renderPage('/#tasks');
  const markedTitle = '<em>First task</em>';
  act(() => {
    addTask({ title: markedTitle });
    addTask({ title: 'Keep this task' });
  });

  const deleteButton = container.querySelector('.task-list [aria-haspopup="dialog"]');
  act(() => deleteButton.click());

  const dialog = container.querySelector('dialog[open]');
  const description = document.getElementById(dialog.getAttribute('aria-describedby'));
  expect(description.textContent).toContain(markedTitle);
  expect(description.querySelector('em')).toBeNull();
  expect(container.querySelectorAll('.task-list li')).toHaveLength(2);

  const cancelButton = dialog.querySelector('button');
  expect(document.activeElement).toBe(cancelButton);
  act(() => cancelButton.click());
  expect(container.querySelector('dialog')).toBeNull();
  expect(container.querySelectorAll('.task-list li')).toHaveLength(2);
  expect(document.activeElement).toBe(deleteButton);

  act(() => deleteButton.click());
  const cancelEvent = new Event('cancel', { cancelable: true });
  act(() => { container.querySelector('dialog').dispatchEvent(cancelEvent); });
  expect(container.querySelector('dialog')).toBeNull();
  expect(container.querySelectorAll('.task-list li')).toHaveLength(2);
  expect(document.activeElement).toBe(deleteButton);

  act(() => deleteButton.click());
  act(() => container.querySelector('dialog .confirm-delete').click());
  expect(container.querySelector('dialog')).toBeNull();
  expect(container.querySelectorAll('.task-list li')).toHaveLength(1);
  expect(container.querySelector('.task-list li').textContent).toContain('Keep this task');
  expect(document.activeElement).toBe(container.querySelector('h1'));
});
