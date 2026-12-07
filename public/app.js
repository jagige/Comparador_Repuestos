const $ = s => document.querySelector(s);
let SOURCES = [];
let runId = 0;

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  kids.flat().forEach(k => e.append(k));
  return e;
}
function directLink(s, text) { return el('a', { className: 'btn', href: s.url, target: '_blank', rel: 'noopener', textContent: text }); }

async function init() {
  try {
    SOURCES = await (await fetch('/api/sources')).json();
    const t = $('#linksTable');
    SOURCES.forEach(s => t.append(el('tr', {}, el('td', { className: 'n', textContent: s.name }),
      el('td', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener', textContent: 'Abrir sitio ↗' })))));
  } catch { $('#results').textContent = 'No se pudo conectar con el servidor.'; }
}

function render(block, s, d) {
  const body = block.querySelector('.body');
  body.replaceChildren();
  const count = block.querySelector('.count');
  if (!d || !d.ok) {
    count.textContent = '⚠';
    body.append(el('div', { className: 'msg' }, 'No se pudo cargar automáticamente — Ver en enlace directo', el('br'), directLink(s, 'Abrir ' + s.name)));
    return;
  }
  count.textContent = d.items.length + (d.items.length === 1 ? ' resultado' : ' resultados');
  if (!d.items.length) { body.append(el('div', { className: 'msg', textContent: 'Sin resultados para esta búsqueda.' })); return; }
  d.items.forEach(i => {
    const stock = i.stock === 'out' ? el('span', { className: 'stock out', textContent: 'sin stock' })
      : i.stock === 'in' ? el('span', { className: 'stock in', textContent: 'en stock' }) : el('span');
    body.append(el('div', { className: 'row' },
      el('div', { className: 'name', textContent: i.name }),
      el('div', { className: 'price', textContent: i.priceText }), stock));
  });
}

function search() {
  const q = $('#q').value.trim();
  if (!q) return;
  const id = ++runId;
  const cats = [...document.querySelectorAll('.cat:checked')].map(c => c.value).join(',');
  const box = $('#results');
  box.replaceChildren();
  SOURCES.forEach(s => {
    const block = el('details', { className: 'prov', open: true },
      el('summary', { style: `background:${s.color};color:${s.text}` }, el('span', { textContent: s.name }), el('span', { className: 'count', textContent: 'buscando…' })),
      el('div', { className: 'body' }, el('div', { className: 'spinner' })));
    box.append(block);
    fetch(`/api/search?source=${s.id}&q=${encodeURIComponent(q)}&cats=${cats}`)
      .then(r => r.json()).catch(() => null)
      .then(d => { if (id === runId) render(block, s, d); });
  });
}

$('#go').addEventListener('click', search);
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.target.blur(); search(); } });
init();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
