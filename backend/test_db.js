const mysql = require('mysql2');
require('dotenv').config({ path: 'z:/HOTAL MINI/backend/.env' });

async function test() {
    const config = {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'hotel_db'
    };
    
    console.log('Testing with config:', JSON.stringify(config));
    
    try {
        const pool = mysql.createPool(config);
        const promisePool = pool.promise();
        const [rows] = await promisePool.query('SHOW DATABASES');
        console.log('Connected! Databases:', rows.map(r => r.Database).join(', '));
        await pool.end();
    } catch (err) {
        console.error('Error:', err.message);
        if (err.code === 'ER_BAD_DB_ERROR') {
            console.log('Database does not exist.');
        } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('Access denied. Check credentials.');
        } else if (err.code === 'ECONNREFUSED') {
            console.log('Connection refused. Is MySQL running?');
        }
    }
}

test();
