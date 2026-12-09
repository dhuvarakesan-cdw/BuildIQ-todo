import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { TASK_PRIORITIES, TASK_STATUSES } from '../constants/tasks.js';

export default function EditTaskDialog({ task, onSave, onClose }) {
  const formId = useId();
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [error] = Object.values(errors);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;

    dialog.showModal();
    titleRef.current.focus();

    return () => {
      dialog.close();
      if (opener?.isConnected) {
        opener.focus();
      }
    };
  }, []);

  function saveTask(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const result = onSave(task.id, fields);

    if (result.ok) {
      onClose();
      return;
    }

    setErrors(result.errors);
    if (result.errors.title) {
      titleRef.current.focus();
    }
  }

  function cancelDialog(event) {
    event.preventDefault();
    onClose();
  }

  return createPortal(
    <dialog
      className="edit-task-dialog"
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={`${formId}-heading`}
      onCancel={cancelDialog}
    >
      <form className="task-form" onSubmit={saveTask} noValidate>
        <div className="edit-task-dialog-header">
          <h2 id={`${formId}-heading`}>Edit task</h2>
          <button type="button" aria-label="Close edit dialog" onClick={onClose}>×</button>
        </div>
        <div className="task-form-field">
          <label htmlFor={`${formId}-title`}>Title</label>
          <input
            id={`${formId}-title`}
            name="title"
            ref={titleRef}
            defaultValue={task.title}
            required
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? `${formId}-error` : undefined}
          />
          {errors.title && (
            <p className="task-form-error" id={`${formId}-error`} role="alert">{error}</p>
          )}
        </div>
        <div className="task-form-field">
          <label htmlFor={`${formId}-description`}>Description</label>
          <textarea
            id={`${formId}-description`}
            name="description"
            rows={4}
            defaultValue={task.description}
          />
        </div>
        <div className="task-form-field">
          <label htmlFor={`${formId}-due-date`}>Due date</label>
          <input
            id={`${formId}-due-date`}
            name="dueDate"
            type="date"
            defaultValue={task.dueDate ?? ''}
          />
        </div>
        <div className="task-form-field">
          <label htmlFor={`${formId}-priority`}>Priority</label>
          <select id={`${formId}-priority`} name="priority" defaultValue={task.priority ?? ''}>
            <option value="">No priority</option>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
        </div>
        <div className="task-form-field">
          <label htmlFor={`${formId}-status`}>Status</label>
          <select id={`${formId}-status`} name="status" defaultValue={task.status}>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        {error && !errors.title && <p className="task-form-error" role="alert">{error}</p>}
        <div className="task-form-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit">Save changes</button>
        </div>
      </form>
    </dialog>,
    document.body,
  );
}
