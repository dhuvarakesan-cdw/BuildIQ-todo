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

test('preserves initial focus and focuses main when the active page changes', () => {
  renderPage('/#dashboard');
  expect(document.activeElement).toBe(document.body);

  const tasksLink = container.querySelector('a[href="#tasks"]');
  tasksLink.focus();
  act(() => {
    window.history.pushState(null, '', tasksLink.hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

  expect(container.querySelector('h1').textContent).toBe('Tasks');
  expect(document.activeElement).toBe(container.querySelector('main'));
});

test('focuses main from the skip link without changing the route', () => {
  renderPage('/#create');

  const skipLink = container.querySelector('.skip-link');
  skipLink.focus();
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  act(() => {
    skipLink.dispatchEvent(click);
  });

  expect(click.defaultPrevented).toBe(true);
  expect(window.location.hash).toBe('#create');
  expect(document.activeElement).toBe(container.querySelector('main'));
});
