'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { mergeServerAndDraft } from '../../lib/score-draft';
import Select from '../../components/Select';

export default function AdminPage() {
  const [session, setSession] = useState('checking');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [wings, setWings] = useState([]);
  const [teams, setTeams] = useState([]);
  const [results, setResults] = useState([]);

  const [selection, setSelection] = useState({ wingId: '', categoryId: '' });
  const [scores, setScores] = useState({});
  const [categoryState, setCategoryState] = useState('draft');
  const [scoresBusy, setScoresBusy] = useState(false);

  const loadAll = useCallback(async () => {
    const [treeResponse, dataResponse] = await Promise.all([
      fetch('/api/admin/taxonomy', { cache: 'no-store' }),
      fetch('/api/admin/data', { cache: 'no-store' })
    ]);

    if (treeResponse.status === 401 || dataResponse.status === 401) {
      setSession('out');
      return;
    }

    const tree = await treeResponse.json().catch(() => ({}));
    const data = await dataResponse.json().catch(() => ({}));

    if (treeResponse.ok) setWings(tree.wings || []);

    if (dataResponse.ok) {
      setTeams(data.teams || []);
      setResults(data.results || []);
      setSession('in');
    } else {
      setSession('out');
      setError(data?.error || 'The workspace could not load. Try signing in again.');
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(response => response.json())
      .then(payload => {
        if (payload.authenticated) return loadAll();
        setSession('out');
        return null;
      })
      .catch(() => setSession('out'));
  }, [loadAll]);

  const categories = useMemo(
    () => wings.find(wing => wing.id === selection.wingId)?.categories || [],
    [wings, selection.wingId]
  );

  const loadScores = useCallback(async categoryId => {
    if (!categoryId) {
      setScores({});
      setCategoryState('draft');
      return;
    }
    setScoresBusy(true);
    try {
      const response = await fetch(
        `/api/admin/scores?categoryId=${encodeURIComponent(categoryId)}`,
        { cache: 'no-store' }
      );
      const payload = await response.json();

      let draft = null;
      try {
        draft = JSON.parse(
          window.localStorage.getItem(`acllcf-draft:${categoryId}`) || 'null'
        );
      } catch {
        // A blocked or full localStorage simply means there is no draft to restore.
      }

      const merged = mergeServerAndDraft(payload.scores, draft);

      if (draft) {
        try {
          if (Object.keys(merged.pending).length > 0) {
            window.localStorage.setItem(
              `acllcf-draft:${categoryId}`,
              JSON.stringify(merged.pending)
            );
          } else {
            window.localStorage.removeItem(`acllcf-draft:${categoryId}`);
          }
        } catch {
          // The restored points are on screen whether or not the draft can be pruned.
        }

        if (merged.restored > 0) {
          const rest =
            merged.setAside > 0 ? ' Points already sent from another device were kept.' : '';
          setNotice(
            `Restored ${merged.restored} unsent score${merged.restored === 1 ? '' : 's'} from this device.${rest}`
          );
        } else if (merged.setAside > 0) {
          setNotice('A saved draft was set aside — the server holds newer points for this category.');
        }
      }

      setScores(merged.scores);
      setCategoryState(payload.status === 'published' ? 'published' : 'draft');
    } finally {
      setScoresBusy(false);
    }
  }, []);

  useEffect(() => {
    loadScores(selection.categoryId);
  }, [selection.categoryId, loadScores]);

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
      await loadAll();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setSession('out');
    setWings([]);
    setTeams([]);
    setResults([]);
    setSelection({ wingId: '', categoryId: '' });
    setScores({});
  }

  async function saveScores() {
    if (!selection.categoryId) return;
    setScoresBusy(true);
    setError('');
    setNotice('');
    try {
      const entries = Object.entries(scores).map(([teamId, points]) => ({ teamId, points }));
      const response = await fetch('/api/admin/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId: selection.categoryId, entries })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save.');
      try {
        window.localStorage.removeItem(`acllcf-draft:${selection.categoryId}`);
      } catch {
        // Nothing to clear if storage is unavailable.
      }
      setNotice(`Saved ${payload.saved} score${payload.saved === 1 ? '' : 's'}.`);
      await loadAll();
    } catch (problem) {
      try {
        window.localStorage.setItem(
          `acllcf-draft:${selection.categoryId}`,
          JSON.stringify(scores)
        );
      } catch {
        // The entries stay on screen even if the draft cannot be stored.
      }
      setError(
        `${problem.message} These points are held on this device — press Save again when the connection returns.`
      );
    } finally {
      setScoresBusy(false);
    }
  }

  async function setCategoryStatus(status) {
    setScoresBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/scores', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId: selection.categoryId, status })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not update.');
      setCategoryState(status);
      setNotice(
        status === 'published'
          ? 'Points sent to the standings.'
          : 'Points hidden from the standings.'
      );
      await loadAll();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setScoresBusy(false);
    }
  }

  const selectedCategory = categories.find(category => category.id === selection.categoryId);
  const scored = useMemo(
    () => Object.values(scores).filter(value => value !== '').length,
    [scores]
  );

  if (session === 'checking') {
    return (
      <main id="main">
        <section className="section">
          <div className="wrap skeleton-list" aria-busy="true">
            {[0, 1, 2].map(row => (
              <div className="skeleton-row" key={row}>
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-points" />
              </div>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main id="main">
      <header className="page-hero admin-hero">
        <div className="wrap">
          <h1 className="page-title">{session === 'in' ? 'Points.' : 'Staff.'}</h1>
          <p className="page-lead">
            {session === 'in'
              ? 'Pick the category, type each team’s points and save.'
              : 'Enter the staff password to record points.'}
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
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
            <>
              <div className="admin-bar">
                <span>
                  {teams.length} team{teams.length === 1 ? '' : 's'} from the registration form
                </span>
                <button className="text-button" type="button" onClick={signOut}>
                  Sign out
                </button>
              </div>

              {error && <p className="form-error">{error}</p>}
              {notice && <p className="form-notice">{notice}</p>}

              <div className="score-toolbar">
                <div className="score-selects">
                  <Select
                    label="Wing"
                    value={selection.wingId}
                    placeholder="Select wing"
                    onChange={wingId => setSelection({ wingId, categoryId: '' })}
                    options={wings.map(wing => ({ value: wing.id, label: wing.name }))}
                  />
                  <Select
                    label="Category"
                    value={selection.categoryId}
                    placeholder="Select category"
                    disabled={!selection.wingId}
                    onChange={categoryId =>
                      setSelection(current => ({ ...current, categoryId }))
                    }
                    options={categories.map(category => ({
                      value: category.id,
                      label: category.name
                    }))}
                  />
                </div>

                {selection.categoryId && (
                  <div className="score-toolbar-actions">
                    <span className="score-state">
                      {selectedCategory?.name || 'Category'}
                      <em>{categoryState}</em>
                    </span>
                    <div className="score-actions">
                      <button
                        className="button"
                        type="button"
                        onClick={saveScores}
                        disabled={scoresBusy || busy}
                      >
                        {scoresBusy ? 'Saving…' : 'Save points'}
                      </button>
                      <button
                        className="button solid"
                        type="button"
                        onClick={() =>
                          setCategoryStatus(
                            categoryState === 'published' ? 'draft' : 'published'
                          )
                        }
                        disabled={scoresBusy || busy}
                      >
                        {categoryState === 'published' ? 'Unpublish points' : 'Publish points'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {!selection.categoryId ? (
                <p className="admin-hint">
                  Choose a wing, then a category. Each team gets one overall score for the
                  category; teams themselves come from the registration form.
                </p>
              ) : teams.length === 0 ? (
                <p className="panel-empty">
                  No teams yet. They appear here as soon as the registration form has answers.
                </p>
              ) : (
                <>
                  <div className="score-grid">
                    {teams.map(team => (
                      <label className="score-cell" key={team.id}>
                        <span className="score-team">
                          {team.name}
                          <em>{team.school}</em>
                        </span>
                        <input
                          type="number"
                          min="0"
                          max="1000"
                          inputMode="numeric"
                          aria-label={`Points for ${team.name}`}
                          value={scores[team.id] ?? ''}
                          onChange={event =>
                            setScores(current => ({ ...current, [team.id]: event.target.value }))
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <p className="admin-source">
                    {scored} of {teams.length} teams scored. A blank team is not scored.
                  </p>
                </>
              )}

              <details className="panel admin-more">
                <summary>
                  Recorded results{results.length > 0 ? ` (${results.length})` : ''}
                </summary>
                <div className="panel-head">
                  <a className="text-link" href="/api/admin/export">
                    Download CSV
                  </a>
                </div>
                {results.length === 0 ? (
                  <p className="panel-empty">No points recorded yet.</p>
                ) : (
                  <div className="result-list">
                    {results.map(result => (
                      <div className="result-row" key={result.id}>
                        <div className="result-main">
                          <span className="result-team">{result.acllcf_teams?.name}</span>
                          <span className="result-category">
                            {result.acllcf_rounds?.acllcf_categories?.name ||
                              result.category ||
                              '—'}
                          </span>
                        </div>
                        <span className="result-school">{result.acllcf_teams?.school}</span>
                        <span className="result-points">{result.points} pts</span>
                        <span className={`pill ${result.status}`}>{result.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </details>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
