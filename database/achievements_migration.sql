-- ========================================
-- Achievement System - Database Migration
-- Add tables for badges and achievements
-- ========================================

-- Table: achievements
-- Defines all available achievements/badges
CREATE TABLE IF NOT EXISTS achievements (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(10),
  requirement_type VARCHAR(50), -- 'streak', 'points', 'messages', 'activities'
  requirement_value INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: user_achievements
-- Tracks which users have unlocked which achievements
CREATE TABLE IF NOT EXISTS user_achievements (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  achievement_id INT NOT NULL,
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_achievement (user_id, achievement_id),
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Sample Achievement Data
-- ========================================

INSERT INTO achievements (code, title, description, icon, requirement_type, requirement_value) VALUES
-- Streak-based
('FIRST_WEEK', 'สัปดาห์แรก', 'รักษา Streak ได้ 7 วันแรก', '🔥', 'streak', 7),
('TWO_WEEKS', 'สองสัปดาห์', 'รักษา Streak ได้ 14 วัน', '💪', 'streak', 14),
('ONE_MONTH', 'เดือนแรก', 'รักษา Streak ได้ 30 วัน', '🌟', 'streak', 30),
('GOLDEN_STREAK', 'Streak ทอง', 'รักษา Streak ได้ 100 วัน', '🏆', 'streak', 100),

-- Points-based
('CENTURY', '100 คะแนน', 'สะสมคะแนนรวม 100 คะแนน', '💯', 'points', 100),
('HALF_K', '500 คะแนน', 'สะสมคะแนนรวม 500 คะแนน', '⭐', 'points', 500),
('MILESTONE_1K', '1,000 คะแนน', 'สะสมคะแนนรวม 1,000 คะแนน', '🎯', 'points', 1000),
('MILESTONE_5K', '5,000 คะแนน', 'สะสมคะแนนรวม 5,000 คะแนน', '💎', 'points', 5000),

-- Message-based
('CHATTY', 'นักพูด', 'ส่งข้อความรัก 50 ข้อความ', '💬', 'messages', 50),
('ROMANTIC', 'โรแมนติก', 'ส่งข้อความรัก 100 ข้อความ', '💕', 'messages', 100),
('LOVE_POET', 'กวีแห่งความรัก', 'ส่งข้อความรัก 500 ข้อความ', '✍️', 'messages', 500),

-- Activity-based
('ACTIVE', 'คนขยัน', 'ทำกิจกรรม 100 ครั้ง', '🎪', 'activities', 100),
('SUPER_ACTIVE', 'ขยันสุดๆ', 'ทำกิจกรรม 500 ครั้ง', '🚀', 'activities', 500),
('LEGEND', 'ตำนาน', 'ทำกิจกรรม 1,000 ครั้ง', '👑', 'activities', 1000);

-- ========================================
-- Complete
-- ========================================
-- Run this file in HeidiSQL to add achievement system
