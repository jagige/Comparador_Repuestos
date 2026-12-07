const { searchSource } = require('../lib/engine');
module.exports = async (req, res) => {
  const { source = '', q = '', cats = '' } = req.query;
  const list = String(cats).split(',').filter(c => c === 'modulo' || c === 'bateria');
  const data = await searchSource(String(source), String(q).slice(0, 120), list);
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=900');
  res.status(200).json(data);
};
