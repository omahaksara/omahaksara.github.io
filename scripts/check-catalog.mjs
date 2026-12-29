import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile('index.html', 'utf8');
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1]).filter(source => source.trim());
check(scripts.length > 0, 'Tidak ditemukan JavaScript inline pada index.html.');
for (const [index, source] of scripts.entries()) {
  try { new vm.Script(source, { filename: `index.html:inline-script-${index + 1}` }); }
  catch (error) { failures.push(`JavaScript inline ${index + 1}: ${error.message}`); }
}

check(html.includes('function syncCategoryFilters()'), 'Builder filter kategori dinamis tidak ditemukan.');
check(html.includes('syncCategoryFilters();'), 'Builder filter kategori tidak dipanggil.');
check(html.includes("grid.querySelectorAll('iframe[data-theme]')"), 'Preview iframe tidak disinkronkan dengan nama tamu.');
check(html.includes('frame.dataset.theme=theme.slug'), 'Preview iframe belum menyimpan slug tema untuk sinkronisasi.');
check(!/data-filter="(?:floral|classic|modern|dark|cultural|minimal)"/.test(html),
  'Tombol kategori statis ditemukan; filter harus berasal dari registry.');

const registryUrl = 'https://raw.githubusercontent.com/omahaksara/invitation/main/templates/registry.json';
const response = await fetch(registryUrl);
check(response.ok, `Registry tema tidak dapat diambil (HTTP ${response.status}).`);
if (response.ok) {
  const registry = await response.json();
  check(registry.schemaVersion === 2, 'schemaVersion registry harus 2.');
  check(Array.isArray(registry.themes), 'registry.themes harus berupa array.');
  if (Array.isArray(registry.themes)) {
    const active = registry.themes.filter(theme => theme?.status === 'active');
    const slugs = active.map(theme => theme.slug);
    check(active.length > 0, 'Registry tidak memiliki tema aktif.');
    check(new Set(slugs).size === slugs.length, 'Ada slug tema aktif yang duplikat.');
    const apiHeaders = process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' }
      : { Accept: 'application/vnd.github+json' };
    const treeResponse = await fetch('https://api.github.com/repos/omahaksara/invitation/git/trees/main?recursive=1', { headers: apiHeaders });
    if (treeResponse.ok) {
      const tree = await treeResponse.json();
      const paths = new Set((tree.tree || []).map(entry => entry.path));
      for (const theme of active) {
        check(paths.has(`templates/${theme.slug}/index.html`),
          `Halaman template tidak ditemukan untuk tema: ${theme.slug}`);
      }
    } else {
      console.warn(`Pemeriksaan file template lintas-repo dilewati (GitHub API HTTP ${treeResponse.status}); validasi registry lokal tetap berjalan.`);
    }
    for (const theme of active) {
      check(/^[a-z0-9][a-z0-9-]*$/.test(theme.slug || ''), `Slug tidak valid: ${theme.slug}`);
      check(/^[a-z][a-z0-9-]*$/.test(theme.category || ''), `Kategori tidak valid: ${theme.slug}`);
      check(typeof theme.name === 'string' && theme.name.trim(), `Nama kosong: ${theme.slug}`);
      check(typeof theme.description === 'string' && theme.description.trim(), `Deskripsi kosong: ${theme.slug}`);
    }
    console.log(`Registry OK: ${active.length} tema aktif, kategori dinamis, slug unik.`);
  }
}

if (failures.length) {
  console.error('Pemeriksaan katalog gagal:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('Pemeriksaan katalog publik lulus.');
}
