// ========================================
// Partner Linking Routes
// Request, Accept, Reject partner links
// ========================================

const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Database pool - will be set from server.js
let pool;

function setPool(dbPool) {
    pool = dbPool;
}

// All routes require authentication
router.use(authenticate);

// ========================================
// POST /api/partner/request
// Send partner link request
// ========================================
router.post('/request',
    [
        body('email').isEmail().normalizeEmail().withMessage('Email ไม่ถูกต้อง')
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

            const { email } = req.body;
            const requesterId = req.userId;

            // Check if user already has a partner
            const [currentUser] = await pool.query(
                'SELECT partner_id, email FROM users WHERE user_id = ?',
                [requesterId]
            );

            if (currentUser[0].partner_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Already has partner',
                    message: 'คุณมีคู่รักแล้ว'
                });
            }

            // Can't send request to self
            if (email === currentUser[0].email) {
                return res.status(400).json({
                    success: false,
                    error: 'Cannot send to self',
                    message: 'ไม่สามารถส่งคำขอหาตัวเองได้'
                });
            }

            // Check if there's already a pending request
            const [existingRequests] = await pool.query(
                `SELECT * FROM partner_requests 
         WHERE requester_id = ? AND target_email = ? AND status = 'pending'`,
                [requesterId, email]
            );

            if (existingRequests.length > 0) {
                return res.status(400).json({
                    success: false,
                    error: 'Request already sent',
                    message: 'คุณส่งคำขอไปแล้ว'
                });
            }

            // Create request
            await pool.query(
                `INSERT INTO partner_requests (requester_id, target_email, status, created_at)
         VALUES (?, ?, 'pending', NOW())`,
                [requesterId, email]
            );

            res.json({
                success: true,
                message: `✅ ส่งคำขอแล้ว! เมื่อ ${email} สมัครสมาชิกและเข้าสู่ระบบ จะเห็นคำขอของคุณ`
            });

        } catch (error) {
            console.error('Partner request error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to send request',
                message: 'เกิดข้อผิดพลาดในการส่งคำขอ'
            });
        }
    }
);

// ========================================
// GET /api/partner/requests
// Get pending partner requests for current user
// ========================================
router.get('/requests', async (req, res) => {
    try {
        const userId = req.userId;

        // Get user email
        const [currentUser] = await pool.query(
            'SELECT email FROM users WHERE user_id = ?',
            [userId]
        );

        const userEmail = currentUser[0].email;

        // Get pending requests sent to this user
        const [requests] = await pool.query(
            `SELECT pr.*, u.display_name as requester_name, u.email as requester_email
       FROM partner_requests pr
       JOIN users u ON pr.requester_id = u.user_id
       WHERE pr.target_email = ? AND pr.status = 'pending'
       ORDER BY pr.created_at DESC`,
            [userEmail]
        );

        res.json({
            success: true,
            requests
        });

    } catch (error) {
        console.error('Get requests error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get requests',
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลคำขอ'
        });
    }
});

