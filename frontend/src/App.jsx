import { useRef, useState, useSyncExternalStore } from 'react';
import AppShell from './components/AppShell.jsx';
import DeleteTaskDialog from './components/DeleteTaskDialog.jsx';
import TaskActions from './components/TaskActions.jsx';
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

function TaskList({ title, tasks, onDelete }) {
  const [pendingTaskId, setPendingTaskId] = useState(null);
  const deleteTriggerRef = useRef(null);
  const headingRef = useRef(null);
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
    onDelete(pendingTask.id);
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
                onDelete={(event) => requestDelete(task.id, event)}
              />
            </li>
          ))}
        </ul>
      ) : <p>No tasks yet.</p>}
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
  const { createTask } = useTasks();
  const page = pages.find((entry) => entry.hash === hash) ?? pages[0];
  const { tasks, deleteTask } = useTasks();

  return (
    <AppShell pages={pages} activeHash={page.hash}>
      {page.hash === '#tasks' ? (
        <TaskList title={page.title} tasks={tasks} onDelete={deleteTask} />
      ) : <h1>{page.title}</h1>}
    </AppShell>
  );
}
