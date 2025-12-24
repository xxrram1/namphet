// ========================================
// Virtual Pocket Garden - Backend Server
// Node.js + Express + MySQL + Authentication
// ========================================

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const config = require('./config');
const { authenticate } = require('./middleware/auth');

// Import route modules
const authRoutes = require('./routes/auth');
const partnerRoutes = require('./routes/partner');

const app = express();
const PORT = config.PORT;

// Middleware
app.use(cors({ origin: config.CORS_ORIGIN }));
app.use(express.json());

// ========================================
// Database Connection
// ========================================
const pool = mysql.createPool(config.DB_CONFIG);

// Set pool for route modules
authRoutes.setPool(pool);
partnerRoutes.setPool(pool);

// Test database connection
pool.getConnection()
  .then(connection => {
    console.log('✅ Connected to MySQL database');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
  });

// ========================================
// Helper Functions
// ========================================

/**
 * Determine plant growth stage based on total points
 */
function determineGrowthStage(totalPoints) {
  if (totalPoints < 100) return 1;      // Seed
  if (totalPoints < 300) return 2;      // Sprout
  if (totalPoints < 600) return 3;      // Young plant
  if (totalPoints < 1000) return 4;     // Growing
  if (totalPoints < 1500) return 5;     // Blooming
  if (totalPoints < 2200) return 6;     // Flowering
  if (totalPoints < 3000) return 7;     // Fruit bearing
  if (totalPoints < 4000) return 8;     // Mature
  if (totalPoints < 5500) return 9;     // Magnificent
  return 10;                            // Legendary
}

/**
 * Check if both users performed action today
 */
async function checkDualAction(plantId, activityType, date = new Date()) {
  const dateStr = date.toISOString().split('T')[0];

  const [rows] = await pool.query(
    `SELECT COUNT(DISTINCT user_id) as unique_users
     FROM activities
     WHERE plant_id = ? AND activity_type = ? AND activity_date = ?`,
    [plantId, activityType, dateStr]
  );

  return rows[0].unique_users === 2;
}

/**
 * Get user's garden (plant_id)
 */
async function getUserGarden(userId) {
  const [gardens] = await pool.query(
    `SELECT plant_id FROM plants
     WHERE user1_id = ? OR user2_id = ?`,
    [userId, userId]
  );

  return gardens.length > 0 ? gardens[0].plant_id : null;
}

// ========================================
// Auth Routes
// ========================================
app.use('/api/auth', authRoutes.router);
app.use('/api/partner', partnerRoutes.router);

// ========================================
// Protected Garden Routes
// ========================================

/**
 * GET /api/garden
 * Get current garden status for authenticated user
 */
app.get('/api/garden', authenticate, async (req, res) => {
  try {
    const userId = req.userId;

    // Get garden data
    const [gardens] = await pool.query(
      `SELECT p.*, 
              u1.display_name as partner1_name,
              u2.display_name as partner2_name
       FROM plants p
       JOIN users u1 ON p.user1_id = u1.user_id
       JOIN users u2 ON p.user2_id = u2.user_id
       WHERE p.user1_id = ? OR p.user2_id = ?`,
      [userId, userId]
    );

    if (gardens.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Garden not found',
        message: 'คุณยังไม่มีสวน กรุณาเชื่อมโยงกับคู่รักก่อน'
      });
    }

    const garden = gardens[0];

    // Get recent activities
    const [activities] = await pool.query(
      `SELECT a.*, u.display_name as user_name
       FROM activities a
       JOIN users u ON a.user_id = u.user_id
       WHERE a.plant_id = ?
       ORDER BY a.created_at DESC
       LIMIT 20`,
      [garden.plant_id]
    );

    // Check today's actions
    const today = new Date().toISOString().split('T')[0];
    const [todayActions] = await pool.query(
      `SELECT user_id, activity_type, COUNT(*) as count
       FROM activities
       WHERE plant_id = ? AND activity_date = ?
       GROUP BY user_id, activity_type`,
      [garden.plant_id, today]
    );

    res.json({
      success: true,
      garden: {
        ...garden,
        total_points: garden.energy_points + garden.happiness_points
      },
      activities,
      todayActions
    });

  } catch (error) {
    console.error('Error fetching garden:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch garden data',
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสวน'
    });
  }
});

