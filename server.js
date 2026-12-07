// Servidor para Render / Railway / uso local. En Vercel se usan las carpetas /api y /public directamente.
const express = require('express');
const app = express();
app.get('/api/search', require('./api/search'));
app.get('/api/sources', require('./api/sources'));
app.use(express.static('public'));
app.listen(process.env.PORT || 3000, () => console.log('Listo en http://localhost:' + (process.env.PORT || 3000)));
