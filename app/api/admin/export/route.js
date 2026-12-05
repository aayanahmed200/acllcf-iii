import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';

export const dynamic = 'force-dynamic';

function escape(value) {
  let text = String(value ?? '');

  // A cell that begins with a formula character is text, not a formula,
  // including when leading spaces push the character along.
  if (/^\s*[=+\-@\t\r]/.test(text)) text = `'${text}`;

  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET() {
  const store = await cookies();
  if (!verifyToken(store.get(COOKIE)?.value)) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  try {
    const rows = await sb(
      'acllcf_results?select=points,status,acllcf_teams(name,school),acllcf_rounds(name,acllcf_categories(name,acllcf_wings(name)))&order=points.desc'
    );

    const header = ['School', 'Team', 'Wing', 'Category', 'Round', 'Points', 'Status'];
    const lines = [header.join(',')];

    for (const row of rows || []) {
      const category = row.acllcf_rounds?.acllcf_categories;
      lines.push(
        [
          row.acllcf_teams?.school,
          row.acllcf_teams?.name,
          category?.acllcf_wings?.name,
          category?.name,
          row.acllcf_rounds?.name,
          row.points,
          row.status
        ]
          .map(escape)
          .join(',')
      );
    }

    return new Response(`${lines.join('\n')}\n`, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="acllcf-results.csv"',
        'Cache-Control': 'no-store'
      }
    });
  } catch {
    return Response.json({ error: 'Could not build the export.' }, { status: 500 });
  }
}