/**
 * POST /api/water
 * Water the plant
 */
app.post('/api/water', authenticate, async (req, res) => {
  try {
    const userId = req.userId;

    // Get user's garden
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.status(404).json({
        success: false,
        error: 'No garden found',
        message: 'คุณยังไม่มีสวน กรุณาเชื่อมโยงกับคู่รักก่อน'
      });
    }

    const today = new Date().toISOString().split('T')[0];
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Check if user already watered today
      const [existingWater] = await connection.query(
        `SELECT * FROM activities
         WHERE plant_id = ? AND user_id = ? 
         AND activity_type = 'water' AND activity_date = ?`,
        [plantId, userId, today]
      );

      if (existingWater.length > 0) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          error: 'Already watered today',
          message: 'คุณรดน้ำไปแล้ววันนี้ กลับมาใหม่พรุ่งนี้นะ! 💧'
        });
      }

      // Record the watering activity
      const [activityResult] = await connection.query(
        `INSERT INTO activities (plant_id, user_id, activity_type, activity_value, activity_date, points_earned)
         VALUES (?, ?, 'water', 10, ?, 10)`,
        [plantId, userId, today]
      );

      // Check if both users have watered today
      const isDualAction = await checkDualAction(plantId, 'water', new Date());

      let bonusPoints = 10;
      let waterIncrease = 10;
      let message = 'รดน้ำสำเร็จ! 💧';

      if (isDualAction) {
        bonusPoints = 25; // Bonus for dual action
        waterIncrease = 20;
        message = '🎉 ทั้งคู่รดน้ำแล้ว! ต้นไม้มีความสุขมาก! +25 คะแนน';

        // Update activity to mark as dual action
        await connection.query(
          `UPDATE activities SET is_dual_action = TRUE WHERE activity_id = ?`,
          [activityResult.insertId]
        );
      }

      // Update plant stats
      await connection.query(
        `UPDATE plants 
         SET water_level = LEAST(water_level + ?, 100),
             energy_points = energy_points + ?,
             total_water_count = total_water_count + 1,
             last_watered_at = NOW(),
             last_interaction_at = NOW()
         WHERE plant_id = ?`,
        [waterIncrease, bonusPoints, plantId]
      );

      // Get updated plant data
      const [updatedPlant] = await connection.query(
        'SELECT * FROM plants WHERE plant_id = ?',
        [plantId]
      );

      const plant = updatedPlant[0];
      const totalPoints = plant.energy_points + plant.happiness_points;
      const newStage = determineGrowthStage(totalPoints);

      // Check for level up
      if (newStage > plant.growth_stage) {
        await connection.query(
          `UPDATE plants SET growth_stage = ? WHERE plant_id = ?`,
          [newStage, plantId]
        );

        // Log milestone
        await connection.query(
          `INSERT INTO activities (plant_id, user_id, activity_type, activity_value, activity_date)
           VALUES (?, ?, 'milestone', ?, ?)`,
          [plantId, userId, newStage, today]
        );

        message = `🌟 เลเวลอัพ! ต้นไม้เติบโตเป็นระดับ ${newStage} แล้ว!`;
      }

      await connection.commit();

      res.json({
        success: true,
        message,
        isDualAction,
        pointsEarned: bonusPoints,
        newWaterLevel: Math.min(plant.water_level + waterIncrease, 100),
        newGrowthStage: newStage
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Error watering plant:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to water plant',
      message: 'เกิดข้อผิดพลาดในการรดน้ำ'
    });
  }
});

/**
 * POST /api/fertilize
 * Send love message / fertilize the plant
 */
