const { Pool } = require('pg');

// This will be replaced with AWS RDS endpoint later
const pool = new Pool({
    user: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: 'fooddb',
    password: process.env.DB_PASSWORD || 'admin123',
    port: 5432,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

module.exports = pool;