// ========================================
// POST /api/partner/accept/:requestId
// Accept partner request
// ========================================
router.post('/accept/:requestId', async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const { requestId } = req.params;
        const accepterId = req.userId;

        // Get request details
        const [requests] = await connection.query(
            `SELECT pr.*, u.email as accepter_email
       FROM partner_requests pr
       CROSS JOIN users u
       WHERE pr.request_id = ? AND u.user_id = ? AND pr.status = 'pending'`,
            [requestId, accepterId]
        );

        if (requests.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                error: 'Request not found',
                message: 'ไม่พบคำขอ'
            });
        }

        const request = requests[0];

        // Verify accepter email matches target email
        if (request.accepter_email !== request.target_email) {
            await connection.rollback();
            return res.status(403).json({
                success: false,
                error: 'Unauthorized',
                message: 'คุณไม่มีสิทธิ์ยอมรับคำขอนี้'
            });
        }

        const requesterId = request.requester_id;

        // Check if both users don't already have partners
        const [users] = await connection.query(
            'SELECT user_id, partner_id FROM users WHERE user_id IN (?, ?)',
            [requesterId, accepterId]
        );

        for (const user of users) {
            if (user.partner_id) {
                await connection.rollback();
                return res.status(400).json({
                    success: false,
                    error: 'User already has partner',
                    message: 'ผู้ใช้คนหนึ่งมีคู่รักแล้ว'
                });
            }
        }

        // Link users as partners
        await connection.query(
            'UPDATE users SET partner_id = ? WHERE user_id = ?',
            [accepterId, requesterId]
        );

        await connection.query(
            'UPDATE users SET partner_id = ? WHERE user_id = ?',
            [requesterId, accepterId]
        );

        // Update request status
        await connection.query(
            `UPDATE partner_requests SET status = 'accepted', updated_at = NOW()
       WHERE request_id = ?`,
            [requestId]
        );

        // Reject all other pending requests for both users
        await connection.query(
            `UPDATE partner_requests 
       SET status = 'rejected', updated_at = NOW()
       WHERE (requester_id IN (?, ?) OR target_email IN (
         SELECT email FROM users WHERE user_id IN (?, ?)
       ))
       AND request_id != ? AND status = 'pending'`,
            [requesterId, accepterId, requesterId, accepterId, requestId]
        );

        // Create shared garden
        await connection.query(
            `INSERT INTO plants (user1_id, user2_id, growth_stage, water_level, sunlight_level, created_at)
       VALUES (?, ?, 1, 50, 50, NOW())`,
            [Math.min(requesterId, accepterId), Math.max(requesterId, accepterId)]
        );

        await connection.commit();

        res.json({
            success: true,
            message: '🎉 เชื่อมโยงกับคู่รักสำเร็จ! สวนของคุณพร้อมแล้ว'
        });

    } catch (error) {
        await connection.rollback();
        console.error('Accept partner error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to accept request',
            message: 'เกิดข้อผิดพลาดในการยอมรับคำขอ'
        });
    } finally {
        connection.release();
    }
});

// ========================================
// POST /api/partner/reject/:requestId
// Reject partner request
// ========================================
router.post('/reject/:requestId', async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.userId;

        // Get request to verify
        const [requests] = await pool.query(
            `SELECT pr.*, u.email as user_email
       FROM partner_requests pr
       CROSS JOIN users u
       WHERE pr.request_id = ? AND u.user_id = ? AND pr.status = 'pending'`,
            [requestId, userId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Request not found',
                message: 'ไม่พบคำขอ'
            });
        }

        const request = requests[0];

        // Verify user is the target
        if (request.user_email !== request.target_email) {
            return res.status(403).json({
                success: false,
                error: 'Unauthorized',
                message: 'คุณไม่มีสิทธิ์ปฏิเสธคำขอนี้'
            });
        }

        // Update request status
        await pool.query(
            `UPDATE partner_requests SET status = 'rejected', updated_at = NOW()
       WHERE request_id = ?`,
            [requestId]
        );

        res.json({
            success: true,
            message: 'ปฏิเสธคำขอแล้ว'
        });

    } catch (error) {
        console.error('Reject partner error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to reject request',
            message: 'เกิดข้อผิดพลาดในการปฏิเสธคำขอ'
        });
    }
});

// ========================================
// DELETE /api/partner/unlink
// Unlink from current partner
// ========================================
router.delete('/unlink', async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const userId = req.userId;

        // Get user and partner
        const [users] = await connection.query(
            'SELECT user_id, partner_id FROM users WHERE user_id = ?',
            [userId]
        );

        if (!users[0].partner_id) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                error: 'No partner to unlink',
                message: 'คุณยังไม่มีคู่รัก'
            });
        }

        const partnerId = users[0].partner_id;

        // Unlink both users
        await connection.query(
            'UPDATE users SET partner_id = NULL WHERE user_id IN (?, ?)',
            [userId, partnerId]
        );

        // Delete shared garden
        await connection.query(
            'DELETE FROM plants WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)',
            [userId, partnerId, partnerId, userId]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'ยกเลิกการเชื่อมโยงแล้ว'
        });

    } catch (error) {
        await connection.rollback();
        console.error('Unlink partner error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to unlink',
            message: 'เกิดข้อผิดพลาดในการยกเลิกการเชื่อมโยง'
        });
    } finally {
        connection.release();
    }
});

module.exports = { router, setPool };