app.post('/api/fertilize', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const { message } = req.body;

    // Get user's garden
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.status(404).json({
        success: false,
        error: 'No garden found',
        message: 'คุณยังไม่มีสวน กรุณาเชื่อมโยงกับคู่รักก่อน'
      });
    }

    const today = new Date().toISOString().split('T')[0];
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Record the fertilizer activity
      const [activityResult] = await connection.query(
        `INSERT INTO activities (plant_id, user_id, activity_type, activity_value, activity_date, message_content, points_earned)
         VALUES (?, ?, 'fertilizer', 15, ?, ?, 15)`,
        [plantId, userId, today, message || 'ส่งความรักให้ต้นไม้ 💕', 15]
      );

      // Check if both users have sent messages today
      const isDualAction = await checkDualAction(plantId, 'fertilizer', new Date());

      let bonusPoints = 15;
      let sunlightIncrease = 15;
      let responseMessage = 'ส่งความรักให้ต้นไม้แล้ว! 💕';

      if (isDualAction) {
        bonusPoints = 30;
        sunlightIncrease = 25;
        responseMessage = '💝 ทั้งคู่ส่งความรัก! ต้นไม้เปล่งประกาย! +30 คะแนน';

        await connection.query(
          `UPDATE activities SET is_dual_action = TRUE WHERE activity_id = ?`,
          [activityResult.insertId]
        );
      }

      // Update plant stats
      await connection.query(
        `UPDATE plants 
         SET sunlight_level = LEAST(sunlight_level + ?, 100),
             happiness_points = happiness_points + ?,
             total_fertilizer_count = total_fertilizer_count + 1,
             last_interaction_at = NOW()
         WHERE plant_id = ?`,
        [sunlightIncrease, bonusPoints, plantId]
      );

      // Get updated plant data
      const [updatedPlant] = await connection.query(
        'SELECT * FROM plants WHERE plant_id = ?',
        [plantId]
      );

      const plant = updatedPlant[0];
      const totalPoints = plant.energy_points + plant.happiness_points;
      const newStage = determineGrowthStage(totalPoints);

      // Check for level up
      if (newStage > plant.growth_stage) {
        await connection.query(
          `UPDATE plants SET growth_stage = ? WHERE plant_id = ?`,
          [newStage, plantId]
        );

        await connection.query(
          `INSERT INTO activities (plant_id, user_id, activity_type, activity_value, activity_date)
           VALUES (?, ?, 'milestone', ?, ?)`,
          [plantId, userId, newStage, today]
        );

        responseMessage = `🌟 เลเวลอัพ! ต้นไม้เติบโตเป็นระดับ ${newStage} แล้ว!`;
      }

      await connection.commit();

      res.json({
        success: true,
        message: responseMessage,
        isDualAction,
        pointsEarned: bonusPoints,
        newSunlightLevel: Math.min(plant.sunlight_level + sunlightIncrease, 100),
        newGrowthStage: newStage
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Error fertilizing plant:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fertilize plant',
      message: 'เกิดข้อผิดพลาดในการส่งความรัก'
    });
  }
});

/**
 * GET /api/activities
 * Get activity history for user's garden
 */
app.get('/api/activities', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const limit = req.query.limit || 50;

    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.json({
        success: true,
        activities: []
      });
    }

    const [activities] = await pool.query(
      `SELECT a.*, u.display_name as user_name
       FROM activities a
       JOIN users u ON a.user_id = u.user_id
       WHERE a.plant_id = ?
       ORDER BY a.created_at DESC
       LIMIT ?`,
      [plantId, parseInt(limit)]
    );

    res.json({
      success: true,
      activities
    });

  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch activities',
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลกิจกรรม'
    });
  }
});

/**
 * GET /api/stats
 * Get detailed statistics for user's garden
 */
