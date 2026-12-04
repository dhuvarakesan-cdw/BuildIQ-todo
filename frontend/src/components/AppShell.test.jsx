import { fireEvent, render, screen } from '@testing-library/react';
import AppShell from './AppShell.jsx';

/** Run 35689b14ab1b4b35b62195a0a5260a7c · TASK-002 · AC-004: Skip activation focuses main. */
test('provides a skip link that moves focus to the main landmark', () => {
  render(<AppShell><h1>Private Todo List</h1></AppShell>);

  const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
  const main = screen.getByRole('main');
  expect(skipLink.hash).toBe(`#${main.id}`);
  expect(main.tabIndex).toBe(-1);

  skipLink.focus();
  fireEvent.click(skipLink);

  expect(document.activeElement).toBe(main);
});

/** Run 35689b14ab1b4b35b62195a0a5260a7c · TASK-002 · AC-004: Theme and pressed state agree. */
test('toggles both the theme and accessible pressed state', () => {
  const { container } = render(<AppShell />);
  const theme = screen.getByRole('button', { name: 'Dark mode', pressed: false });

  expect(container.firstElementChild.dataset.theme).toBe('light');

  fireEvent.click(theme);
  expect(screen.getByRole('button', { name: 'Dark mode', pressed: true })).toBe(theme);
  expect(container.firstElementChild.dataset.theme).toBe('dark');

  fireEvent.click(theme);
  expect(screen.getByRole('button', { name: 'Dark mode', pressed: false })).toBe(theme);
  expect(container.firstElementChild.dataset.theme).toBe('light');
});
