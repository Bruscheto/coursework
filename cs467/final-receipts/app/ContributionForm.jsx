'use client';

import { useState } from 'react';

export default function ContributionForm({ tasks, onSave, disabled, saving, setSaving }) {
  const [taskId, setTaskId] = useState(tasks[0]?._id || '');
  const [summary, setSummary] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function saveContribution(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch('/api/contributions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, summary, proofUrl })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onSave(data.contribution);
      setSummary('');
      setProofUrl('');
      setMessage('Contribution saved');
    } catch (err) {
      setError(err.message || 'Could not save your contribution. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveContribution}>
      <fieldset className="space-y-3 disabled:opacity-60" disabled={disabled || saving || tasks.length === 0}>
        <legend className="mb-3 font-medium">Log a contribution</legend>
        <label className="block text-sm" htmlFor="contribution-task">Task</label>
        <select
          className="w-full rounded border border-stone-300 p-2"
          id="contribution-task"
          required
          value={taskId}
          onChange={event => setTaskId(event.target.value)}
        >
          {tasks.map(task => (
            <option key={task._id} value={task._id}>{task.title}</option>
          ))}
        </select>

        <label className="block text-sm" htmlFor="contribution-summary">What did you do?</label>
        <textarea
          className="w-full rounded border border-stone-300 p-2"
          id="contribution-summary"
          required
          maxLength={500}
          rows={3}
          value={summary}
          onChange={event => setSummary(event.target.value)}
        />

        <label className="block text-sm" htmlFor="contribution-proof">Proof link (http or https)</label>
        <input
          className="w-full rounded border border-stone-300 p-2"
          id="contribution-proof"
          type="url"
          required
          maxLength={2000}
          value={proofUrl}
          onChange={event => setProofUrl(event.target.value)}
        />
        <button className="rounded bg-accent px-3 py-2 text-white">{saving ? 'Saving…' : 'Save contribution'}</button>
      </fieldset>
      <p className="mt-2 text-sm text-accent" role="status">{message}</p>
      {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
    </form>
  );
}
