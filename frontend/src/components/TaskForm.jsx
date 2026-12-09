import { useId, useRef, useState } from 'react';
import { TASK_PRIORITIES } from '../constants/tasks.js';

const emptyFields = { title: '', description: '', dueDate: '', priority: '' };

export default function TaskForm({ onSave }) {
  const formId = useId();
  const titleRef = useRef(null);
  const [fields, setFields] = useState(emptyFields);
  const [errors, setErrors] = useState({});

  function changeField(event) {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  }

  function clearForm() {
    setFields(emptyFields);
    setErrors({});
  }

  function saveTask(event) {
    event.preventDefault();
    const result = onSave(fields);

    if (result.ok) {
      clearForm();
      return;
    }

    setErrors(result.errors);
    if (result.errors.title) {
      titleRef.current?.focus();
    }
  }

  return (
    <form className="task-form" onSubmit={saveTask} noValidate>
      <p className="task-form-intro">Capture a task for your day. Only the title is required.</p>
      <div className="task-form-field">
        <label htmlFor={`${formId}-title`}>Title</label>
        <input
          id={`${formId}-title`}
          name="title"
          ref={titleRef}
          value={fields.title}
          onChange={changeField}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${formId}-title-error` : undefined}
        />
        {errors.title && (
          <p className="task-form-error" id={`${formId}-title-error`} role="alert">
            {errors.title}
          </p>
        )}
      </div>
      <div className="task-form-field">
        <label htmlFor={`${formId}-description`}>Description</label>
        <textarea
          id={`${formId}-description`}
          name="description"
          rows={4}
          value={fields.description}
          onChange={changeField}
        />
      </div>
      <div className="task-form-field">
        <label htmlFor={`${formId}-due-date`}>Due date</label>
        <input
          id={`${formId}-due-date`}
          name="dueDate"
          type="date"
          value={fields.dueDate}
          onChange={changeField}
        />
      </div>
      <div className="task-form-field">
        <label htmlFor={`${formId}-priority`}>Priority</label>
        <select
          id={`${formId}-priority`}
          name="priority"
          value={fields.priority}
          onChange={changeField}
          aria-invalid={Boolean(errors.priority)}
          aria-describedby={errors.priority ? `${formId}-priority-error` : undefined}
        >
          <option value="">No priority</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
        {errors.priority && (
          <p className="task-form-error" id={`${formId}-priority-error`} role="alert">
            {errors.priority}
          </p>
        )}
      </div>
      <div className="task-form-actions">
        <button type="button" onClick={clearForm}>Clear form</button>
        <button type="submit">Save task</button>
      </div>
    </form>
  );
}
