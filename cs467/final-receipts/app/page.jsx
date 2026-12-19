'use client';

import { useEffect, useState } from 'react';
import ContributionForm from './ContributionForm';

function TaskItem({ task, onSave }) {
  const [status, setStatus] = useState(task.status);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function saveTask(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const response = await fetch(`/api/tasks/${task._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onSave(data.task);
      setMessage('Saved');
    } catch (err) {
      setError(err.message || 'Could not save the status. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="py-3">
      <p className="mb-2 font-medium">{task.title}</p>
      <form className="flex flex-wrap items-center gap-2" onSubmit={saveTask}>
        <select
          className="min-w-0 rounded border border-stone-300 p-2"
          aria-label={`Status for ${task.title}`}
          value={status}
          disabled={saving}
          onChange={event => {
            setStatus(event.target.value);
            setMessage('');
            setError('');
          }}
        >
          <option value="open">Open</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <button className="rounded bg-accent px-3 py-2 text-white" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <span className="text-sm text-accent" role="status">{message}</span>
        {error && <p className="w-full text-sm text-red-700" role="alert">{error}</p>}
      </form>
    </li>
  );
}

export default function TaskBoard() {
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [error, setError] = useState('');

  const [savingContribution, setSavingContribution] = useState(false);
  const [filter, setFilter] = useState('');
  const [fetching, setFetching] = useState(true);

  async function loadBoard(taskId = '') {
    setFetching(true);
    setError('');
    try {
      const url = taskId ? `/api/demo?taskId=${encodeURIComponent(taskId)}` : '/api/demo';
      const response = await fetch(url, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setFilter(taskId);
      if (!team) {
        setTeam(data.team);
        setTasks(data.tasks);
      }
      setContributions(data.contributions);
    } catch (err) {
      setError(err.message || 'Could not load the board. Please try again.');
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => { loadBoard(); }, []);

  function updateTask(updatedTask) {
    setTasks(current => current.map(task => (
      task._id === updatedTask._id ? updatedTask : task
    )));
  }

  function addContribution(contribution) {
    if (!filter || contribution.task === filter) {
      setContributions(current => [contribution, ...current]);
    }
  }

  const done = tasks.filter(task => task.status === 'done').length;

  return (
    <main className="max-w-xl p-5">
      <h1 className="mb-6 text-2xl font-bold">Receipts</h1>
      <a className="mb-6 inline-block text-accent underline" href="/teams">Private teams</a>
      <section className="mb-6" aria-labelledby="board-title">
        <h2 className="mb-2 text-xl font-semibold" id="board-title">{team?.name || 'Demo team'}</h2>
        {team && <p className="text-sm text-stone-600">{done} / {tasks.length} done</p>}
        {!team && fetching && <p role="status">Loading…</p>}
        {!team && error && (
          <div className="space-y-2 text-red-700" role="alert">
            <p>{error}</p>
            <button className="underline" onClick={() => loadBoard(filter)}>Try again</button>
          </div>
        )}
        {team && (
          <ul>
            {tasks.map(task => (
              <TaskItem key={task._id} task={task} onSave={updateTask} />
            ))}
          </ul>
        )}
        {team && tasks.length === 0 && <p>No tasks yet</p>}
      </section>
      {team && (
        <section className="mt-6" id="contributions" aria-labelledby="contributions-title">
          <h2 className="mb-4 text-xl font-semibold" id="contributions-title">Contributions</h2>
          <ContributionForm
            tasks={tasks}
            onSave={addContribution}
            disabled={fetching}
            saving={savingContribution}
            setSaving={setSavingContribution}
          />
          <label className="mt-6 block text-sm" htmlFor="task-filter">Show contributions for</label>
          <select
            id="task-filter"
            className="mt-1 rounded border border-stone-300 p-2"
            value={filter}
            disabled={fetching || savingContribution}
            onChange={event => loadBoard(event.target.value)}
          >
            <option value="">All tasks</option>
            {tasks.map(task => <option key={task._id} value={task._id}>{task.title}</option>)}
          </select>
          {error && <p role="alert">{error}</p>}
          {fetching && <p role="status">Loading contributions…</p>}
          {contributions.length === 0 ? <p className="mt-6 text-sm text-stone-600">{filter ? 'No contributions for this task yet.' : 'No contributions yet.'}</p> : (
            <ul className="mt-6">
              {contributions.map(contribution => {
                const task = tasks.find(task => task._id === contribution.task);

                return (
                  <li className="mb-4 space-y-1 wrap-anywhere" key={contribution._id}>
                    <p><strong>{task?.title || 'Demo task'}</strong> — demo-student</p>
                    <p>{contribution.summary}</p>
                    <a className="text-accent underline underline-offset-2" href={contribution.proofUrl} target="_blank" rel="noopener noreferrer">
                      View proof
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
