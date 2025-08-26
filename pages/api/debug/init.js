const mockStorage = require('../../../src/database/mock-storage');
const config = require('../../../config/environment');
const corsHandler = require('../../../src/middleware/cors-handler');

export default async function handler(req, res) {
	if (corsHandler(req, res)) return;
	if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'POST only' });

	try {
		mockStorage.initializeWithTestData(config.TEST_USERS, config.TEST_GROUPS);

		const stats = mockStorage.getStats();
		return res.status(200).json({
			success: true,
			message: 'Database initialized',
			data: stats
		});
	} catch (e) {
		return res.status(500).json({ success: false, error: 'Initialization failed' });
	}
}
