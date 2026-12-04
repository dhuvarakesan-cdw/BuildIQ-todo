import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

/** Run 20c9f3c55ad8446692bd01d4cd48cff9, TASK-002, AC-002:
 * Verify keyboard users can skip the navigation and focus the main content.
 */
test('moves focus to the main landmark when the skip link is activated', async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Skip to main content' }));

  await user.keyboard('{Enter}');
  expect(document.activeElement).toBe(screen.getByRole('main'));
});

/** Run 20c9f3c55ad8446692bd01d4cd48cff9, TASK-002, AC-002:
 * Verify keyboard operation of the labeled theme control in the local shell.
 */
test('toggles the dark theme with the keyboard and announces its state', async () => {
  const user = userEvent.setup();
  render(<App />);
  const toggle = screen.getByRole('button', { name: 'Dark mode', pressed: false });

  await user.tab();
  await user.tab();
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(toggle);

  await user.keyboard(' ');
  expect(screen.getByRole('button', { name: 'Dark mode', pressed: true })).toBe(toggle);
  expect(toggle.closest('[data-theme]').dataset.theme).toBe('dark');
});

/** Run 20c9f3c55ad8446692bd01d4cd48cff9, TASK-002, AC-002:
 * Verify navigation identifies the current page and stays inside the sample shell.
 */
test('offers local sample navigation without presenting a production role', () => {
  render(<App />);

  expect(screen.getByRole('navigation', { name: 'Sample navigation' })).not.toBeNull();
  expect(screen.getByRole('link', { name: 'Overview', current: 'page' }).getAttribute('href'))
    .toBe('./');
  expect(screen.getByRole('link', { name: 'About this preview' }).getAttribute('href'))
    .toBe('#about-preview');
  expect(screen.getByText('Sample visitor', { exact: false })).not.toBeNull();
  expect(screen.getByText(/cannot book or change appointments/)).not.toBeNull();
});
