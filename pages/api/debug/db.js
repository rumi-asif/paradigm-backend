const mockStorage = require('../../../src/database/mock-storage');
const corsHandler = require('../../../src/middleware/cors-handler');

export default async function handler(req, res) {
	if (corsHandler(req, res)) return;
	if (req.method !== 'GET') return res.status(405).json({ success: false, error: 'GET only' });

	try {
		const data = {
			users: mockStorage.getUsers(),
			sessions: mockStorage.getSessions(),
			groups: mockStorage.getGroups()
		};

		return res.status(200).json({
			success: true,
			data: data
		});
	} catch (e) {
		return res.status(500).json({ success: false, error: 'Database error' });
	}
} 