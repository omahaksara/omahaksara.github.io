import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile('404.html', 'utf8');
const indexHtml = await readFile('index.html', 'utf8');
const inlineScripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1])
  .filter(source => source.trim());
if (inlineScripts.length !== 1) throw new Error(`Expected one resolver script in 404.html, found ${inlineScripts.length}.`);
const resolverScript = inlineScripts[0];
new vm.Script(resolverScript, { filename: '404.html:resolver' });

async function resolve(pathname, search, clientData, activeSlugs) {
  let redirectedTo = '';
  const context = {
    URL,
    URLSearchParams,
    console,
    window: { location: { pathname, search, replace: (url) => { redirectedTo = String(url); } } },
    document: { getElementById: () => ({ textContent: '' }) },
    fetch: async (input) => {
      const url = String(input);
      if (url.includes('/clients/')) {
        return { ok: true, json: async () => clientData };
      }
      if (url.includes('/templates/registry.json')) {
        return {
          ok: true,
          json: async () => ({ themes: activeSlugs.map(slug => ({ slug, status: 'active' })) }),
        };
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    },
  };
  vm.runInNewContext(resolverScript, context);
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
  if (!redirectedTo) throw new Error(`Resolver did not redirect for ${pathname}${search}.`);
  return new URL(redirectedTo);
}

const registry = ['botanical-garden', 'royal-vintage', 'classic'];
const demo = await resolve(
  '/i/demo-katalog/Ridwan-Ondow',
  '?theme=botanical-garden',
  { slug: 'demo-katalog', status: 'published', demoMode: true, theme: 'classic', couple: {} },
  registry,
);
if (demo.searchParams.get('theme') !== 'botanical-garden') {
  throw new Error('Demo short link did not accept an active theme override.');
}
if (demo.searchParams.get('to') !== 'Ridwan Ondow') {
  throw new Error('Demo guest name was not decoded into readable words.');
}

const customer = await resolve(
  '/i/customer-123/Ridwan',
  '?theme=botanical-garden',
  { slug: 'customer-123', status: 'published', demoMode: false, theme: 'classic', couple: {} },
  registry,
);
if (customer.searchParams.get('theme') !== 'classic') {
  throw new Error('Customer short link accepted a query-string theme override.');
}

const inactiveDemo = await resolve(
  '/i/demo-katalog/Nama-Tamu',
  '?theme=not-active',
  { slug: 'demo-katalog', status: 'published', demoMode: true, theme: 'royal-vintage', couple: {} },
  registry,
);
if (inactiveDemo.searchParams.get('theme') !== 'royal-vintage') {
  throw new Error('Demo short link did not fall back to its configured theme when query theme is inactive.');
}

if (!indexHtml.includes("normalize('NFKC')") || !indexHtml.includes("replace(/\\s+/g,'-')")) {
  throw new Error('Catalog demo links do not normalize Unicode and whitespace in guest names.');
}

console.log('Short-link checks passed: demo theme override, customer theme protection, inactive theme fallback, and Unicode/space normalization.');
