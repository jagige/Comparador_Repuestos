// Configuración de las 9 fuentes. Para ajustar un sitio web, tocá sólo `searchUrls`.
// type 'sheet' -> Google Sheets público (CSV). type 'html' -> se descarga la página de búsqueda y se leen las tarjetas de producto.
module.exports = [
  { id: 'fastcheap', name: 'Fast-Cheap', color: '#dc2626', text: '#fff', url: 'https://www.fast-cheap.com.ar/', type: 'html',
    searchUrls: [q => `https://www.fast-cheap.com.ar/?s=${q}&post_type=product`, q => `https://www.fast-cheap.com.ar/search?q=${q}`, q => `https://www.fast-cheap.com.ar/buscar?q=${q}`] },
  { id: 'mundoparts', name: 'Mundo Parts', color: '#059669', text: '#fff', type: 'sheet',
    url: 'https://docs.google.com/spreadsheets/d/1c39kYssBH8TWE4JPZ8c4xy9OJ4RnsCme/edit?gid=1972998278#gid=1972998278',
    sheetId: '1c39kYssBH8TWE4JPZ8c4xy9OJ4RnsCme', gids: ['1972998278'] },
  { id: 'sinter', name: 'Sinter / Sintern', color: '#7c3aed', text: '#fff', type: 'sheet',
    url: 'https://docs.google.com/spreadsheets/d/19zx6Q0IhpMOgnYi9Bo0WBJIG4up6Pi8M2e9UcfR7hdI/edit',
    sheetId: '19zx6Q0IhpMOgnYi9Bo0WBJIG4up6Pi8M2e9UcfR7hdI', gids: [null] },
  { id: 'i2c', name: 'i2c', color: '#06b6d4', text: '#083344', url: 'https://www.i2cmayorista.com/', type: 'html',
    searchUrls: [q => `https://www.i2cmayorista.com/?s=${q}&post_type=product`, q => `https://www.i2cmayorista.com/search?q=${q}`, q => `https://www.i2cmayorista.com/buscar?q=${q}`] },
  { id: 'bunker', name: 'El Búnker', color: '#374151', text: '#fff', url: 'https://pedix.app/onthegobunkercor', type: 'html',
    searchUrls: [q => `https://pedix.app/onthegobunkercor?q=${q}`] },
  { id: 'skyphone', name: 'Sky phone', color: '#facc15', text: '#422006', type: 'sheet',
    url: 'https://docs.google.com/spreadsheets/d/1ewZCtjpTRNzsOLQXArrzc8ayMGms5m9F/edit?gid=1468577716#gid=1468577716',
    sheetId: '1ewZCtjpTRNzsOLQXArrzc8ayMGms5m9F', gids: ['1468577716'] },
  { id: 'byte', name: 'Byte', color: '#84cc16', text: '#1a2e05', type: 'sheet',
    url: 'https://docs.google.com/spreadsheets/d/1lSdnSLsJHQ4bjLFC2GtaI_G85fjogyti9JzL0QT_0qc/edit?gid=2079349262#gid=2079349262',
    sheetId: '1lSdnSLsJHQ4bjLFC2GtaI_G85fjogyti9JzL0QT_0qc', gids: ['2079349262'] },
  { id: 'oneservice', name: 'One Service', color: '#16a34a', text: '#fff', url: 'https://oneservice-salon.mayoristore.com/', type: 'html',
    searchUrls: [q => `https://oneservice-salon.mayoristore.com/search?q=${q}`, q => `https://oneservice-salon.mayoristore.com/?s=${q}`, q => `https://oneservice-salon.mayoristore.com/productos?search=${q}`] },
  { id: 'bytepagina', name: 'Página de Byte', color: '#86efac', text: '#14532d', url: 'https://catalogo.duxsoftware.com.ar/byteriojauno', type: 'html',
    searchUrls: [q => `https://catalogo.duxsoftware.com.ar/byteriojauno?search=${q}`, q => `https://catalogo.duxsoftware.com.ar/byteriojauno?q=${q}`] }
];