app.get('/api/stats', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.json({
        success: true,
        stats: {
          total_activities: 0,
          total_waters: 0,
          total_fertilizers: 0,
          dual_actions: 0,
          total_points_from_activities: 0
        }
      });
    }

    const [stats] = await pool.query(
      `SELECT 
         COUNT(*) as total_activities,
         SUM(CASE WHEN activity_type = 'water' THEN 1 ELSE 0 END) as total_waters,
         SUM(CASE WHEN activity_type = 'fertilizer' THEN 1 ELSE 0 END) as total_fertilizers,
         SUM(CASE WHEN is_dual_action = TRUE THEN 1 ELSE 0 END) as dual_actions,
         SUM(points_earned) as total_points_from_activities
       FROM activities
       WHERE plant_id = ?`,
      [plantId]
    );

    res.json({
      success: true,
      stats: stats[0]
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics',
      message: 'เกิดข้อผิดพลาดในการดึงสถิติ'
    });
  }
});

/**
 * GET /api/messages
 * Get chat messages for user's garden
 */
app.get('/api/messages', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.json({
        success: true,
        messages: []
      });
    }

    // Fetch love messages (fertilizer activities with message_content)
    const [messages] = await pool.query(
      `SELECT 
        a.activity_id as message_id,
        a.user_id as sender_id,
        u.display_name as sender_name,
        a.message_content as message,
        a.created_at as sent_at,
        (a.user_id = ?) as is_me
       FROM activities a
       JOIN users u ON a.user_id = u.user_id
       WHERE a.plant_id = ? 
         AND a.activity_type = 'fertilizer'
         AND a.message_content IS NOT NULL
         AND a.message_content != ''
       ORDER BY a.created_at DESC
       LIMIT 50`,
      [userId, plantId]
    );

    res.json({
      success: true,
      messages: messages.reverse() // Oldest first for chat display
    });

  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages',
      message: 'เกิดข้อผิดพลาดในการดึงข้อความ'
    });
  }
});

// ========================================
// Stock Market API Endpoints
// ========================================

/**
 * GET /api/stocks
 * Get all available stock types
 */
app.get('/api/stocks', authenticate, async (req, res) => {
  try {
    const [stocks] = await pool.query(
      `SELECT id, ticker, title, base_value as value, icon
       FROM love_stocks
       ORDER BY base_value DESC`
    );

    res.json({
      success: true,
      stocks
    });

  } catch (error) {
    console.error('Error fetching stocks:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stocks',
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลหุ้น'
    });
  }
});

/**
 * POST /api/trade
 * Log a new loving activity (trade)
 */
