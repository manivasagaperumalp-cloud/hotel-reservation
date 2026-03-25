const express = require('express');
const router = express.Router();
const db = require('../config/db');
const jwt = require('jsonwebtoken');

// Admin Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Check for user in DB (or Mock Store via wrapper)
        const [users] = await db.query(
            'SELECT * FROM users WHERE username = ? AND password = ?',
            [username, password]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials. Please check your username and password.' });
        }

        const user = users[0];
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET || 'aura_neon_secret_2026',
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, username: user.username, role: user.role }
        });

    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({ error: 'System Authentication Interface Error. Please ensure the server is fully synchronized.' });
    }
});

// User Signup
router.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Check if user already exists
        const [existing] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Username already taken' });
        }

        // Insert new user with 'user' role
        await db.query(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            [username, password, 'user']
        );

        res.status(201).json({ message: 'User registered successfully! Access granted.' });

    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ error: 'Registration failed. The Aura system is currently in read-only mode.' });
    }
});

module.exports = router;
