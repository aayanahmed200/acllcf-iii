import { sb } from './supabase';
import { WINGS as GUIDE } from './guide';

/*
 * The category guide is the source of truth for wing and category names.
 * This fills the staff workspace with those exact names and never deletes
 * anything that is already there, so it is safe to run more than once.
 */

function key(value) {
  return String(value || '').trim().toLowerCase();
}

export async function seedGuideTree() {
  const existingWings = (await sb('acllcf_wings?select=id,name,slug,sort')) || [];
  const known = new Map();
  for (const wing of existingWings) {
    known.set(key(wing.slug), wing);
    known.set(key(wing.name), wing);
  }

  let wingsAdded = 0;
  let categoriesAdded = 0;
  let sort = 0;

  for (const wing of GUIDE) {
    sort += 1;
    let row = known.get(key(wing.slug)) || known.get(key(wing.name));

    if (!row) {
      try {
        [row] = await sb('acllcf_wings', {
          method: 'POST',
          body: JSON.stringify({ name: wing.name, slug: wing.slug, sort })
        });
        if (row) wingsAdded += 1;
      } catch {
        // A wing that cannot be created must not stop the rest of the guide.
      }
    }

    if (!row?.id) continue;

    const existing =
      (await sb(
        `acllcf_categories?select=id,name&wing_id=eq.${encodeURIComponent(row.id)}`
      )) || [];
    const have = new Set(existing.map(category => key(category.name)));

    let index = existing.length;
    for (const category of wing.categories) {
      index += 1;
      if (have.has(key(category.title))) continue;

      try {
        await sb('acllcf_categories', {
          method: 'POST',
          body: JSON.stringify({ wing_id: row.id, name: category.title, sort: index })
        });
        categoriesAdded += 1;
      } catch {
        // Keep going: the remaining categories still belong in the workspace.
      }
    }
  }

  return { wings: wingsAdded, categories: categoriesAdded };
}
