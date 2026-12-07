import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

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
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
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
