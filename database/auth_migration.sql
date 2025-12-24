-- ========================================
-- Authentication System - Database Updates
-- Partner Requests Table
-- ========================================

-- Add partner_requests table for linking workflow
CREATE TABLE IF NOT EXISTS partner_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    requester_id INT NOT NULL,
    target_email VARCHAR(255) NOT NULL,
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_requester FOREIGN KEY (requester_id) 
        REFERENCES users(user_id) 
        ON DELETE CASCADE,
    
    INDEX idx_target_email (target_email),
    INDEX idx_status (status),
    INDEX idx_requester (requester_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add authentication-related fields to users table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255) NULL,
ADD COLUMN IF NOT EXISTS reset_token_expires DATETIME NULL,
ADD COLUMN IF NOT EXISTS last_login TIMESTAMP NULL;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_reset_token ON users(reset_token);

-- ========================================
-- Clean up test data for fresh auth start
-- ========================================

-- Uncomment these lines if you want to reset all data:
-- DELETE FROM activities;
-- DELETE FROM plants;
-- DELETE FROM partner_requests;
-- DELETE FROM users;

-- Note: After running this migration, users will need to register
-- through the new authentication system.
