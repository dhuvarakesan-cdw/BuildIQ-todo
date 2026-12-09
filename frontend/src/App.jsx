import { useState, useSyncExternalStore } from 'react';
import AppShell from './components/AppShell.jsx';
import EditTaskDialog from './components/EditTaskDialog.jsx';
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

function EditableTasks({ tasks, updateTask }) {
  const [editingId, setEditingId] = useState(null);
  const editingTask = tasks.find((task) => task.id === editingId);

  if (tasks.length === 0) {
    return <p>No tasks yet.</p>;
  }

  return (
    <>
      <ul className="editable-tasks">
        {tasks.map((task) => (
          <li key={task.id}>
            <span>{task.title}</span>
            <button
              type="button"
              aria-label={`Edit ${task.title}`}
              onClick={(event) => {
                event.currentTarget.focus();
                setEditingId(task.id);
              }}
            >
              Edit
            </button>
          </li>
        ))}
      </ul>
      {editingTask && (
        <EditTaskDialog
          key={editingTask.id}
          task={editingTask}
          onSave={updateTask}
          onClose={() => setEditingId(null)}
        />
      )}
    </>
  );
}

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, readHash);
  const { tasks, createTask, updateTask } = useTasks();
  const page = pages.find((entry) => entry.hash === hash) ?? pages[0];
  const { tasks, deleteTask } = useTasks();

  return (
    <AppShell pages={pages} activeHash={page.hash}>
      <h1>{page.title}</h1>
      {page.hash === '#create' && <TaskForm onSave={createTask} />}
      {page.hash === '#tasks' && <EditableTasks tasks={tasks} updateTask={updateTask} />}
    </AppShell>
  );
}
