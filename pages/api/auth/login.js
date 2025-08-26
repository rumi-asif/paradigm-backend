const authController = require('../../../src/services/black-services/auth-controller');
const corsHandler = require('../../../src/middleware/cors-handler');
const rateLimiter = require('../../../src/middleware/rate-limiter');
const { validate, schemas } = require('../../../src/middleware/validation-middleware');

export default async function handler(req, res) {
	if (corsHandler(req, res)) return;

	if (req.method !== 'POST') {
		return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.', response_time: 0 });
	}

	if (!rateLimiter.limit(req, res, { key: 'auth_login' })) return;
	if (!validate(schemas.login, 'body')(req, res)) return;

	try {
		await authController.login(req, res);
	} catch (error) {
		console.error('Login API error:', error);
		return res.status(500).json({ success: false, error: 'Internal server error', response_time: 0 });
	}
} 