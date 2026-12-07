const SOURCES = require('../lib/sources');
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=3600');
  res.status(200).json(SOURCES.map(({ id, name, color, text, url }) => ({ id, name, color, text, url })));
};
