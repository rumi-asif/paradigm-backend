const config = require('../../config/environment');

function corsHandler(req, res) {
	const origins = (config.CORS_ORIGIN || '').split(',').map(o => o.trim()).filter(Boolean);
	const origin = req.headers.origin;
	const allowOrigin = origins.includes('*') || origins.includes(origin) ? origin || '*' : origins[0] || '*';

	res.setHeader('Access-Control-Allow-Origin', allowOrigin);
	res.setHeader('Vary', 'Origin');
	res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
	res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');
	res.setHeader('Access-Control-Allow-Credentials', 'true');

	if (req.method === 'OPTIONS') {
		res.status(200).end();
		return true;
	}
	return false;
}

module.exports = corsHandler; 