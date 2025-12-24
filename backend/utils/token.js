// ========================================
// JWT Token Utilities
// Token generation and verification
// ========================================

const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Generate access token
 * @param {number} userId - User ID
 * @returns {string} JWT token
 */
function generateToken(userId) {
    return jwt.sign(
        { userId, type: 'access' },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRES_IN }
    );
}

/**
 * Generate refresh token
 * @param {number} userId - User ID
 * @returns {string} JWT refresh token
 */
function generateRefreshToken(userId) {
    return jwt.sign(
        { userId, type: 'refresh' },
        config.JWT_SECRET,
        { expiresIn: config.JWT_REFRESH_EXPIRES_IN }
    );
}

/**
 * Verify and decode token
 * @param {string} token - JWT token
 * @returns {object|null} Decoded payload or null if invalid
 */
function verifyToken(token) {
    try {
        const decoded = jwt.verify(token, config.JWT_SECRET);
        return decoded;
    } catch (error) {
        return null;
    }
}

/**
 * Generate both access and refresh tokens
 * @param {number} userId - User ID
 * @returns {object} Object with token and refreshToken
 */
function generateTokenPair(userId) {
    return {
        token: generateToken(userId),
        refreshToken: generateRefreshToken(userId)
    };
}

module.exports = {
    generateToken,
    generateRefreshToken,
    verifyToken,
    generateTokenPair
};
