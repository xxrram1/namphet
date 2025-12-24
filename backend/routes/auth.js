// ========================================
// Authentication Routes
// Login, Register, Logout, Token Refresh
// ========================================

const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const { generateTokenPair, verifyToken } = require('../utils/token');
const { authenticate } = require('../middleware/auth');
const config = require('../config');

const router = express.Router();

// Database pool - will be set from server.js
let pool;

function setPool(dbPool) {
    pool = dbPool;
}

// ========================================
// POST /api/auth/register
// Register new user
// ========================================
router.post('/register',
    [
        body('username').trim().isLength({ min: 3 }).withMessage('Username ต้องมีอย่างน้อย 3 ตัวอักษร'),
        body('display_name').trim().notEmpty().withMessage('กรุณาใส่ชื่อแสดง'),
        body('email').isEmail().normalizeEmail().withMessage('Email ไม่ถูกต้อง'),
        body('password').isLength({ min: 8 }).withMessage('Password ต้องมีอย่างน้อย 8 ตัวอักษร')
    ],
    async (req, res) => {
        try {
            // Validate input
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array(),
                    message: errors.array()[0].msg
                });
            }

            const { username, display_name, email, password } = req.body;

            // Check if email already exists
            const [existingUsers] = await pool.query(
                'SELECT user_id FROM users WHERE email = ? OR username = ?',
                [email, username]
            );

            if (existingUsers.length > 0) {
                return res.status(400).json({
                    success: false,
                    error: 'User already exists',
                    message: 'Email หรือ Username นี้ถูกใช้แล้ว'
                });
            }

            // Hash password
            const password_hash = await bcrypt.hash(password, config.BCRYPT_ROUNDS);

            // Insert user
            const [result] = await pool.query(
                `INSERT INTO users (username, display_name, email, password_hash, created_at)
         VALUES (?, ?, ?, ?, NOW())`,
                [username, display_name, email, password_hash]
            );

            const userId = result.insertId;

            // Generate tokens
            const tokens = generateTokenPair(userId);

            // Get user data (without password)
            const [users] = await pool.query(
                `SELECT user_id, username, display_name, email, partner_id, created_at
         FROM users WHERE user_id = ?`,
                [userId]
            );

            res.status(201).json({
                success: true,
                message: 'ลงทะเบียนสำเร็จ!',
                token: tokens.token,
                refreshToken: tokens.refreshToken,
                user: users[0]
            });

        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({
                success: false,
                error: 'Registration failed',
                message: 'เกิดข้อผิดพลาดในการลงทะเบียน'
            });
        }
    }
);

// ========================================
// POST /api/auth/login
// Login user
// ========================================
router.post('/login',
    [
        body('email').isEmail().normalizeEmail().withMessage('Email ไม่ถูกต้อง'),
        body('password').notEmpty().withMessage('กรุณาใส่ Password')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array(),
                    message: errors.array()[0].msg
                });
            }

            const { email, password } = req.body;

            // Get user by email
            const [users] = await pool.query(
                'SELECT * FROM users WHERE email = ?',
                [email]
            );

            if (users.length === 0) {
                return res.status(401).json({
                    success: false,
                    error: 'Invalid credentials',
                    message: 'Email หรือ Password ไม่ถูกต้อง'
                });
            }

            const user = users[0];

            // Verify password
            const isValidPassword = await bcrypt.compare(password, user.password_hash);

            if (!isValidPassword) {
                return res.status(401).json({
                    success: false,
                    error: 'Invalid credentials',
                    message: 'Email หรือ Password ไม่ถูกต้อง'
                });
            }

            // Update last login
            await pool.query(
                'UPDATE users SET last_login = NOW() WHERE user_id = ?',
                [user.user_id]
            );

            // Generate tokens
            const tokens = generateTokenPair(user.user_id);

            // Remove password from response
            delete user.password_hash;
            delete user.reset_token;
            delete user.reset_token_expires;

            res.json({
                success: true,
                message: 'เข้าสู่ระบบสำเร็จ!',
                token: tokens.token,
                refreshToken: tokens.refreshToken,
                user
            });

        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                error: 'Login failed',
                message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
            });
        }
    }
);

// ========================================
// POST /api/auth/refresh
// Refresh access token
// ========================================
router.post('/refresh', async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                error: 'No refresh token provided',
                message: 'กรุณาใส่ Refresh Token'
            });
        }

        const decoded = verifyToken(refreshToken);

        if (!decoded || decoded.type !== 'refresh') {
            return res.status(401).json({
                success: false,
                error: 'Invalid refresh token',
                message: 'Refresh Token ไม่ถูกต้อง'
            });
        }

        // Generate new token pair
        const tokens = generateTokenPair(decoded.userId);

        res.json({
            success: true,
            message: 'Token refreshed',
            token: tokens.token,
            refreshToken: tokens.refreshToken
        });

    } catch (error) {
        console.error('Refresh error:', error);
        res.status(500).json({
            success: false,
            error: 'Token refresh failed',
            message: 'เกิดข้อผิดพลาดในการ Refresh Token'
        });
    }
});

// ========================================
// GET /api/auth/me
// Get current user info
// ========================================
router.get('/me', authenticate, async (req, res) => {
    try {
        const [users] = await pool.query(
            `SELECT user_id, username, display_name, email, partner_id, 
              email_verified, last_login, created_at
       FROM users WHERE user_id = ?`,
            [req.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                message: 'ไม่พบข้อมูลผู้ใช้'
            });
        }

        res.json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get user',
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้'
        });
    }
});

// ========================================
// POST /api/auth/logout
// Logout (client-side token removal)
// ========================================
router.post('/logout', authenticate, (req, res) => {
    // In a stateless JWT system, logout is handled client-side
    // by removing tokens from storage
    res.json({
        success: true,
        message: 'ออกจากระบบสำเร็จ'
    });
});

module.exports = { router, setPool };
