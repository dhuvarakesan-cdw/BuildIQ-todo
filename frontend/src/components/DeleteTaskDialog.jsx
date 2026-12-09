import { useEffect, useId, useRef } from 'react';

export default function DeleteTaskDialog({ taskTitle, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    cancelRef.current.focus();
    return () => dialog.close();
  }, []);

  function cancelDelete(event) {
    event.preventDefault();
    dialogRef.current.close();
    onCancel();
  }

  function confirmDelete() {
    dialogRef.current.close();
    onConfirm();
  }

  return (
    <dialog
      ref={dialogRef}
      className="delete-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={cancelDelete}
    >
      <h2 id={titleId}>Delete task?</h2>
      <p id={descriptionId}>
        Delete <strong>{taskTitle}</strong>? This cannot be undone.
      </p>
      <div className="task-actions delete-dialog-actions">
        <button type="button" ref={cancelRef} onClick={cancelDelete}>Cancel</button>
        <button type="button" className="confirm-delete" onClick={confirmDelete}>
          Delete task
        </button>
      </div>
    </dialog>
  );
}
