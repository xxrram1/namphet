// ========================================
// Configuration
// JWT secrets and app settings
// ========================================

module.exports = {
    // JWT Configuration
    JWT_SECRET: process.env.JWT_SECRET || 'virtual-pocket-garden-secret-change-in-production',
    JWT_EXPIRES_IN: '7d',
    JWT_REFRESH_EXPIRES_IN: '30d',

    // Security
    BCRYPT_ROUNDS: 10,

    // Database
    DB_CONFIG: {
        host: process.env.DB_HOST || '127.0.0.1',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '@',
        database: process.env.DB_NAME || 'websitee',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    },

    // Server
    PORT: process.env.PORT || 3000,

    // CORS
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173'
};
