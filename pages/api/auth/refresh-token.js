const authController = require('../../../src/services/black-services/auth-controller');
const corsHandler = require('../../../src/middleware/cors-handler');

export default async function handler(req, res) {
	if (corsHandler(req, res)) return;

	if (req.method !== 'POST') {
		return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.', response_time: 0 });
	}

	try {
		await authController.refreshToken(req, res);
	} catch (error) {
		console.error('Token refresh API error:', error);
		return res.status(500).json({ success: false, error: 'Internal server error', response_time: 0 });
	}
} 