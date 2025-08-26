const passwordHasher = require('../../utils/password-hasher');
const jwtManager = require('../../utils/jwt-manager');
const systemIdGenerator = require('../../utils/uuid-generator');
const sessionManager = require('./session-manager');
const config = require('../../../config/environment');

/**
 * Black Services Authentication Controller
 */

class AuthController {
	constructor() {
		this.failedLoginAttempts = new Map();
		this.lockedAccounts = new Map();
	}

	async login(req, res) {
		const startTime = Date.now();
		try {
			const { email, password } = req.body;

			if (!email || !password) {
				return res.status(400).json({ success: false, error: 'Email and password are required', response_time: Date.now() - startTime });
			}

			// Check if account is locked
			if (this.isAccountLocked(email)) {
				return res.status(423).json({ success: false, error: 'Account is temporarily locked', response_time: Date.now() - startTime });
			}

			// Find user in test data (seeded into mock DB)
			const user = config.TEST_USERS.find(u => u.email === email);
			if (!user) {
				this.recordFailedLoginAttempt(email);
				return res.status(401).json({ success: false, error: 'Invalid email or password', response_time: Date.now() - startTime });
			}

			// Compare password against plain test password for now (hash used in seed for mock users)
			if (user.password !== password) {
				this.recordFailedLoginAttempt(email);
				return res.status(401).json({ success: false, error: 'Invalid email or password', response_time: Date.now() - startTime });
			}

			this.clearFailedLoginAttempts(email);

			const tokenPayload = {
				user_id: user.user_id,
				email: user.email,
				role: user.role,
				permission: this.getPermissionFromRole(user.role),
				assigned_groups: user.assigned_groups
			};

			const accessToken = jwtManager.generateToken(tokenPayload);
			const refreshToken = jwtManager.generateRefreshToken(tokenPayload);

			// Minimal user object for session creation
			const sessionUser = {
				user_id: user.user_id,
				email: user.email,
				role: user.role,
				permission: this.getPermissionFromRole(user.role),
				assigned_groups: user.assigned_groups,
				full_name: user.full_name || ''
			};
			const session = sessionManager.createSession(sessionUser, accessToken, req);

			const frontendRoute = this.determineFrontendRoute(user.role);

			return res.status(200).json({
				success: true,
				message: 'Login successful',
				data: {
					user: {
						user_id: user.user_id,
						email: user.email,
						role: user.role,
						permission: this.getPermissionFromRole(user.role),
						assigned_groups: user.assigned_groups
					},
					session: {
						session_id: session.session_id,
						expires_at: session.expires_at
					},
					tokens: {
						access_token: accessToken,
						refresh_token: refreshToken
					},
					frontend_route: frontendRoute
				},
				response_time: Date.now() - startTime
			});
		} catch (error) {
			console.error('Login error:', error);
			return res.status(500).json({ success: false, error: 'Internal server error', response_time: Date.now() - startTime });
		}
	}

	async logout(req, res) {
		const startTime = Date.now();
		try {
			const { session_id } = req.body || {};
			if (!session_id) {
				return res.status(400).json({ success: false, error: 'Session ID required', response_time: Date.now() - startTime });
			}
			sessionManager.terminateSession(session_id);
			return res.status(200).json({ success: true, message: 'Logout successful', response_time: Date.now() - startTime });
		} catch (error) {
			return res.status(500).json({ success: false, error: 'Internal server error', response_time: Date.now() - startTime });
		}
	}

	async validateSession(req, res) {
		const startTime = Date.now();
		try {
			const { session_id } = req.query;
			if (!session_id) {
				return res.status(400).json({ success: false, error: 'Session ID required', response_time: Date.now() - startTime });
			}
			const isValid = sessionManager.isValid(session_id);
			if (!isValid) {
				return res.status(401).json({ success: false, error: 'Invalid or expired session', response_time: Date.now() - startTime });
			}
			const session = sessionManager.updateActivity(session_id);
			return res.status(200).json({ success: true, message: 'Session valid', data: { session }, response_time: Date.now() - startTime });
		} catch (error) {
			return res.status(500).json({ success: false, error: 'Internal server error', response_time: Date.now() - startTime });
		}
	}

	async refreshToken(req, res) {
		const startTime = Date.now();
		try {
			const { refresh_token } = req.body;
			if (!refresh_token) {
				return res.status(400).json({ success: false, error: 'Refresh token required', response_time: Date.now() - startTime });
			}
			const newTokens = jwtManager.refreshToken(refresh_token);
			return res.status(200).json({ success: true, message: 'Token refreshed', data: newTokens, response_time: Date.now() - startTime });
		} catch (error) {
			return res.status(401).json({ success: false, error: 'Invalid refresh token', response_time: Date.now() - startTime });
		}
	}

	async checkGroupAccess(req, res) {
		const startTime = Date.now();
		try {
			const { group_id } = req.params;
			const { user_id } = req.query;
			const user = config.TEST_USERS.find(u => u.user_id === user_id);
			if (!user) {
				return res.status(404).json({ success: false, error: 'User not found', response_time: Date.now() - startTime });
			}
			const hasAccess = user.assigned_groups.includes(group_id);
			return res.status(200).json({ success: true, message: hasAccess ? 'User has access' : 'User no access', data: { user_id, group_id, has_access: hasAccess, user_role: user.role, assigned_groups: user.assigned_groups }, response_time: Date.now() - startTime });
		} catch (error) {
			return res.status(500).json({ success: false, error: 'Internal server error', response_time: Date.now() - startTime });
		}
	}

	async getUserGroups(req, res) {
		const startTime = Date.now();
		try {
			const { user_id } = req.params;
			const user = config.TEST_USERS.find(u => u.user_id === user_id);
			if (!user) {
				return res.status(404).json({ success: false, error: 'User not found', response_time: Date.now() - startTime });
			}
			const groups = config.TEST_GROUPS.filter(g => user.assigned_groups.includes(g.group_id));
			return res.status(200).json({ success: true, message: 'User groups retrieved', data: { user_id, user_role: user.role, assigned_groups: groups }, response_time: Date.now() - startTime });
		} catch (error) {
			return res.status(500).json({ success: false, error: 'Internal server error', response_time: Date.now() - startTime });
		}
	}

	// Helpers
	determineFrontendRoute(role) {
		switch (role) {
			case 'admin':
			case 'super_admin':
				return 'I_AM_AN_ADMIN';
			case 'team':
				return 'DEVELOPER_GROUPS';
			default:
				return 'LOGIN';
		}
	}

	getPermissionFromRole(role) {
		switch (role) {
			case 'super_admin':
				return 'Super Admin';
			case 'admin':
				return 'Admin';
			case 'team':
				return 'Team';
			default:
				return 'User';
		}
	}

	recordFailedLoginAttempt(email) {
		const attempts = this.failedLoginAttempts.get(email) || 0;
		this.failedLoginAttempts.set(email, attempts + 1);
		if (attempts + 1 >= config.RATE_LIMIT_MAX_REQUESTS) {
			const lockoutUntil = new Date(Date.now() + config.ACCOUNT_LOCKOUT_DURATION_MS);
			this.lockedAccounts.set(email, lockoutUntil);
		}
	}

	clearFailedLoginAttempts(email) {
		this.failedLoginAttempts.delete(email);
		this.lockedAccounts.delete(email);
	}

	isAccountLocked(email) {
		const lockoutUntil = this.lockedAccounts.get(email);
		if (!lockoutUntil) return false;
		if (new Date() > lockoutUntil) {
			this.lockedAccounts.delete(email);
			return false;
		}
		return true;
	}
}

module.exports = new AuthController(); 