app.post('/api/trade', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const { stock_id, note } = req.body;

    if (!stock_id) {
      return res.status(400).json({
        success: false,
        message: 'กรุณาเลือกกิจกรรม'
      });
    }

    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบสวนของคุณ'
      });
    }

    // Get stock info
    const [stocks] = await pool.query(
      'SELECT * FROM love_stocks WHERE id = ?',
      [stock_id]
    );

    if (stocks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบกิจกรรมนี้'
      });
    }

    const stock = stocks[0];
    const points = stock.base_value;

    // Insert transaction
    await pool.query(
      `INSERT INTO transactions (user_id, plant_id, stock_id, points, note, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [userId, plantId, stock_id, points, note || '']
    );

    // Update daily index
    const today = new Date().toISOString().split('T')[0];
    await pool.query(
      `INSERT INTO daily_index (date, plant_id, total_points, activity_count)
       VALUES (?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE 
         total_points = total_points + VALUES(total_points),
         activity_count = activity_count + 1`,
      [today, plantId, points]
    );

    // Get new total
    const [totals] = await pool.query(
      'SELECT SUM(total_points) as total FROM daily_index WHERE plant_id = ?',
      [plantId]
    );

    const newTotal = totals[0]?.total || 0;

    res.json({
      success: true,
      points,
      message: `บันทึก ${stock.title} สำเร็จ! +${points} คะแนน`,
      new_total: newTotal
    });

  } catch (error) {
    console.error('Error logging trade:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to log trade',
      message: 'เกิดข้อผิดพลาดในการบันทึกกิจกรรม'
    });
  }
});

/**
 * GET /api/market-summary
 * Get market summary with chart data and top gainers
 */
app.get('/api/market-summary', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.json({
        success: true,
        current_index: 0,
        change_percent: 0,
        chart_data: [],
        top_gainers: []
      });
    }

    // Get 7-day chart data
    const [chartData] = await pool.query(
      `SELECT date, total_points as points
       FROM daily_index
       WHERE plant_id = ?
         AND date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       ORDER BY date ASC`,
      [plantId]
    );

    // Get current total
    const [totals] = await pool.query(
      'SELECT SUM(total_points) as total FROM daily_index WHERE plant_id = ?',
      [plantId]
    );

    const currentIndex = totals[0]?.total || 0;

    // Calculate change percentage
    let changePercent = 0;
    if (chartData.length >= 2) {
      const today = chartData[chartData.length - 1]?.points || 0;
      const yesterday = chartData[chartData.length - 2]?.points || 1;
      changePercent = ((today - yesterday) / yesterday * 100).toFixed(1);
    }

    // Get top gainers
    const [topGainers] = await pool.query(
      `SELECT 
        s.ticker,
        s.title,
        s.icon,
        COUNT(*) as count,
        SUM(t.points) as total_points
       FROM transactions t
       JOIN love_stocks s ON t.stock_id = s.id
       WHERE t.plant_id = ?
         AND t.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       GROUP BY s.id
       ORDER BY total_points DESC
       LIMIT 5`,
      [plantId]
    );

    res.json({
      success: true,
      current_index: currentIndex,
      change_percent: parseFloat(changePercent),
      chart_data: chartData,
      top_gainers: topGainers
    });

  } catch (error) {
    console.error('Error fetching market summary:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch market summary',
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลตลาด'
    });
  }
});

/**
 * GET /api/transactions
 * Get recent transaction history
 */
app.get('/api/transactions', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.json({
        success: true,
        transactions: []
      });
    }

    const [transactions] = await pool.query(
      `SELECT 
        t.id,
        t.points,
        t.note,
        t.created_at,
        u.display_name as user_name,
        s.ticker,
        s.title,
        s.icon
       FROM transactions t
       JOIN users u ON t.user_id = u.user_id
       JOIN love_stocks s ON t.stock_id = s.id
       WHERE t.plant_id = ?
       ORDER BY t.created_at DESC
       LIMIT 50`,
      [plantId]
    );

    res.json({
      success: true,
      transactions
    });

  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transactions',
      message: 'เกิดข้อผิดพลาดในการดึงประวัติกิจกรรม'
    });
  }
});

// ========================================
// Achievement System API Endpoints
// ========================================

/**
 * GET /api/achievements
 * Get all available achievements and user's unlocked status
 */
app.get('/api/achievements', authenticate, async (req, res) => {
  try {
    const userId = req.userId;

    const [achievements] = await pool.query(
      `SELECT 
        a.*,
        CASE WHEN ua.id IS NOT NULL THEN 1 ELSE 0 END as unlocked,
        ua.unlocked_at
       FROM achievements a
       LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = ?
       ORDER BY a.requirement_value ASC`,
      [userId]
    );

    res.json({
      success: true,
      achievements
    });

  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch achievements'
    });
  }
});

/**
 * POST /api/achievements/check
 * Check and unlock new achievements for user
 */
app.post('/api/achievements/check', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.json({ success: true, newAchievements: [] });
    }

    const [plantStats] = await pool.query(
      'SELECT current_streak, energy_points, happiness_points FROM plants WHERE plant_id = ?',
      [plantId]
    );

    if (plantStats.length === 0) {
      return res.json({ success: true, newAchievements: [] });
    }

    const stats = plantStats[0];
    const totalPoints = stats.energy_points + stats.happiness_points;
    const streak = stats.current_streak;

    const [messageCounts] = await pool.query(
      `SELECT COUNT(*) as count FROM activities 
       WHERE plant_id = ? AND activity_type = 'fertilizer' 
       AND user_id = ? AND message_content IS NOT NULL`,
      [plantId, userId]
    );
    const messageCount = messageCounts[0]?.count || 0;

    const [activityCounts] = await pool.query(
      'SELECT COUNT(*) as count FROM activities WHERE plant_id = ? AND user_id = ?',
      [plantId, userId]
    );
    const activityCount = activityCounts[0]?.count || 0;

    const [availableAchievements] = await pool.query(
      `SELECT a.* FROM achievements a
       WHERE NOT EXISTS (
         SELECT 1 FROM user_achievements ua 
         WHERE ua.achievement_id = a.id AND ua.user_id = ?
       )`,
      [userId]
    );

    const newlyUnlocked = [];

    for (const achievement of availableAchievements) {
      let shouldUnlock = false;

      switch (achievement.requirement_type) {
        case 'streak':
          shouldUnlock = streak >= achievement.requirement_value;
          break;
        case 'points':
          shouldUnlock = totalPoints >= achievement.requirement_value;
          break;
        case 'messages':
          shouldUnlock = messageCount >= achievement.requirement_value;
          break;
        case 'activities':
          shouldUnlock = activityCount >= achievement.requirement_value;
          break;
      }

      if (shouldUnlock) {
        await pool.query(
          'INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)',
          [userId, achievement.id]
        );
        newlyUnlocked.push(achievement);
      }
    }

    res.json({
      success: true,
      newAchievements: newlyUnlocked
    });

  } catch (error) {
    console.error('Error checking achievements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check achievements'
    });
  }
});

// POST /api/change-password
app.post('/api/change-password', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }

    const [users] = await pool.query('SELECT * FROM users WHERE user_id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้' });
    }

    const isValid = await bcrypt.compare(currentPassword, users[0].password_hash);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE user_id = ?', [newHash, userId]);

    res.json({ success: true, message: 'เปลี่ยนรหัสผ่านสำเร็จ' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาด' });
  }
});

// POST /api/dividend
app.post('/api/dividend', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const plantId = await getUserGarden(userId);

    if (!plantId) {
      return res.json({ success: false, message: 'ไม่พบสวนของคุณ' });
    }

    const [plants] = await pool.query(
      'SELECT energy_points + happiness_points as total FROM plants WHERE plant_id = ?',
      [plantId]
    );

    const totalPoints = plants[0]?.total || 0;

    if (totalPoints % 100 !== 0 || totalPoints === 0) {
      return res.json({ success: false, message: 'ยังไม่ถึง milestone' });
    }

    const rarityRoll = Math.random();
    const rarity = rarityRoll < 0.05 ? 'epic' : (rarityRoll < 0.25 ? 'rare' : 'common');

    const [rewards] = await pool.query(
      'SELECT * FROM rewards WHERE rarity = ? ORDER BY RAND() LIMIT 1',
      [rarity]
    );

    if (rewards.length === 0) {
      return res.status(500).json({ success: false, message: 'ไม่พบรางวัล' });
    }

    const reward = rewards[0];

    await pool.query(
      'INSERT INTO user_rewards (user_id, plant_id, reward_id) VALUES (?, ?, ?)',
      [userId, plantId, reward.id]
    );

    res.json({
      success: true,
      reward: {
        title: reward.title,
        description: reward.description,
        icon: reward.icon,
        rarity: reward.rarity
      },
      message: `ยินดีด้วย! คุณได้รับ ${reward.title}!`
    });
  } catch (error) {
    console.error('Error rolling dividend:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาด' });
  }
});

// ========================================
// Server Start
// ========================================
app.listen(PORT, () => {
  console.log(`🌱 Virtual Pocket Garden API running on port ${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}`);
  console.log(`🔐 Authentication enabled with JWT`);
});
