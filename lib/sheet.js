const ZERO_WIDTH = /[\u200B-\u200D\u2060\uFEFF]/g;

export function clean(value) {
  return String(value ?? '')
    .replace(ZERO_WIDTH, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter(entry => entry.some(cell => clean(cell) !== ''));
}

export function parseTable(text) {
  const source = String(text ?? '').replace(/^\uFEFF/, '');
  const breakAt = source.indexOf('\n');
  const firstLine = breakAt === -1 ? source : source.slice(0, breakAt);
  const delimiter = firstLine.includes('\t') && !firstLine.includes(',') ? '\t' : ',';
  return parseDelimited(source, delimiter);
}

function headerKey(header) {
  return clean(header)
    .toLowerCase()
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const SCHOOL_EXACT = [
  'school',
  'school name',
  'name of school',
  'institution',
  'institution name',
  'name of institution',
  'delegation',
  'delegation name',
  'your school',
  'your school name'
];

const SCHOOL_HINTS = [
  'school',
  'institution',
  'college',
  'delegation',
  'organisation',
  'organization',
  'academy',
  'campus'
];

const TEAM_EXACT = ['team', 'team name', 'name of team', 'your team', 'group', 'group name'];

const TEAM_HINTS = ['team', 'group'];

const CATEGORY_HINTS = ['category', 'categories', 'event', 'events'];

const IGNORE = [
  'timestamp',
  'date',
  'time',
  'email',
  'e mail',
  'phone',
  'mobile',
  'contact number',
  'signature',
  'score',
  'points',
  'position',
  'rank',
  'roll',
  'class',
  'grade',
  'section',
  'address',
  'city',
  'comment',
  'remarks',
  // Columns that describe people, not the team, must never become a public team name.
  'member',
  'student',
  'participant',
  'delegate',
  'guardian',
  'parent',
  'cnic',
  'date of birth',
  'dob',
  'gender',
  'designation',
  'house'
];

function isIgnored(key) {
  return IGNORE.some(word => key.includes(word));
}

function findColumn(keys, exact, hints) {
  for (const wanted of exact) {
    const index = keys.findIndex(key => key === wanted);
    if (index !== -1) return index;
  }

  return keys.findIndex(
    key => !isIgnored(key) && hints.some(word => key.includes(word))
  );
}

export function detectColumns(headers) {
  const keys = headers.map(headerKey);

  const school = findColumn(keys, SCHOOL_EXACT, SCHOOL_HINTS);
  const team = findColumn(
    keys,
    TEAM_EXACT,
    TEAM_HINTS.filter(word => !SCHOOL_HINTS.includes(word))
  );
  const category = findColumn(keys, [], CATEGORY_HINTS);

  return {
    school,
    team: team === school ? -1 : team,
    category: category === school || category === team ? -1 : category,
    headers: headers.map(header => clean(header))
  };
}

function readableMapping(columns) {
  return {
    school: columns.school === -1 ? null : columns.headers[columns.school],
    team: columns.team === -1 ? null : columns.headers[columns.team],
    category: columns.category === -1 ? null : columns.headers[columns.category]
  };
}

export function readRegistrations(text) {
  const table = parseTable(text);

  if (table.length < 2) {
    const error = new Error('The sheet has no answers below the header row yet.');
    error.code = 'empty';
    throw error;
  }

  const columns = detectColumns(table[0]);

  if (columns.school === -1 && columns.team === -1) {
    const error = new Error(
      `No school or team column found. Columns in the sheet: ${columns.headers.join(', ') || '(none)'}. Rename the school question to “School Name”, or the team question to “Team Name”.`
    );
    error.code = 'columns';
    error.headers = columns.headers;
    throw error;
  }

  const headerKeys = table[0].map(headerKey);
  const teams = new Map();
  let rows = 0;
  let skipped = 0;

  for (const row of table.slice(1)) {
    const cells = row.map(cell => clean(cell));

    // A repeated header row or a row that only carries a timestamp and nothing else.
    if (cells.filter(cell => cell !== '').length === 0) continue;
    if (headerKeys.some((key, index) => key && key === headerKey(row[index] || ''))) continue;

    rows += 1;

    const rawSchool = columns.school === -1 ? '' : cells[columns.school] || '';
    const rawTeam = columns.team === -1 ? '' : cells[columns.team] || '';
    const rawCategory = columns.category === -1 ? '' : cells[columns.category] || '';
    const school = (rawSchool || rawTeam).slice(0, 120);
    const team = rawTeam && rawTeam.toLowerCase() !== school.toLowerCase() ? rawTeam : school;
    const category = rawCategory.slice(0, 160);

    if (!school) {
      skipped += 1;
      continue;
    }

    const key = `${team.toLowerCase()}::${school.toLowerCase()}`;
    if (!teams.has(key)) {
      teams.set(key, { name: team || school, school, category });
    } else if (category && !teams.get(key).category) {
      // The same team can fill more than one row; keep the picked category.
      teams.get(key).category = category;
    }
  }

  return {
    rows,
    skipped,
    teams: [...teams.values()],
    picksCategory: columns.category !== -1,
    mapping: readableMapping(columns),
    headers: columns.headers
  };
}
