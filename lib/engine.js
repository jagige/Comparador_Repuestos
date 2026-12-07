const cheerio = require('cheerio');
const SOURCES = require('./sources');

const UA = { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36', 'Accept-Language': 'es-AR,es;q=0.9' };
const TTL = 20 * 60 * 1000; // caché: 20 minutos
const cache = new Map();
async function cached(key, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < TTL) return hit.v;
  const v = await fn();
  cache.set(key, { t: Date.now(), v });
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  return v;
}

/* ---------- Normalización y sinónimos ---------- */
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const BRANDS = [['motorola', 'moto', 'mot'], ['samsung', 'sam']];
const CATS = { modulo: ['modulo', 'mod', 'pantalla', 'display', 'lcd'], bateria: ['bateria', 'bat', 'pila'] };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildQuery(q, cats = []) {
  const tokens = norm(q).split(/[^a-z0-9]+/).filter(Boolean);
  const groups = tokens.map(t => BRANDS.find(g => g.includes(t)) || [t]);
  const typedCat = Object.values(CATS).flat();
  if (cats.length && !tokens.some(t => typedCat.includes(t))) {
    groups.push([...new Set(cats.flatMap(c => CATS[c] || []))]);
  }
  return { tokens, groups };
}
// Cada grupo debe coincidir (con cualquiera de sus variantes) al inicio de una palabra.
function matches(text, groups) {
  const n = norm(text);
  return groups.every(g => g.some(t => new RegExp('(^|[^a-z0-9])' + esc(t)).test(n)));
}

/* ---------- Precios ---------- */
function parsePrice(raw) {
  const s = String(raw).trim();
  if (!/^(u\$s|us\$|usd|\$)?\s*\d[\d.,]*\s*(usd|u\$s)?$/i.test(s)) return null;
  const usd = /u\$s|us\$|usd/i.test(s);
  const hasSym = /[$]|usd/i.test(s);
  let d = s.replace(/[^\d.,]/g, '');
  const lc = d.lastIndexOf(','), ld = d.lastIndexOf('.');
  if (lc >= 0 && ld >= 0) d = lc > ld ? d.replace(/\./g, '').replace(',', '.') : d.replace(/,/g, '');
  else if (lc >= 0 || ld >= 0) {
    const sep = lc >= 0 ? ',' : '.';
    const parts = d.split(sep);
    d = parts.length > 2 || parts[parts.length - 1].length === 3 ? parts.join('') : parts.join('.');
  }
  const value = parseFloat(d);
  return isFinite(value) ? { value, usd, hasSym } : null;
}
const fmt = p => (p.usd ? 'US$ ' : '$ ') + p.value.toLocaleString('es-AR', { maximumFractionDigits: 2 });

/* ---------- Google Sheets ---------- */
function parseCSV(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  row.push(cur); rows.push(row);
  return rows;
}
const OUT_RE = /sin stock|agotad|no disponible|sin existencia|s\/stock/i;
const IN_RE = /^(si|sí|disponible|en stock|hay|stock)$/i;

function parseSheet(grid) {
  const out = []; let section = '';
  for (const row of grid) {
    const cells = row.map(c => c.trim()).filter(Boolean);
    if (!cells.length) continue;
    const prices = cells.map(c => ({ c, p: parsePrice(c) })).filter(x => x.p);
    const texts = cells.filter(c => /[a-zA-Z]{2,}/.test(c) && !parsePrice(c));
    if (!prices.length) { if (texts.length === 1) section = texts[0]; continue; }
    if (!texts.length) continue;
    const real = texts.filter(t => !OUT_RE.test(t) && !IN_RE.test(t));
    const name = (real.length ? real : texts).sort((a, b) => b.length - a.length)[0];
    const price = (prices.find(x => x.p.hasSym) || prices[0]).p;
    const stock = cells.some(c => OUT_RE.test(c)) ? 'out' : cells.some(c => IN_RE.test(c)) ? 'in' : null;
    out.push({ name, matchText: section + ' ' + name, price: price.value, priceText: fmt(price), stock });
  }
  return out;
}
async function loadSheet(src) {
  return cached('sheet:' + src.id, async () => {
    const rows = []; let lastErr;
    for (const gid of src.gids || [null]) {
      const g = gid ? '&gid=' + gid : '';
      const urls = [`https://docs.google.com/spreadsheets/d/${src.sheetId}/gviz/tq?tqx=out:csv${g}`, `https://docs.google.com/spreadsheets/d/${src.sheetId}/export?format=csv${g}`];
      let text;
      for (const u of urls) {
        try {
          const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(15000), redirect: 'follow' });
          const t = await r.text();
          if (r.ok && !/^\s*<(!doctype|html)/i.test(t)) { text = t; break; }
          lastErr = new Error('La hoja no es pública o requiere permisos (HTTP ' + r.status + ')');
        } catch (e) { lastErr = e; }
      }
      if (text) rows.push(...parseSheet(parseCSV(text)));
    }
    if (!rows.length) throw lastErr || new Error('Hoja vacía');
    return rows;
  });
}

