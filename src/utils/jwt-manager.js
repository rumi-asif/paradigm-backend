const jwt = require('jsonwebtoken');
const config = require('../../config/environment');

/**
 * JWT Token Manager for Paradigm App
 * Handles token generation, validation, and refresh
 */

class JWTManager {
  constructor() {
    this.secret = config.JWT_SECRET;
    this.expiresIn = config.JWT_EXPIRES_IN;
    this.refreshExpiresIn = config.JWT_REFRESH_EXPIRES_IN;
  }

  /**
   * Generate JWT token for user authentication
   * @param {object} payload - Token payload (user data)
   * @returns {string} - JWT token
   */
  generateToken(payload) {
    try {
      if (!payload || typeof payload !== 'object') {
        throw new Error('Invalid payload for JWT token');
      }

      const token = jwt.sign(payload, this.secret, {
        expiresIn: this.expiresIn,
        issuer: 'paradigm-backend',
        audience: 'paradigm-frontend'
      });

      return token;
    } catch (error) {
      console.error('Error generating JWT token:', error);
      throw new Error('Failed to generate authentication token');
    }
  }

  /**
   * Generate refresh token
   * @param {object} payload - Token payload (user data)
   * @returns {string} - Refresh token
   */
  generateRefreshToken(payload) {
    try {
      if (!payload || typeof payload !== 'object') {
        throw new Error('Invalid payload for refresh token');
      }

      const refreshToken = jwt.sign(payload, this.secret, {
        expiresIn: this.refreshExpiresIn,
        issuer: 'paradigm-backend',
        audience: 'paradigm-frontend'
      });

      return refreshToken;
    } catch (error) {
      console.error('Error generating refresh token:', error);
      throw new Error('Failed to generate refresh token');
    }
  }

  /**
   * Verify and decode JWT token
   * @param {string} token - JWT token to verify
   * @returns {object} - Decoded token payload
   */
  verifyToken(token) {
    try {
      if (!token || typeof token !== 'string') {
        throw new Error('Invalid token provided');
      }

      const decoded = jwt.verify(token, this.secret, {
        issuer: 'paradigm-backend',
        audience: 'paradigm-frontend'
      });

      return decoded;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Token has expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid token');
      } else {
        console.error('Error verifying JWT token:', error);
        throw new Error('Token verification failed');
      }
    }
  }

  /**
   * Verify refresh token
   * @param {string} refreshToken - Refresh token to verify
   * @returns {object} - Decoded refresh token payload
   */
  verifyRefreshToken(refreshToken) {
    try {
      if (!refreshToken || typeof refreshToken !== 'string') {
        throw new Error('Invalid refresh token provided');
      }

      const decoded = jwt.verify(refreshToken, this.secret, {
        issuer: 'paradigm-backend',
        audience: 'paradigm-frontend'
      });

      return decoded;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Refresh token has expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid refresh token');
      } else {
        console.error('Error verifying refresh token:', error);
        throw new Error('Refresh token verification failed');
      }
    }
  }

  /**
   * Refresh JWT token using refresh token
   * @param {string} refreshToken - Valid refresh token
   * @returns {object} - New access token and refresh token
   */
  refreshToken(refreshToken) {
    try {
      const decoded = this.verifyRefreshToken(refreshToken);
      
      // Generate new tokens
      const newAccessToken = this.generateToken({
        user_id: decoded.user_id,
        email: decoded.email,
        role: decoded.role,
        permission: decoded.permission,
        assigned_groups: decoded.assigned_groups
      });

      const newRefreshToken = this.generateRefreshToken({
        user_id: decoded.user_id,
        email: decoded.email,
        role: decoded.role,
        permission: decoded.permission,
        assigned_groups: decoded.assigned_groups
      });

      return {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
        expires_in: this.getTokenExpirationTime(this.expiresIn),
        refresh_expires_in: this.getTokenExpirationTime(this.refreshExpiresIn)
      };
    } catch (error) {
      console.error('Error refreshing token:', error);
      throw error;
    }
  }

  /**
   * Extract token from Authorization header
   * @param {string} authHeader - Authorization header value
   * @returns {string|null} - Extracted token or null
   */
  extractTokenFromHeader(authHeader) {
    if (!authHeader || typeof authHeader !== 'string') {
      return null;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }

  /**
   * Get token expiration time in seconds
   * @param {string} expiresIn - JWT expiresIn string
   * @returns {number} - Expiration time in seconds
   */
  getTokenExpirationTime(expiresIn) {
    const units = {
      s: 1,
      m: 60,
      h: 3600,
      d: 86400
    };

    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 3600; // Default to 1 hour
    }

    const value = parseInt(match[1]);
    const unit = match[2];
    return value * units[unit];
  }

  /**
   * Generate token payload for user
   * @param {object} user - User object
   * @returns {object} - Token payload
   */
  generateTokenPayload(user) {
    return {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      permission: user.permission,
      assigned_groups: user.assigned_groups,
      department: user.department,
      status: user.status
    };
  }

  /**
   * Check if token is about to expire (within 5 minutes)
   * @param {string} token - JWT token
   * @returns {boolean} - True if token expires soon
   */
  isTokenExpiringSoon(token) {
    try {
      const decoded = jwt.decode(token);
      if (!decoded || !decoded.exp) {
        return false;
      }

      const now = Math.floor(Date.now() / 1000);
      const fiveMinutes = 5 * 60; // 5 minutes in seconds
      
      return (decoded.exp - now) <= fiveMinutes;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get token expiration date
   * @param {string} token - JWT token
   * @returns {Date|null} - Expiration date or null
   */
  getTokenExpirationDate(token) {
    try {
      const decoded = jwt.decode(token);
      if (!decoded || !decoded.exp) {
        return null;
      }

      return new Date(decoded.exp * 1000);
    } catch (error) {
      return null;
    }
  }
}

// Create singleton instance
const jwtManager = new JWTManager();

module.exports = jwtManager; 