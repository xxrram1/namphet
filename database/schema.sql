-- ========================================
-- Virtual Pocket Garden Database Schema
-- สวนความรัก - Garden of Love
-- ========================================

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS plants;
DROP TABLE IF EXISTS users;

-- ========================================
-- Table: users
-- เก็บข้อมูลผู้ใช้และคู่รัก
-- ========================================
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    partner_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key to link couples
    CONSTRAINT fk_partner FOREIGN KEY (partner_id) 
        REFERENCES users(user_id) 
        ON DELETE SET NULL
        ON UPDATE CASCADE,
        
    INDEX idx_username (username),
    INDEX idx_partner (partner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: plants (garden_stats)
-- เก็บข้อมูลสวนและต้นไม้ของแต่ละคู่
-- ========================================
CREATE TABLE plants (
    plant_id INT AUTO_INCREMENT PRIMARY KEY,
    user1_id INT NOT NULL,
    user2_id INT NOT NULL,
    
    -- Plant stats
    growth_stage INT DEFAULT 1,              -- ระดับการเติบโต (1-10)
    water_level INT DEFAULT 0,               -- ระดับน้ำ (0-100)
    sunlight_level INT DEFAULT 0,            -- ระดับแสงแดด/ความรัก (0-100)
    energy_points INT DEFAULT 0,             -- คะแนนพลังงาน
    happiness_points INT DEFAULT 0,          -- คะแนนความสุข
    
    -- Growth tracking
    total_water_count INT DEFAULT 0,         -- จำนวนครั้งที่รดน้ำทั้งหมด
    total_fertilizer_count INT DEFAULT 0,    -- จำนวนครั้งที่ใส่ปุ๋ย/ส่งข้อความ
    current_streak INT DEFAULT 0,            -- Streak ปัจจุบัน (วัน)
    longest_streak INT DEFAULT 0,            -- Streak ที่ยาวที่สุด
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_watered_at TIMESTAMP NULL,
    last_interaction_at TIMESTAMP NULL,
    
    -- Foreign keys
    CONSTRAINT fk_plant_user1 FOREIGN KEY (user1_id) 
        REFERENCES users(user_id) 
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_plant_user2 FOREIGN KEY (user2_id) 
        REFERENCES users(user_id) 
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    -- Ensure unique garden per couple
    UNIQUE KEY unique_couple (user1_id, user2_id),
    
    INDEX idx_growth_stage (growth_stage),
    INDEX idx_last_interaction (last_interaction_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: activities (daily_logs)
-- เก็บประวัติการรดน้ำและส่งข้อความ
-- ========================================
CREATE TABLE activities (
    activity_id INT AUTO_INCREMENT PRIMARY KEY,
    plant_id INT NOT NULL,
    user_id INT NOT NULL,
    
    -- Activity details
    activity_type ENUM('water', 'fertilizer', 'message', 'milestone') NOT NULL,
    activity_value INT DEFAULT 1,           -- ค่าของการกระทำ (เช่น +10 พลังงาน)
    message_content TEXT NULL,              -- ข้อความหวานๆ (ถ้ามี)
    
    -- Daily tracking
    activity_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    is_dual_action BOOLEAN DEFAULT FALSE,   -- เช็คว่าทำร่วมกันหรือไม่
    points_earned INT DEFAULT 0,            -- คะแนนที่ได้รับ
    
    -- Foreign keys
    CONSTRAINT fk_activity_plant FOREIGN KEY (plant_id) 
        REFERENCES plants(plant_id) 
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_activity_user FOREIGN KEY (user_id) 
        REFERENCES users(user_id) 
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    INDEX idx_plant_date (plant_id, activity_date),
    INDEX idx_activity_type (activity_type),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Initial Data (Optional)
-- ========================================

-- Example: Insert test users
INSERT INTO users (username, display_name, email, password_hash) VALUES
('user1', 'คุณ A', 'a@example.com', '$2b$10$example_hash_1'),
('user2', 'คุณ B', 'b@example.com', '$2b$10$example_hash_2');

-- Link them as partners
UPDATE users SET partner_id = 2 WHERE user_id = 1;
UPDATE users SET partner_id = 1 WHERE user_id = 2;

-- Create their shared garden
INSERT INTO plants (user1_id, user2_id, growth_stage, water_level, sunlight_level) VALUES
(1, 2, 1, 50, 50);

-- ========================================
-- Useful Queries
-- ========================================

-- Get garden status for a couple
-- SELECT p.*, u1.display_name as partner1, u2.display_name as partner2
-- FROM plants p
-- JOIN users u1 ON p.user1_id = u1.user_id
-- JOIN users u2 ON p.user2_id = u2.user_id
-- WHERE p.user1_id = ? OR p.user2_id = ?;

-- Check if both users watered today
-- SELECT COUNT(DISTINCT user_id) as users_watered
-- FROM activities
-- WHERE plant_id = ?
-- AND activity_type = 'water'
-- AND activity_date = CURDATE();

-- Get recent activities for a garden
-- SELECT a.*, u.display_name
-- FROM activities a
-- JOIN users u ON a.user_id = u.user_id
-- WHERE a.plant_id = ?
-- ORDER BY a.created_at DESC
-- LIMIT 10;
