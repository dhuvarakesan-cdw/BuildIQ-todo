export default function TaskActions({ taskTitle, onEdit, onDelete }) {
  return (
    <div className="task-actions">
      <button type="button" disabled={!onEdit} onClick={onEdit} aria-label={`Edit ${taskTitle}`}>
        Edit
      </button>
      <button
        type="button"
        aria-label={`Delete ${taskTitle}`}
        aria-haspopup="dialog"
        onClick={onDelete}
      >
        Delete
      </button>
    </div>
  );
}
