'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { mergeServerAndDraft } from '../../lib/score-draft';
import Select from '../../components/Select';
import { WINGS as GUIDE_WINGS } from '../../lib/guide';

// Which guide categories this wing is still missing, by exact title.
function missingGuide(wing) {
  const guide = GUIDE_WINGS.find(
    item =>
      item.slug === wing.slug ||
      item.name.toLowerCase() === String(wing.name || '').toLowerCase()
  );
  if (!guide) return [];

  const present = new Set(
    (wing.categories || []).map(category => String(category.name).trim().toLowerCase())
  );

  return guide.categories
    .map(category => category.title)
    .filter(title => !present.has(title.trim().toLowerCase()));
}

function localInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = part => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AdminPage() {
  const [session, setSession] = useState('checking');
  const [password, setPassword] = useState('');
  const [tab, setTab] = useState('score');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [wings, setWings] = useState([]);
  const [teams, setTeams] = useState([]);
  const [results, setResults] = useState([]);
  const [clicks, setClicks] = useState(null);

  const [newWing, setNewWing] = useState('');
  const [newCategory, setNewCategory] = useState({});
  const [newRound, setNewRound] = useState({});
  const [teamForm, setTeamForm] = useState({ name: '', school: '' });
  const [importText, setImportText] = useState('');
  const [upload, setUpload] = useState(null);
  const [uploadBusy, setUploadBusy] = useState(false);

  const [selection, setSelection] = useState({ wingId: '', categoryId: '', roundId: '' });
  const [scores, setScores] = useState({});
  const [roundState, setRoundState] = useState('draft');
  const [scoresBusy, setScoresBusy] = useState(false);

  const loadAll = useCallback(async () => {
    const [treeResponse, dataResponse, clicksResponse] = await Promise.all([
      fetch('/api/admin/taxonomy', { cache: 'no-store' }),
      fetch('/api/admin/data', { cache: 'no-store' }),
      fetch('/api/admin/entry-clicks', { cache: 'no-store' })
    ]);

    if (treeResponse.status === 401 || dataResponse.status === 401) {
      setSession('out');
      return;
    }

    const tree = await treeResponse.json().catch(() => ({}));
    const data = await dataResponse.json().catch(() => ({}));
    const clickData = clicksResponse.ok ? await clicksResponse.json().catch(() => null) : null;

    if (clickData) setClicks(clickData);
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

  const rounds = useMemo(
    () => categories.find(category => category.id === selection.categoryId)?.rounds || [],
    [categories, selection.categoryId]
  );

  const loadScores = useCallback(async roundId => {
    if (!roundId) {
      setScores({});
      return;
    }
    setScoresBusy(true);
    try {
      const response = await fetch(`/api/admin/scores?roundId=${encodeURIComponent(roundId)}`, {
        cache: 'no-store'
      });
      const payload = await response.json();
      let published = false;
      for (const row of payload.scores || []) {
        if (row.status === 'published') published = true;
      }

      let draft = null;
      try {
        draft = JSON.parse(window.localStorage.getItem(`acllcf-draft:${roundId}`) || 'null');
      } catch {
        // A blocked or full localStorage simply means there is no draft to restore.
      }

      const merged = mergeServerAndDraft(payload.scores, draft);

      if (draft) {
        try {
          if (Object.keys(merged.pending).length > 0) {
            window.localStorage.setItem(
              `acllcf-draft:${roundId}`,
              JSON.stringify(merged.pending)
            );
          } else {
            window.localStorage.removeItem(`acllcf-draft:${roundId}`);
          }
        } catch {
          // The restored points are on screen whether or not the draft can be pruned.
        }

        if (merged.restored > 0) {
          const rest = merged.setAside > 0 ? ' Points already sent from another device were kept.' : '';
          setNotice(
            `Restored ${merged.restored} unsent score${merged.restored === 1 ? '' : 's'} from this device.${rest}`
          );
        } else if (merged.setAside > 0) {
          setNotice('A saved draft was set aside — the server holds newer points for this round.');
        }
      }

      setScores(merged.scores);
      setRoundState(published ? 'published' : 'draft');
    } finally {
      setScoresBusy(false);
    }
  }, []);

  useEffect(() => {
    loadScores(selection.roundId);
  }, [selection.roundId, loadScores]);

  async function run(action, successMessage) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      if (successMessage) setNotice(successMessage);
      await loadAll();
    } catch (problem) {
      setError(problem.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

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
  }

  function patch(url, body) {
    return fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(async response => {
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'That did not save.');
      return payload;
    });
  }

  function post(url, body) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(async response => {
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'That did not save.');
      return payload;
    });
  }

  function removeItem(type, id) {
    const label = type === 'wing' ? 'wing, its categories and their results' : type;
    if (!confirm(`Delete this ${label}?`)) return;
    return run(
      () =>
        fetch(`/api/admin/taxonomy?type=${type}&id=${encodeURIComponent(id)}`, {
          method: 'DELETE'
        }).then(response => {
          if (!response.ok) throw new Error('Could not delete that.');
        }),
      'Deleted.'
    );
  }

  async function saveScores() {
    if (!selection.roundId) return;
    setScoresBusy(true);
    setError('');
    setNotice('');
    try {
      const entries = Object.entries(scores).map(([teamId, points]) => ({ teamId, points }));
      const response = await fetch('/api/admin/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roundId: selection.roundId, entries })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save.');
      try {
        window.localStorage.removeItem(`acllcf-draft:${selection.roundId}`);
      } catch {
        // Nothing to clear if storage is unavailable.
      }
      setNotice(`Saved ${payload.saved} score${payload.saved === 1 ? '' : 's'}.`);
      await loadAll();
    } catch (problem) {
      try {
        window.localStorage.setItem(`acllcf-draft:${selection.roundId}`, JSON.stringify(scores));
      } catch {
        // The entries stay on screen even if the draft cannot be stored.
      }
      setError(`${problem.message} These points are held on this device — press Save again when the connection returns.`);
    } finally {
      setScoresBusy(false);
    }
  }

  async function setRoundStatus(status) {
    setScoresBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/scores', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roundId: selection.roundId, status })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not update.');
      setRoundState(status);
      setNotice(status === 'published' ? 'Round published to the standings.' : 'Round hidden from the standings.');
      await loadAll();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setScoresBusy(false);
    }
  }

  async function importTeams() {
    const rows = importText
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const [name, ...rest] = line.split(/[,\t;]/);
        return { name: (name || '').trim(), school: rest.join(' ').trim() };
      })
      .filter(row => row.name && row.school);

    if (rows.length === 0) {
      setError('Use one line per team: Team name, School');
      return;
    }

    await run(async () => {
      const response = await fetch('/api/admin/teams', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teams: rows })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not import.');
      setImportText('');
      setNotice(`Imported ${payload.added} team${payload.added === 1 ? '' : 's'}.`);
    });
  }

  async function syncSheet() {
    await run(async () => {
      const response = await fetch('/api/admin/sync', { method: 'POST' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not read the sheet.');

      const mapped = payload.mapping?.school
        ? ` Reading school from “${payload.mapping.school}”${payload.mapping.team ? ` and team from “${payload.mapping.team}”` : ''}.`
        : '';
      setNotice(
        `Added ${payload.added} team${payload.added === 1 ? '' : 's'} from ${payload.rows} answer${payload.rows === 1 ? '' : 's'}${payload.alreadyThere ? `, ${payload.alreadyThere} already on the list` : ''}.${mapped}`
      );
    });
  }

  async function loadGuide() {
    await run(async () => {
      const payload = await post('/api/admin/taxonomy', { type: 'guide' });
      const wings = payload.wings || 0;
      const categories = payload.categories || 0;
      const renamed = payload.renamed || 0;
      const parts = [];
      if (wings) parts.push(`added ${wings} wing${wings === 1 ? '' : 's'}`);
      if (categories) parts.push(`added ${categories} categor${categories === 1 ? 'y' : 'ies'}`);
      if (renamed) parts.push(`renamed ${renamed} to the guide names`);
      setNotice(
        parts.length === 0
          ? 'The workspace already matches the category guide.'
          : `Guide applied: ${parts.join(', ')}.`
      );
    });
  }

  async function checkSheet() {
    await run(async () => {
      const response = await fetch('/api/admin/sync');
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not read the sheet.');

      const columns = payload.headers.join(', ') || '(none)';
      const usable = payload.mapping?.school
        ? `school ← “${payload.mapping.school}”${payload.mapping.team ? `, team ← “${payload.mapping.team}”` : ', team ← school name'} · ${payload.usable} team${payload.usable === 1 ? '' : 's'} from ${payload.rows} answer${payload.rows === 1 ? '' : 's'}`
        : 'no school column recognised';
      setNotice(`Columns: ${columns}. Matching ${usable}.`);
    });
  }

  async function chooseCsv(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUpload(null);
    setError('');
    setNotice('');
    setUploadBusy(true);

    try {
      const csv = await file.text();
      const payload = await post('/api/admin/sync', { csv, preview: true });
      setUpload({ name: file.name, csv, preview: payload });
    } catch (problem) {
      setError(problem.message);
    } finally {
      setUploadBusy(false);
    }
  }

  async function importCsv() {
    if (!upload) return;
    const name = upload.name;

    await run(async () => {
      const payload = await post('/api/admin/sync', { csv: upload.csv });
      const parts = [`Added ${payload.added} team${payload.added === 1 ? '' : 's'} from ${name}`];
      if (payload.alreadyThere) parts.push(`${payload.alreadyThere} already on the list`);
      if (payload.skipped) {
        parts.push(`${payload.skipped} row${payload.skipped === 1 ? '' : 's'} had no school`);
      }
      setUpload(null);
      setNotice(`${parts.join(', ')}.`);
    });
  }

  const selectedRound = rounds.find(round => round.id === selection.roundId);
  const scoringTeams = teams;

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
          <h1 className="page-title">Staff workspace.</h1>
          <p className="page-lead">Type the points for a round, then publish it.</p>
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
            <div className="admin">
              <div className="admin-bar">
                <span>Staff workspace</span>
                <button className="text-button" type="button" onClick={signOut}>
                  Sign out
                </button>
              </div>

              {error && <p className="form-error">{error}</p>}
              {notice && <p className="form-notice">{notice}</p>}

              <div className="admin-tabs" role="tablist" aria-label="Staff workspace">
                {[
                  ['score', 'Enter points'],
                  ['setup', 'Teams & setup']
                ].map(([id, label]) => (
                  <button
                    key={id}
                    className="admin-tab"
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    onClick={() => setTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {tab === 'setup' && (
                <>
              <details className="panel click-panel">
                <summary>Registration clicks</summary>
                {clicks && clicks.total > 0 ? (
                  <>
                    <div className="click-stats">
                      <div>
                        <span className="value">{clicks.total}</span>
                        <span className="label">All time</span>
                      </div>
                      <div>
                        <span className="value">{clicks.week}</span>
                        <span className="label">Last 7 days</span>
                      </div>
                      <div>
                        <span className="value">{clicks.month}</span>
                        <span className="label">Last 30 days</span>
                      </div>
                    </div>
                    <p className="field-hint">
                      {clicks.latest
                        ? `Latest click ${new Date(clicks.latest).toLocaleString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}. `
                        : ''}
                      {clicks.sources.map(source => `${source.label} ${source.count}`).join(' · ')}
                    </p>
                  </>
                ) : (
                  <p className="panel-empty">
                    No clicks recorded yet. The count starts the first time someone opens the entry
                    form from the registration page.
                  </p>
                )}
              </details>

              <div className="admin-grid">
                <details className="panel admin-more">
                  <summary>Wings &amp; categories</summary>
                  <p className="field-hint">
                    The category guide names thirty categories across five wings. Applying it keeps
                    every wing and category exactly as the guide does: a list that came from
                    somewhere else is renamed in order, missing entries are added, nothing is
                    deleted.
                  </p>
                  <div className="field-row admin-guide">
                    <button className="button" type="button" onClick={loadGuide} disabled={busy}>
                      Use the category guide
                    </button>
                    <span className="field-hint">
                      {wings.length} wings ·{' '}
                      {wings.reduce((total, wing) => total + wing.categories.length, 0)} categories
                    </span>
                  </div>

                  <form
                    className="field-row"
                    onSubmit={event => {
                      event.preventDefault();
                      const name = newWing.trim();
                      if (!name) return;
                      run(() => post('/api/admin/taxonomy', { type: 'wing', name }), 'Wing added.').then(
                        () => setNewWing('')
                      );
                    }}
                  >
                    <input
                      aria-label="New wing"
                      placeholder="New wing"
                      value={newWing}
                      onChange={event => setNewWing(event.target.value)}
                    />
                    <button className="button" type="submit" disabled={busy}>
                      Add wing
                    </button>
                  </form>

                  <div className="wing-tree">
                    {wings.map(wing => (
                      <div className="tree-wing" key={wing.id}>
                        <div className="tree-head">
                          <h3>{wing.name}</h3>
                          <button
                            className="text-button danger"
                            type="button"
                            onClick={() => removeItem('wing', wing.id)}
                          >
                            Delete
                          </button>
                        </div>

                        <ul className="tree-categories">
                          {wing.categories.map(category => (
                            <li key={category.id}>
                              <div className="tree-category">
                                <span>{category.name}</span>
                                <button
                                  className="text-button danger small"
                                  type="button"
                                  onClick={() => removeItem('category', category.id)}
                                >
                                  Remove
                                </button>
                              </div>

                              <div className="tree-rounds">
                                {category.rounds.map(round => (
                                  <form
                                    className="round-schedule"
                                    key={round.id}
                                    onSubmit={event => {
                                      event.preventDefault();
                                      const fields = event.currentTarget.elements;
                                      const when = fields.when.value;
                                      run(
                                        () =>
                                          patch('/api/admin/taxonomy', {
                                            type: 'round',
                                            id: round.id,
                                            venue: fields.venue.value,
                                            startsAt: when ? new Date(when).toISOString() : ''
                                          }),
                                        `Schedule saved for ${round.name}.`
                                      );
                                    }}
                                  >
                                    <span className="round-title">{round.name}</span>
                                    <input
                                      type="datetime-local"
                                      name="when"
                                      aria-label={`Start time for ${round.name}`}
                                      defaultValue={localInput(round.starts_at)}
                                    />
                                    <input
                                      type="text"
                                      name="venue"
                                      placeholder="Venue"
                                      aria-label={`Venue for ${round.name}`}
                                      defaultValue={round.venue || ''}
                                    />
                                    <button className="text-button" type="submit" disabled={busy}>
                                      Save
                                    </button>
                                    <button
                                      className="round-x"
                                      type="button"
                                      aria-label={`Delete ${round.name}`}
                                      onClick={() => removeItem('round', round.id)}
                                    >
                                      ×
                                    </button>
                                  </form>
                                ))}

                                <form
                                  className="chip-form"
                                  onSubmit={event => {
                                    event.preventDefault();
                                    const value = (newRound[category.id] || '').trim();
                                    if (!value) return;
                                    run(
                                      () =>
                                        post('/api/admin/taxonomy', {
                                          type: 'round',
                                          categoryId: category.id,
                                          name: value
                                        }),
                                      'Round added.'
                                    ).then(() =>
                                      setNewRound(current => ({ ...current, [category.id]: '' }))
                                    );
                                  }}
                                >
                                  <input
                                    aria-label={`Add round to ${category.name}`}
                                    placeholder="+ round"
                                    value={newRound[category.id] || ''}
                                    onChange={event =>
                                      setNewRound(current => ({
                                        ...current,
                                        [category.id]: event.target.value
                                      }))
                                    }
                                  />
                                </form>
                              </div>
                            </li>
                          ))}
                        </ul>

                        {(() => {
                          const missing = missingGuide(wing);
                          if (missing.length === 0) return null;
                          return (
                            <p className="field-hint">
                              From the guide, missing: {missing.join(' · ')}
                            </p>
                          );
                        })()}

                        <form
                          className="field-row compact"
                          onSubmit={event => {
                            event.preventDefault();
                            const value = (newCategory[wing.id] || '').trim();
                            if (!value) return;
                            run(
                              () =>
                                post('/api/admin/taxonomy', {
                                  type: 'category',
                                  wingId: wing.id,
                                  name: value
                                }),
                              'Category added.'
                            ).then(() =>
                              setNewCategory(current => ({ ...current, [wing.id]: '' }))
                            );
                          }}
                        >
                          <input
                            aria-label={`Add category to ${wing.name}`}
                            placeholder="Add category"
                            value={newCategory[wing.id] || ''}
                            onChange={event =>
                              setNewCategory(current => ({ ...current, [wing.id]: event.target.value }))
                            }
                          />
                          <button className="button" type="submit" disabled={busy}>
                            Add
                          </button>
                        </form>
                      </div>
                    ))}
                  </div>
                </details>

                <section className="panel">
                  <h2>Teams</h2>
                  <p className="field-hint">
                    Read from the registration sheet every hour, and whenever this page opens.
                  </p>
                  <form
                    className="field-row"
                    onSubmit={event => {
                      event.preventDefault();
                      run(
                        () => post('/api/admin/teams', teamForm),
                        'Team added.'
                      ).then(() => setTeamForm({ name: '', school: '' }));
                    }}
                  >
                    <input
                      aria-label="Team name"
                      placeholder="Team"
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
                  </form>

                  <details className="import-block">
                    <summary>More import options</summary>
                    <p className="field-hint">One team per line: <code>Team, School</code></p>
                    <textarea
                      aria-label="Team list"
                      rows={5}
                      placeholder={'Debate A, Aitchison College\nFrench, Cathedral School'}
                      value={importText}
                      onChange={event => setImportText(event.target.value)}
                    />
                    <div className="field-row">
                      <button className="button" type="button" onClick={importTeams} disabled={busy}>
                        Import list
                      </button>
                      <button className="button" type="button" onClick={syncSheet} disabled={busy}>
                        Sync from sheet
                      </button>
                      <button className="text-button" type="button" onClick={checkSheet} disabled={busy}>
                        Check columns
                      </button>
                    </div>
                    <div className="upload-block">
                      <label htmlFor="registration-csv">Registrations CSV</label>
                      <p className="field-hint">
                        Export the responses from the entry form and choose the file here. School and
                        team columns are found the same way as in the linked sheet.
                      </p>
                      <div className="field-row">
                        <input
                          id="registration-csv"
                          type="file"
                          accept=".csv,text/csv,text/plain"
                          onChange={chooseCsv}
                          disabled={busy || uploadBusy}
                        />
                        {uploadBusy && <span className="field-hint">Reading the file…</span>}
                      </div>

                      {upload && (
                        <div className="upload-preview">
                          <p className="field-hint">
                            <strong>{upload.name}</strong> — {upload.preview.usable} team
                            {upload.preview.usable === 1 ? '' : 's'} from {upload.preview.rows} row
                            {upload.preview.rows === 1 ? '' : 's'}. School ← “
                            {upload.preview.mapping.school || 'team name'}”
                            {upload.preview.mapping.team
                              ? `, team ← “${upload.preview.mapping.team}”`
                              : ', team ← school name'}
                            {upload.preview.skipped
                              ? `. ${upload.preview.skipped} row${upload.preview.skipped === 1 ? '' : 's'} had no school name.`
                              : '.'}
                          </p>
                          <div className="field-row">
                            <button
                              className="button"
                              type="button"
                              onClick={importCsv}
                              disabled={busy}
                            >
                              Add these teams
                            </button>
                            <button
                              className="text-button"
                              type="button"
                              onClick={() => setUpload(null)}
                              disabled={busy}
                            >
                              Cancel
                            </button>
                          </div>
                          {upload.preview.sample?.length > 0 && (
                            <p className="field-hint">
                              Starts with:{' '}
                              {upload.preview.sample
                                .map(team => `${team.name} · ${team.school}`)
                                .join('; ')}
                              .
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="field-hint">
                      For the linked sheet: share it as “Anyone with the link · Viewer”. The school
                      answer must be titled “School Name”; a “Team Name” column is used for the team,
                      otherwise the school becomes the team.
                    </p>
                  </details>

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
                            onClick={() => {
                              if (!confirm('Delete this team and all of its scores?')) return;
                              run(() =>
                                fetch(`/api/admin/teams?id=${encodeURIComponent(team.id)}`, {
                                  method: 'DELETE'
                                }).then(response => {
                                  if (!response.ok) throw new Error('Could not delete the team.');
                                })
                              );
                            }}
                            aria-label={`Delete ${team.name}`}
                          >
                            Delete
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
                </>
              )}

              {tab === 'score' && (
                <>
              <section className="panel">
                <h2>Enter points</h2>
                <p className="field-hint">
                  Choose a wing, then a category, then the round. Blank teams are not scored.
                </p>

                <div className="field-row select-row">
                  <Select
                    label="Wing"
                    value={selection.wingId}
                    placeholder="Select wing"
                    onChange={wingId => setSelection({ wingId, categoryId: '', roundId: '' })}
                    options={wings.map(wing => ({ value: wing.id, label: wing.name }))}
                  />

                  <Select
                    label="Category"
                    value={selection.categoryId}
                    placeholder="Select category"
                    disabled={!selection.wingId}
                    onChange={categoryId =>
                      setSelection(current => ({ ...current, categoryId, roundId: '' }))
                    }
                    options={categories.map(category => ({
                      value: category.id,
                      label: category.name
                    }))}
                  />

                  <Select
                    label="Round"
                    value={selection.roundId}
                    placeholder="Select round"
                    disabled={!selection.categoryId}
                    onChange={roundId => setSelection(current => ({ ...current, roundId }))}
                    options={rounds.map(round => ({ value: round.id, label: round.name }))}
                  />
                </div>

                {selection.roundId && (
                  <>
                    <div className="score-head">
                      <span>
                        {selectedRound?.name} · <em>{roundState}</em>
                      </span>
                      <div className="score-actions">
                        <button
                          className="button"
                          type="button"
                          onClick={saveScores}
                          disabled={scoresBusy || busy}
                        >
                          {scoresBusy ? 'Saving…' : 'Save scores'}
                        </button>
                        <button
                          className="button solid"
                          type="button"
                          onClick={() => setRoundStatus(roundState === 'published' ? 'draft' : 'published')}
                          disabled={scoresBusy || busy}
                        >
                          {roundState === 'published' ? 'Unpublish round' : 'Publish round'}
                        </button>
                      </div>
                    </div>

                    {scoringTeams.length === 0 ? (
                      <p className="panel-empty">Add teams first.</p>
                    ) : (
                      <div className="score-grid">
                        {scoringTeams.map(team => (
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
                    )}
                  </>
                )}
              </section>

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
                            {result.acllcf_rounds?.acllcf_categories?.name || result.category || '—'}
                            {result.acllcf_rounds ? ` · ${result.acllcf_rounds.name}` : ''}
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
          )}
        </div>
      </section>
    </main>
  );
}
