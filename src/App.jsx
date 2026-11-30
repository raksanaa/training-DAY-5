import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

const API = 'http://localhost:8080/api/tasks';
const AUTH = 'Basic ' + btoa('admin:admin123');

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': AUTH,
      ...options.headers
    }
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [newTask, setNewTask] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async (term = search) => {
    try {
      setError('');
      const [taskData, statData] = await Promise.all([
        request(`${API}?search=${encodeURIComponent(term)}`),
        request(`${API}/stats`)
      ]);
      setTasks(taskData);
      setStats(statData);
    } catch (err) {
      setError('Could not connect to the backend. Start MySQL and Spring Boot, then refresh. ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadTasks('');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadTasks(search), 250);
    return () => clearTimeout(timer);
  }, [search, loadTasks]);

  async function addTask(event) {
    event.preventDefault();
    if (!newTask.trim()) return;
    try {
      await request(API, { method: 'POST', body: JSON.stringify({ title: newTask.trim() }) });
      setNewTask('');
      await loadTasks(search);
    } catch (err) { setError(err.message); }
  }

  async function toggleTask(id) {
    try {
      await request(`${API}/${id}/toggle`, { method: 'PATCH' });
      await loadTasks(search);
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(id) {
    try {
      await request(`${API}/${id}`, { method: 'DELETE' });
      await loadTasks(search);
    } catch (err) { setError(err.message); }
  }

  async function clearAll() {
    if (!window.confirm('Delete all tasks?')) return;
    try {
      await request(API, { method: 'DELETE' });
      await loadTasks(search);
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="app">
      <h1>To Do App</h1>

      <section className="summary" aria-live="polite">
        <h4>Total Task : {stats.total}</h4>
        <h4>Total Completed Task: {stats.completed}</h4>
        <h4>Total Pending Task: {stats.pending}</h4>
      </section>

      <section className="controls">
        <input
          className="search"
          type="search"
          placeholder="enter a search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <form onSubmit={addTask} className="add-form">
          <input
            type="text"
            placeholder="enter a task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            maxLength="250"
          />
          <button type="submit">Add</button>
          <button type="button" onClick={clearAll}>Clear All</button>
        </form>
      </section>

      {error && <p className="error">{error}</p>}
      {loading ? <p>Loading tasks...</p> : (
        <ul className="task-list">
          {tasks.map(task => (
            <li key={task.id}>
              <span className={task.completed ? 'task-title completed' : 'task-title'}>
                {task.title}
              </span>
              <button type="button" onClick={() => toggleTask(task.id)}>
                {task.completed ? 'pending' : 'completed'}
              </button>
              <button type="button" onClick={() => deleteTask(task.id)}>delete</button>
            </li>
          ))}
          {tasks.length === 0 && <li className="empty">No tasks found</li>}
        </ul>
      )}
    </main>
  );
}