/* ---------- Sitios web ---------- */
const PRICE_RE = /(?:u\$s|us\$|usd|\$)\s?\d[\d.,]*/i;
function extractProducts(html) {
  const $ = cheerio.load(html);
  const sel = 'li.product, .product, .product-item, .product-card, .product-block, .item-product, .producto, article, [class*="product-"]';
  const out = [];
  $(sel).each((_, el) => {
    const $el = $(el);
    if ($el.find(sel).length > 3) return;
    const text = $el.text().replace(/\s+/g, ' ').trim();
    const pm = text.match(PRICE_RE);
    if (!pm) return;
    let name = $el.find('.woocommerce-loop-product__title,.product-title,.product-name,.item-name,.name,h2,h3,h4,h5').first().text()
      || $el.find('a[title]').first().attr('title') || '';
    name = name.replace(/\s+/g, ' ').trim();
    if (name.length < 4) return;
    const p = parsePrice(pm[0].replace(/\s+/g, ''));
    out.push({ name, price: p ? p.value : null, priceText: p ? fmt(p) : pm[0], stock: OUT_RE.test(text) ? 'out' : null });
  });
  return out;
}
async function scrapeHtml(src, variants) {
  const found = new Map(); let lastErr, sawPrices = false;
  await Promise.all(variants.map(async v => {
    for (const mk of src.searchUrls) {
      try {
        const r = await fetch(mk(encodeURIComponent(v)), { headers: UA, signal: AbortSignal.timeout(9000), redirect: 'follow' });
        if (!r.ok) { lastErr = new Error('HTTP ' + r.status); continue; }
        const html = await r.text();
        if (PRICE_RE.test(html)) sawPrices = true;
        const items = extractProducts(html);
        if (items.length) { items.forEach(i => found.set(i.name + i.priceText, i)); break; }
      } catch (e) { lastErr = e; }
    }
  }));
  if (!found.size) {
    if (lastErr) throw lastErr;
    if (!sawPrices) throw new Error('El sitio carga con JavaScript o requiere sesión');
  }
  return [...found.values()];
}

/* ---------- API ---------- */
async function searchSource(id, q, cats = []) {
  const src = SOURCES.find(s => s.id === id);
  if (!src) return { id, ok: false, error: 'Fuente desconocida' };
  const { tokens, groups } = buildQuery(q, cats);
  if (!tokens.length) return { id, ok: true, items: [] };
  const model = tokens.join(' ');
  const variants = cats.length ? [...cats.map(c => CATS[c][0] + ' ' + model), model].slice(0, 3) : [model];
  try {
    let items = src.type === 'sheet' ? await loadSheet(src)
      : await cached(`web:${id}:${variants.join('|')}`, () => scrapeHtml(src, variants));
    const hasBrand = n => BRANDS.flat().concat(['lg','xiaomi','iphone','huawei','zte','tcl','realme']).some(b => new RegExp('(^|[^a-z0-9])' + b).test(norm(n)));
    items = items.filter(i => matches(i.name, groups) || (i.matchText && !hasBrand(i.name) && matches(i.matchText, groups)));
    items.sort((a, b) => (a.price ?? 1e15) - (b.price ?? 1e15));
    return { id, ok: true, items: items.slice(0, 60) };
  } catch (e) {
    return { id, ok: false, error: String(e.message || e) };
  }
}
module.exports = { searchSource, buildQuery, matches, parsePrice, parseSheet, parseCSV, norm };
