import fs from 'node:fs';
const D = `scripts/notion/out/preview-${process.argv[2]}`;
const files = fs.readdirSync(D).filter((f) => f.endsWith('.json'));
let rows = 0, geo = [], dropped = [], suspectText = [], noName = [], noLink = [], noDesc = [];
const seen = new Set();
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(`${D}/${f}`, 'utf8'));
  seen.add(j.slug);
  rows += j.rows?.length ?? 0;
  const cols = j.columns ?? [];
  /*
    ⚠️ The preview JSON has NO geoSpread field — reading j.geoSpread returned undefined,
    so this check silently reported "none" for every domain in the migration. Compute the
    spread from the rows themselves. importexport is the first domain where it matters:
    31 of 52 tables carry real per-row country codes.
  */
  const spread = {};
  for (const r of j.rows ?? []) {
    const c = r.targetCountries ?? 'ALL';
    spread[c] = (spread[c] ?? 0) + 1;
  }
  if (Object.keys(spread).some((k) => k !== 'ALL')) geo.push(`${j.slug}: ${JSON.stringify(spread)}`);
  for (const c of cols) {
    if (/countr|count/i.test(c.name) && !c.isSystem) dropped.push(`${j.slug}: VISIBLE geo col "${c.name}"`);
  }
  // text column whose values all look like URLs
  for (const c of cols.filter((c) => c.type === 'text')) {
    const vals = (j.rows ?? []).map((r) => String(r[c.id] ?? '').trim()).filter(Boolean);
    if (vals.length > 2 && vals.every((v) => /^https?:\/\/\S+$/i.test(v)))
      suspectText.push(`${j.slug}.${c.name}: ${vals.length} URLs typed as text`);
  }
  const names = cols.map((c) => c.type);
  if (!names.includes('text')) noName.push(j.slug);
  if (!names.includes('link')) noLink.push(j.slug);
  if (!names.includes('description')) noDesc.push(j.slug);
}
console.log('previews:', files.length, ' total rows:', rows);
console.log('\nnon-ALL geo:', geo.length ? '\n  ' + geo.join('\n  ') : 'none');
console.log('visible geo columns:', dropped.length ? '\n  ' + dropped.join('\n  ') : 'none');
console.log('URL-valued text cols:', suspectText.length ? '\n  ' + suspectText.join('\n  ') : 'none');
console.log('no name col:', noName.join(',') || 'none');
console.log('no link col:', noLink.join(',') || 'none');
console.log('no description col:', noDesc.join(',') || 'none');
fs.writeFileSync('scripts/notion/out/_seen.json', JSON.stringify([...seen]));
