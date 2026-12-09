import { useSyncExternalStore } from 'react';
import AppShell from './components/AppShell.jsx';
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

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, readHash);
  const { createTask } = useTasks();
  const page = pages.find((entry) => entry.hash === hash) ?? pages[0];

  return (
    <AppShell pages={pages} activeHash={page.hash}>
      <h1>{page.title}</h1>
      {page.hash === '#create' && <TaskForm onSave={createTask} />}
    </AppShell>
  );
}
