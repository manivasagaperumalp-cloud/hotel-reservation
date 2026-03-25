const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hotel_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);
const promisePool = pool.promise();

let isDBConnected = false;
const mockStore = {
    users: [
        { id: 1, username: 'admin', password: 'admin', role: 'admin' },
        { id: 2, username: 'user', password: 'user', role: 'user' }
    ]
};

// Connection Test
promisePool.getConnection()
    .then(connection => {
        console.log('✅ Database connected successfully');
        isDBConnected = true;
        connection.release();
    })
    .catch(err => {
        console.warn('⚠️  DATABASE DISCONNECTED. Switching to Aura Mock Mode.');
    });

// Fallback query wrapper
async function query(sql, params) {
    if (isDBConnected) {
        return promisePool.query(sql, params);
    }
    
    // Minimal mock logic for essential auth functionality
    const sqlLower = sql.toLowerCase();
    if (sqlLower.includes('select * from users') || sqlLower.includes('select id from users')) {
        const username = params[0];
        const user = mockStore.users.find(u => u.username === username);
        if (sqlLower.includes('password = ?')) {
             const password = params[1];
             const authUser = mockStore.users.find(u => u.username === username && u.password === password);
             return [authUser ? [authUser] : []];
        }
        return [user ? [user] : []];
    }
    
    if (sqlLower.includes('insert into users')) {
        const [username, password, role] = params;
        const newUser = { id: mockStore.users.length + 1, username, password, role };
        mockStore.users.push(newUser);
        return [{ insertId: newUser.id }];
    }

    throw new Error('Database disconnected and query not supported in mock mode.');
}

module.exports = { query, promisePool, isMock: () => !isDBConnected };
