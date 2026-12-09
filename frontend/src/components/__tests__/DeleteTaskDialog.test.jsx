import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import DeleteTaskDialog from '../DeleteTaskDialog.jsx';

let container;
let root;
const dialogPrototype = HTMLDialogElement.prototype;
const taskTitle = '<em>Review agenda</em>';

beforeEach(() => {
  Object.defineProperties(dialogPrototype, {
    showModal: { configurable: true, value() { this.open = true; } },
    close: { configurable: true, value() { this.open = false; } },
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

function renderConfirmation() {
  const onCancel = jest.fn();
  const onConfirm = jest.fn();
  act(() => {
    root.render(
      <StrictMode>
        <DeleteTaskDialog taskTitle={taskTitle} onCancel={onCancel} onConfirm={onConfirm} />
      </StrictMode>,
    );
  });
  const dialog = container.querySelector('dialog[open]');
  const [cancel, confirm] = dialog.querySelectorAll('button');
  return { dialog, cancel, confirm, onCancel, onConfirm };
}

/** FEAT-001, TASK-006, AC-008: opens with safe focus and requires explicit confirmation. */
test('announces the selected task as text and confirms only via Delete task', () => {
  const { dialog, cancel, confirm, onCancel, onConfirm } = renderConfirmation();
  const label = document.getElementById(dialog.getAttribute('aria-labelledby'));
  const description = document.getElementById(dialog.getAttribute('aria-describedby'));
  expect(label.textContent).toBe('Delete task?');
  expect(description.textContent).toContain(taskTitle);
  expect(description.querySelector('em')).toBeNull();
  expect(document.activeElement).toBe(cancel);
  expect(onConfirm).not.toHaveBeenCalled();

  expect(confirm.textContent).toBe('Delete task');
  act(() => confirm.click());

  expect(dialog.open).toBe(false);
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(onCancel).not.toHaveBeenCalled();
});

/** FEAT-001, TASK-006, AC-008: Cancel and Escape close without confirming deletion. */
test.each(['Cancel button', 'native Escape cancellation'])('dismisses via %s', (dismissal) => {
  const { dialog, cancel, onCancel, onConfirm } = renderConfirmation();
  if (dismissal === 'Cancel button') {
    expect(cancel.textContent).toBe('Cancel');
    act(() => cancel.click());
  } else {
    const escape = new Event('cancel', { cancelable: true });
    act(() => { dialog.dispatchEvent(escape); });
    expect(escape.defaultPrevented).toBe(true);
  }

  expect(dialog.open).toBe(false);
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
});
