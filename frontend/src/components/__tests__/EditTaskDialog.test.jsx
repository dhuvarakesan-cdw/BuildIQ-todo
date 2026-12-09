import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import EditTaskDialog from '../EditTaskDialog.jsx';

const task = Object.freeze({
  id: 'task-1',
  title: 'Book travel',
  description: 'Check train times',
  dueDate: '2027-04-01',
  priority: 'High',
  status: 'Pending',
});

let container;
let root;
let opener;
const dialogPrototype = HTMLDialogElement.prototype;

beforeEach(() => {
  Object.defineProperties(dialogPrototype, {
    showModal: { configurable: true, value() { this.open = true; } },
    close: { configurable: true, value() { this.open = false; } },
  });
  container = document.createElement('div');
  opener = document.createElement('button');
  document.body.append(opener, container);
  opener.focus();
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  opener.remove();
  container.remove();
  delete dialogPrototype.showModal;
  delete dialogPrototype.close;
});

function renderEditor(onSave) {
  const onClose = jest.fn(() => root.render(null));
  act(() => {
    root.render(
      <StrictMode><EditTaskDialog task={task} onSave={onSave} onClose={onClose} /></StrictMode>,
    );
  });
  return { dialog: document.querySelector('dialog[open]'), onClose };
}

/** FEAT-001, TASK-006, AC-008: failed edits stay open; valid retries save the selected task. */
test('prefills the editor and saves cleared optional fields only after validation succeeds', () => {
  const onSave = jest.fn()
    .mockReturnValueOnce({ ok: false, errors: { title: 'Title is required.' } })
    .mockReturnValueOnce({ ok: true });
  const { dialog, onClose } = renderEditor(onSave);
  const form = dialog.querySelector('form');
  const { id, ...originalFields } = task;
  const title = form.elements.namedItem('title');
  const submit = form.querySelector('button[type="submit"]');
  expect(Object.fromEntries(new FormData(form))).toEqual(originalFields);
  expect(document.activeElement).toBe(title);

  title.value = '   ';
  submit.focus();
  act(() => submit.click());

  expect(onClose).not.toHaveBeenCalled();
  expect(dialog.open).toBe(true);
  const error = dialog.querySelector('[role="alert"]');
  expect(error.textContent).toBe('Title is required.');
  expect(title.getAttribute('aria-describedby')).toBe(error.id);
  expect(document.activeElement).toBe(title);

  title.value = 'Book return travel';
  form.elements.namedItem('dueDate').value = '';
  form.elements.namedItem('priority').value = '';
  form.elements.namedItem('status').value = 'Completed';
  act(() => submit.click());

  expect(onSave).toHaveBeenLastCalledWith(id, {
    ...originalFields,
    title: 'Book return travel',
    dueDate: '',
    priority: '',
    status: 'Completed',
  });
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(dialog.isConnected).toBe(false);
  expect(document.activeElement).toBe(opener);
});

/** FEAT-001, TASK-006, AC-008: Escape discards the draft and returns focus to the opener. */
test('handles the native cancellation event without saving edits', () => {
  const onSave = jest.fn();
  const { dialog, onClose } = renderEditor(onSave);
  dialog.querySelector('input[name="title"]').value = 'Unsaved draft';
  const escape = new Event('cancel', { cancelable: true });
  act(() => { dialog.dispatchEvent(escape); });

  expect(escape.defaultPrevented).toBe(true);
  expect(onSave).not.toHaveBeenCalled();
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(dialog.isConnected).toBe(false);
  expect(document.activeElement).toBe(opener);
});
