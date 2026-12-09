import { useRef, useState, useSyncExternalStore } from 'react';
import AppShell from './components/AppShell.jsx';
import DeleteTaskDialog from './components/DeleteTaskDialog.jsx';
import EditTaskDialog from './components/EditTaskDialog.jsx';
import TaskActions from './components/TaskActions.jsx';
import TaskForm from './components/TaskForm.jsx';
import useTasks from './hooks/useTasks.js';

const pages = [
  { hash: '#dashboard', title: 'Dashboard' },
  { hash: '#tasks', title: 'Tasks' },
  { hash: '#create', title: 'Create Task' },
];

function subscribeToHash(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function readHash() {
  return window.location.hash;
}

function EditableTasks({ title, tasks, updateTask, deleteTask }) {
  const [editingId, setEditingId] = useState(null);
  const [pendingTaskId, setPendingTaskId] = useState(null);
  const deleteTriggerRef = useRef(null);
  const headingRef = useRef(null);
  const editingTask = tasks.find((task) => task.id === editingId);
  const pendingTask = tasks.find((task) => task.id === pendingTaskId);

  function requestDelete(taskId, event) {
    deleteTriggerRef.current = event.currentTarget;
    setPendingTaskId(taskId);
  }

  function cancelDelete() {
    setPendingTaskId(null);
    deleteTriggerRef.current?.focus();
    deleteTriggerRef.current = null;
  }

  function confirmDelete() {
    deleteTask(pendingTask.id);
    setPendingTaskId(null);
    deleteTriggerRef.current = null;
    headingRef.current?.focus();
  }

  return (
    <>
      <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
      {tasks.length > 0 ? (
        <ul className="task-list">
          {tasks.map((task) => (
            <li className="task-list-item" key={task.id}>
              <span>{task.title}</span>
              <TaskActions
                taskTitle={task.title}
                onEdit={(event) => {
                  event.currentTarget.focus();
                  setEditingId(task.id);
                }}
                onDelete={(event) => requestDelete(task.id, event)}
              />
            </li>
          ))}
        </ul>
      ) : <p>No tasks yet.</p>}
      {editingTask && (
        <EditTaskDialog
          key={editingTask.id}
          task={editingTask}
          onSave={updateTask}
          onClose={() => setEditingId(null)}
        />
      )}
      {pendingTask && (
        <DeleteTaskDialog
          taskTitle={pendingTask.title}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, readHash);
  const { tasks, createTask, updateTask, deleteTask } = useTasks();
  const page = pages.find((entry) => entry.hash === hash) ?? pages[0];

  return (
    <AppShell pages={pages} activeHash={page.hash}>
      {page.hash === '#tasks' ? (
        <EditableTasks
          title={page.title}
          tasks={tasks}
          updateTask={updateTask}
          deleteTask={deleteTask}
        />
      ) : <h1>{page.title}</h1>}
      {page.hash === '#create' && <TaskForm onSave={createTask} />}
    </AppShell>
  );
}
