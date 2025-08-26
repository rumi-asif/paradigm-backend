const mockStorage = require('../../database/mock-storage');
const systemIdGenerator = require('../../utils/uuid-generator');

class SessionManager {
	constructor() {
		this.defaultTtlMs = 24 * 60 * 60 * 1000; // 24h
	}

	getStore() {
		return {
			users: mockStorage.getUsers(),
			sessions: mockStorage.getSessions(),
			groups: mockStorage.getGroups()
		};
	}

	createSession(user, jwtToken, req) {
		console.log('🔄 Creating session for user:', user.email);
		
		const initials = (user.full_name && systemIdGenerator.getInitials(user.full_name)) || 'XX';
		const sessionId = systemIdGenerator.generateSessionId(initials);

		const nowIso = systemIdGenerator.generateTimestamp();
		const expiresAt = new Date(Date.now() + this.defaultTtlMs).toISOString();
		const jwtHash = require('crypto').createHash('sha256').update(jwtToken).digest('hex');

		const session = {
			session_id: sessionId,
			user_id: user.user_id,
			user_email: user.email,
			user_role: user.role,
			user_permission: user.permission,
			assigned_groups: user.assigned_groups,
			session_start: nowIso,
			last_activity: nowIso,
			expires_at: expiresAt,
			status: 'active',
			login_ip: req.ip || req.headers['x-forwarded-for'] || req.connection?.remoteAddress || '0.0.0.0',
			user_agent: req.headers['user-agent'] || '',
			jwt_token_hash: `sha256:${jwtHash}`
		};

		console.log('📝 Session object created:', sessionId);
		console.log('💾 Calling database addSession...');

		// Use mock storage directly
		mockStorage.addSession(session);
		
		console.log('✅ Session creation completed');
		return session;
	}

	getSessionById(sessionId) {
		console.log('🔍 Looking for session:', sessionId);
		// Use mock storage directly
		const session = mockStorage.getSessionById(sessionId);
		console.log('🔍 Session found:', !!session);
		return session;
	}

	updateActivity(sessionId) {
		const session = this.getSessionById(sessionId);
		if (!session) return null;
		
		const updates = {
			last_activity: systemIdGenerator.generateTimestamp()
		};
		
		// Use mock storage directly
		mockStorage.updateSession(sessionId, updates);
		return { ...session, ...updates };
	}

	terminateSession(sessionId) {
		const session = this.getSessionById(sessionId);
		if (!session) return false;
		
		// Use mock storage directly
		mockStorage.updateSession(sessionId, { status: 'terminated' });
		return true;
	}

	isValid(sessionId) {
		const session = this.getSessionById(sessionId);
		if (!session) {
			console.log('❌ Session not found:', sessionId);
			return false;
		}
		if (session.status !== 'active') {
			console.log('❌ Session not active:', sessionId, 'Status:', session.status);
			return false;
		}
		if (new Date() > new Date(session.expires_at)) {
			console.log('❌ Session expired:', sessionId);
			return false;
		}
		console.log('✅ Session valid:', sessionId);
		return true;
	}
}

module.exports = new SessionManager(); 