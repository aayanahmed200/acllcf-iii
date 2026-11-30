'use client';

import { useCallback, useEffect, useState } from 'react';

const EMPTY_RESULT = { teamId: '', category: '', position: '', points: '10', status: 'draft' };

export default function AdminPage() {
  const [session, setSession] = useState('checking');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [teams, setTeams] = useState([]);
  const [results, setResults] = useState([]);
  const [teamForm, setTeamForm] = useState({ name: '', school: '' });
  const [resultForm, setResultForm] = useState(EMPTY_RESULT);

  const loadData = useCallback(async () => {
    const response = await fetch('/api/admin/data', { cache: 'no-store' });
    if (response.status === 401) {
      setSession('out');
      return;
    }
    const payload = await response.json();
    if (response.ok) {
      setTeams(payload.teams || []);
      setResults(payload.results || []);
      setSession('in');
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(response => response.json())
      .then(payload => {
        if (payload.authenticated) return loadData();
        setSession('out');
        return null;
      })
      .catch(() => setSession('out'));
  }, [loadData]);

  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not sign in.');
      setPassword('');
      await loadData();
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setSession('out');
    setTeams([]);
    setResults([]);
  }

  async function addTeam(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(teamForm)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save the team.');
      setTeamForm({ name: '', school: '' });
      await loadData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeTeam(id) {
    if (!confirm('Delete this team and all of its results?')) return;
    await fetch(`/api/admin/teams?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadData();
  }

  async function addResult(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resultForm)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save the result.');
      setResultForm({ ...EMPTY_RESULT, teamId: resultForm.teamId });
      await loadData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(result) {
    await fetch('/api/admin/results', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: result.id,
        status: result.status === 'published' ? 'draft' : 'published'
      })
    });
    await loadData();
  }

  async function removeResult(id) {
    if (!confirm('Delete this result?')) return;
    await fetch(`/api/admin/results?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadData();
  }

  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Staff workspace.</h1>
          <p className="page-lead">
            Enter teams and category results. Only published results appear on the public table.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          {session === 'checking' && <p className="board-empty">Checking access…</p>}

          {session === 'out' && (
            <form className="admin-login" onSubmit={signIn}>
              <label htmlFor="password">Staff password</label>
              <div className="field-row">
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder="Enter password"
                  required
                />
                <button className="button solid" type="submit" disabled={busy}>
                  {busy ? 'Signing in…' : 'Sign in'}
                </button>
              </div>
              {error && <p className="form-error">{error}</p>}
            </form>
          )}

          {session === 'in' && (
            <div className="admin">
              <div className="admin-bar">
                <span>Signed in to the scoring workspace</span>
                <button className="text-button" type="button" onClick={signOut}>
                  Sign out
                </button>
              </div>

              {error && <p className="form-error">{error}</p>}

              <div className="admin-grid">
                <section className="panel">
                  <h2>Teams</h2>
                  <form className="stack" onSubmit={addTeam}>
                    <div className="field-row">
                      <input
                        aria-label="Team name"
                        placeholder="Team name"
                        value={teamForm.name}
                        onChange={event => setTeamForm({ ...teamForm, name: event.target.value })}
                        required
                      />
                      <input
                        aria-label="School"
                        placeholder="School"
                        value={teamForm.school}
                        onChange={event => setTeamForm({ ...teamForm, school: event.target.value })}
                        required
                      />
                      <button className="button" type="submit" disabled={busy}>
                        Add
                      </button>
                    </div>
                  </form>

                  {teams.length === 0 ? (
                    <p className="panel-empty">No teams yet.</p>
                  ) : (
                    <ul className="team-list">
                      {teams.map(team => (
                        <li key={team.id}>
                          <span className="team-name">{team.name}</span>
                          <span className="team-school">{team.school}</span>
                          <button
                            className="text-button danger"
                            type="button"
                            onClick={() => removeTeam(team.id)}
                            aria-label={`Delete ${team.name}`}
                          >
                            Delete
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="panel">
                  <h2>New result</h2>
                  <form className="stack" onSubmit={addResult}>
                    <select
                      aria-label="Team"
                      value={resultForm.teamId}
                      onChange={event => setResultForm({ ...resultForm, teamId: event.target.value })}
                      required
                    >
                      <option value="">Select a team</option>
                      {teams.map(team => (
                        <option key={team.id} value={team.id}>
                          {team.name} — {team.school}
                        </option>
                      ))}
                    </select>

                    <input
                      aria-label="Category"
                      placeholder="Category (e.g. English debate)"
                      value={resultForm.category}
                      onChange={event => setResultForm({ ...resultForm, category: event.target.value })}
                      required
                    />

                    <div className="field-row">
                      <input
                        aria-label="Position"
                        placeholder="Place (optional)"
                        inputMode="numeric"
                        value={resultForm.position}
                        onChange={event => setResultForm({ ...resultForm, position: event.target.value })}
                      />
                      <input
                        aria-label="Points"
                        placeholder="Points"
                        inputMode="numeric"
                        value={resultForm.points}
                        onChange={event => setResultForm({ ...resultForm, points: event.target.value })}
                        required
                      />
                    </div>

                    <div className="field-row">
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={resultForm.status === 'published'}
                          onChange={event =>
                            setResultForm({
                              ...resultForm,
                              status: event.target.checked ? 'published' : 'draft'
                            })
                          }
                        />
                        Publish immediately
                      </label>
                      <button className="button solid" type="submit" disabled={busy}>
                        Add result
                      </button>
                    </div>
                  </form>
                </section>
              </div>

              <section className="panel">
                <h2>Results</h2>
                {results.length === 0 ? (
                  <p className="panel-empty">No results recorded yet.</p>
                ) : (
                  <div className="result-list">
                    {results.map(result => (
                      <div className="result-row" key={result.id}>
                        <div className="result-main">
                          <span className="result-team">{result.acllcf_teams?.name}</span>
                          <span className="result-category">{result.category}</span>
                        </div>
                        <span className="result-school">{result.acllcf_teams?.school}</span>
                        <span className="result-points">{result.points} pts</span>
                        <span className={`pill ${result.status}`}>{result.status}</span>
                        <button className="text-button" type="button" onClick={() => toggleStatus(result)}>
                          {result.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="text-button danger"
                          type="button"
                          onClick={() => removeResult(result.id)}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
