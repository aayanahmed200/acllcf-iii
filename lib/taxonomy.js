import { sb } from './supabase';
import { WINGS as GUIDE } from './guide';

/*
 * The category guide is the source of truth for wing and category names.
 * This lines the staff workspace up with it: a wing whose categories came from
 * some other list has those names replaced in order (their rounds stay), and
 * anything the guide has and the workspace does not is added. Nothing is ever
 * deleted.
 */

function key(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\bwing\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function rename(table, id, body) {
  await sb(`${table}?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  });
}

export async function seedGuideTree() {
  const existingWings = (await sb('acllcf_wings?select=id,name,slug,sort')) || [];
  const known = new Map();
  for (const wing of existingWings) {
    if (wing.slug) known.set(key(wing.slug), wing);
    known.set(key(wing.name), wing);
  }

  let wingsAdded = 0;
  let categoriesAdded = 0;
  let renamed = 0;
  let sort = 0;

  for (const guideWing of GUIDE) {
    sort += 1;
    let wing = known.get(key(guideWing.name));

    if (!wing) {
      try {
        [wing] = await sb('acllcf_wings', {
          method: 'POST',
          body: JSON.stringify({ name: guideWing.name, slug: guideWing.slug, sort })
        });
        if (wing) wingsAdded += 1;
      } catch {
        // A wing that cannot be created must not stop the rest of the guide.
      }
    } else if (wing.name !== guideWing.name) {
      try {
        await rename('acllcf_wings', wing.id, { name: guideWing.name, sort });
        renamed += 1;
      } catch {
        // Keep the old label rather than fail the whole match.
      }
    }

    if (!wing?.id) continue;

    const existing =
      (await sb(
        `acllcf_categories?select=id,name,sort&wing_id=eq.${encodeURIComponent(wing.id)}&order=sort.asc,name.asc`
      )) || [];

    const titles = new Set(guideWing.categories.map(category => key(category.title)));
    const listIsForeign = existing.length > 0 && !existing.some(row => titles.has(key(row.name)));

    let index = 0;
    for (const category of guideWing.categories) {
      index += 1;

      if (listIsForeign && index <= existing.length) {
        const row = existing[index - 1];
        if (key(row.name) === key(category.title)) continue;

        try {
          await rename('acllcf_categories', row.id, {
            name: category.title,
            sort: index
          });
          renamed += 1;
        } catch {
          // The remaining names still belong on this wing.
        }
        continue;
      }

      if (existing.some(row => key(row.name) === key(category.title))) continue;

      try {
        await sb('acllcf_categories', {
          method: 'POST',
          body: JSON.stringify({ wing_id: wing.id, name: category.title, sort: index })
        });
        categoriesAdded += 1;
      } catch {
        // Keep going: the other categories still belong in the workspace.
      }
    }
  }

  return { wings: wingsAdded, categories: categoriesAdded, renamed };
}
