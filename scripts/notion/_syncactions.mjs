/*
  Re-syncs a pages sheet's Action column against what is actually live.
  Needed when the sheet is edited AFTER the pages were created: every CREATE row
  is now an UPDATE, and running 3-create-pages again would fail validation.
*/
import XLSX from 'xlsx';
import { PrismaClient } from '../../src/generated/prisma/index.js';
const p = new PrismaClient();
const S = process.argv[2];
const P = `scripts/notion/out/${S}-pages.xlsx`;
const d = await p.domain.findUnique({ where: { slug: S }, select: { id: true } });
const live = new Set((await p.page.findMany({ where: { domainId: d.id }, select: { slug: true } })).map((x) => x.slug));
const wb = XLSX.readFile(P);
const sh = wb.Sheets[wb.SheetNames[0]];
const g = XLSX.utils.sheet_to_json(sh, { header: 1 });
const si = g[0].indexOf('URL slug');
const ai = g[0].indexOf('Action');
let flipped = 0;
for (let i = 1; i < g.length; i++) {
  const slug = String(g[i][si]);
  const want = live.has(slug) ? 'UPDATE' : 'CREATE';
  if (g[i][ai] !== want) {
    sh[XLSX.utils.encode_cell({ r: i, c: ai })] = { t: 's', v: want };
    flipped++;
  }
}
XLSX.writeFile(wb, P);
console.log('actions re-synced:', flipped);
await p.$disconnect();
