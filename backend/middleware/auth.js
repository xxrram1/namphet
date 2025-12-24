// ========================================
// Authentication Middleware
// JWT verification for protected routes
// ========================================

const { verifyToken } = require('../utils/token');

/**
 * Authentication middleware
 * Verifies JWT token from Authorization header
 */
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            error: 'No token provided',
            message: 'กรุณาเข้าสู่ระบบ'
        });
    }

    const token = authHeader.split(' ')[1]; // Remove 'Bearer '
    const decoded = verifyToken(token);

    if (!decoded) {
        return res.status(401).json({
            success: false,
            error: 'Invalid or expired token',
            message: 'Token หมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่'
        });
    }

    if (decoded.type !== 'access') {
        return res.status(401).json({
            success: false,
            error: 'Invalid token type',
            message: 'Token ไม่ถูกต้อง'
        });
    }

    // Attach user ID to request
    req.userId = decoded.userId;
    next();
}

/**
 * Optional authentication middleware
 * Allows request to proceed even without token
 */
function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const decoded = verifyToken(token);

        if (decoded && decoded.type === 'access') {
            req.userId = decoded.userId;
        }
    }

    next();
}

module.exports = {
    authenticate,
    optionalAuth
};
