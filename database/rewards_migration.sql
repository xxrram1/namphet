-- ========================================
-- Dividend/Reward System - Database Migration
-- Add rewards table for milestone prizes
-- ========================================

-- Table: rewards
-- Stores available reward coupons
CREATE TABLE IF NOT EXISTS rewards (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  icon VARCHAR(10),
  rarity VARCHAR(20) DEFAULT 'common', -- 'common', 'rare', 'epic'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: user_rewards
-- Tracks rewards won by users
CREATE TABLE IF NOT EXISTS user_rewards (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  plant_id INT NOT NULL,
  reward_id INT NOT NULL,
  won_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  redeemed TINYINT(1) DEFAULT 0,
  redeemed_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (plant_id) REFERENCES plants(plant_id) ON DELETE CASCADE,
  FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_plant (plant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Sample Reward Data
-- ========================================

INSERT INTO rewards (code, title, description, icon, rarity) VALUES
-- Common rewards
('MASSAGE_30', 'นวด 30 นาที', 'คูปองนวดฟรี 30 นาที', '💆', 'common'),
('CHOOSE_MOVIE', 'เลือกหนังได้', 'สิทธิ์เลือกหนังดูคนเดียว', '🎬', 'common'),
('COOK_MEAL', 'ทำอาหารให้', 'คูปองทำอาหารมื้อหนึ่ง', '🍳', 'common'),
('WASH_DISHES', 'ล้างจานแทน', 'ไม่ต้องล้างจาน 1 วัน', '🧽', 'common'),
('BREAKFAST_BED', 'อาหารเช้าบนเตียง', 'อาหารเช้าบนเตียง 1 ครั้ง', '🥞', 'common'),

-- Rare rewards
('DATE_NIGHT', 'เดทสุดพิเศษ', 'เดทตามที่เลือกได้เต็มที่', '🌹', 'rare'),
('SPA_DAY', 'วันสปา', 'ไปสปาด้วยกัน', '💝', 'rare'),
('WEEKEND_TRIP', 'เที่ยววันหยุด', 'เที่ยวสุดสัปดาห์ที่เลือก', '🏖️', 'rare'),
('FANCY_DINNER', 'มื้อพิเศษ', 'ทานอาหารร้านหรู', '🍽️', 'rare'),

-- Epic rewards
('CONCERT_TICKETS', 'คอนเสิร์ต', 'ตั๋วคอนเสิร์ต/อีเวนต์', '🎵', 'epic'),
('SHOPPING_SPREE', 'ช้อปปิ้ง', 'งบช้อปปิ้งพิเศษ', '🛍️', 'epic'),
('SURPRISE_GIFT', 'ของขวัญลึกลับ', 'ของขวัญพิเศษจากใจ', '🎁', 'epic');

-- ========================================
-- Complete
-- ========================================
-- Run this file in HeidiSQL to add dividend/reward system
