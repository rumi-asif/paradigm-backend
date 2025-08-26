const mockStorage = require('../../../src/database/mock-storage');
const corsHandler = require('../../../src/middleware/cors-handler');

export default async function handler(req, res) {
	if (corsHandler(req, res)) return;
	if (req.method !== 'GET') return res.status(405).json({ success: false, error: 'GET only' });

	try {
		const stats = mockStorage.getStats();

		const healthStatus = {
			status: 'healthy',
			database: 'mock-storage',
			connected: true,
			timestamp: new Date().toISOString(),
			mockData: stats
		};

		return res.status(200).json({
			success: true,
			status: healthStatus
		});
	} catch (e) {
		return res.status(500).json({ success: false, error: 'Health check failed' });
	}
} 