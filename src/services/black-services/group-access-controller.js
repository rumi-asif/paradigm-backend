const config = require('../../../config/environment');

class GroupAccessController {
	getUserGroups(req, res) {
		const start = Date.now();
		try {
			const { user_id } = req.params;
			const user = config.TEST_USERS.find(u => u.user_id === user_id);
			if (!user) return res.status(404).json({ success: false, error: 'User not found', response_time: Date.now() - start });
			const groups = config.TEST_GROUPS.filter(g => user.assigned_groups.includes(g.group_id));
			return res.status(200).json({ success: true, data: { groups }, response_time: Date.now() - start });
		} catch (e) {
			return res.status(500).json({ success: false, error: 'Internal server error', response_time: Date.now() - start });
		}
	}

	checkAccess(req, res) {
		const start = Date.now();
		try {
			const { group_id } = req.params;
			const { user_id } = req.query;
			const user = config.TEST_USERS.find(u => u.user_id === user_id);
			if (!user) return res.status(404).json({ success: false, error: 'User not found', response_time: Date.now() - start });
			const has_access = user.assigned_groups.includes(group_id);
			return res.status(200).json({ success: true, data: { has_access }, response_time: Date.now() - start });
		} catch (e) {
			return res.status(500).json({ success: false, error: 'Internal server error', response_time: Date.now() - start });
		}
	}
}

module.exports = new GroupAccessController(); 