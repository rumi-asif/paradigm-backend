const config = require('../../config/environment');

class RateLimiter {
	constructor() {
		this.buckets = new Map();
	}

	keyFor(req, customKey = '') {
		const ip = req.headers['x-forwarded-for'] || req.connection?.remoteAddress || '0.0.0.0';
		return `${customKey}:${ip}`;
	}

	limit(req, res, { key = 'global', max = config.RATE_LIMIT_MAX_REQUESTS, windowMs = config.RATE_LIMIT_WINDOW_MS } = {}) {
		const bucketKey = this.keyFor(req, key);
		const now = Date.now();

		if (!this.buckets.has(bucketKey)) {
			this.buckets.set(bucketKey, { count: 1, expires: now + windowMs });
			return true;
		}

		const bucket = this.buckets.get(bucketKey);
		if (now > bucket.expires) {
			bucket.count = 1;
			bucket.expires = now + windowMs;
			return true;
		}

		if (bucket.count >= max) {
			const retryAfter = Math.ceil((bucket.expires - now) / 1000);
			res.setHeader('Retry-After', retryAfter);
			res.status(429).json({ success: false, error: 'Too many requests. Please try again later.' });
			return false;
		}

		bucket.count += 1;
		return true;
	}
}

module.exports = new RateLimiter(); 