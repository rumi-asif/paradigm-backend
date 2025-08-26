const authController = require('../../../src/services/black-services/auth-controller');
const corsHandler = require('../../../src/middleware/cors-handler');

export default async function handler(req, res) {
	if (corsHandler(req, res)) return;

	if (req.method !== 'POST') {
		return res.status(405).json({ success: false, error: 'Method not allowed' });
	}

	try {
		const { action, payload } = req.body || {};

		switch (action) {
			case 'authenticate':
				req.body = payload;
				return authController.login(req, res);
			case 'validate_session':
				req.query = payload;
				return authController.validateSession(req, res);
			case 'check_group_access':
				req.params = { group_id: payload.group_id };
				req.query = { user_id: payload.user_id };
				return authController.checkGroupAccess(req, res);
			case 'logout':
				req.body = payload;
				return authController.logout(req, res);
			default:
				return res.status(400).json({ success: false, error: 'Unknown action' });
		}
	} catch (error) {
		console.error('Black Services webhook error:', error);
		return res.status(500).json({ success: false, error: 'Internal server error' });
	}
} 