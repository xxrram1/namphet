-- ========================================
-- Love Stock Market - Database Migration
-- Add tables for stock trading system
-- ========================================

-- Table: love_stocks
-- Stores types of loving activities as "stocks"
CREATE TABLE IF NOT EXISTS love_stocks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  ticker VARCHAR(10) UNIQUE NOT NULL,
  title VARCHAR(100) NOT NULL,
  base_value INT DEFAULT 10,
  icon VARCHAR(10),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: transactions
-- Logs all stock trades (activities done)
CREATE TABLE IF NOT EXISTS transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  plant_id INT NOT NULL,
  stock_id INT NOT NULL,
  points INT NOT NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (plant_id) REFERENCES plants(plant_id) ON DELETE CASCADE,
  FOREIGN KEY (stock_id) REFERENCES love_stocks(id) ON DELETE CASCADE,
  INDEX idx_plant_date (plant_id, created_at),
  INDEX idx_user (user_id),
  INDEX idx_stock (stock_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: daily_index
-- Stores daily aggregated points for chart display
CREATE TABLE IF NOT EXISTS daily_index (
  date DATE NOT NULL,
  plant_id INT NOT NULL,
  total_points INT DEFAULT 0,
  activity_count INT DEFAULT 0,
  PRIMARY KEY (date, plant_id),
  FOREIGN KEY (plant_id) REFERENCES plants(plant_id) ON DELETE CASCADE,
  INDEX idx_plant (plant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Sample Stock Data
-- ========================================

INSERT INTO love_stocks (ticker, title, base_value, icon) VALUES
('HUG', 'กอด', 10, '🤗'),
('KISS', 'จูบ', 15, '💋'),
('DATE', 'เดท', 50, '🍽️'),
('COOK', 'ทำอาหาร', 30, '🍳'),
('WASH', 'ล้างจาน', 20, '🧽'),
('MSG', 'ข้อความหวาน', 5, '💌'),
('CALL', 'โทรคุย', 10, '📞'),
('GIFT', 'ของขวัญ', 100, '🎁'),
('MOVIE', 'ดูหนัง', 35, '🎬'),
('WALK', 'เดินเล่น', 15, '🚶'),
('MASSAGE', 'นวด', 25, '💆'),
('PHOTO', 'ถ่ายรูป', 20, '📸');

-- ========================================
-- Complete
-- ========================================
-- Run this file in HeidiSQL to add stock market tables
-- All existing tables remain untouched
