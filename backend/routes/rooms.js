const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { checkRole } = require('../middleware/auth');

// Local mock rooms
const mockRooms = [
    { id: 1, room_number: '101', type: 'Single', price_per_night: 1200, status: 'Available', features: 'Cozy budget room' },
    { id: 2, room_number: '102', type: 'Double', price_per_night: 2200, status: 'Booked', features: 'Spacious room for two' },
    { id: 3, room_number: '201', type: 'Suite', price_per_night: 5000, status: 'Available', features: 'Premium suite' }
];

const mockMoodMappings = {
    'Relaxing': ['Single', 'Double'],
    'Celebratory': ['Suite'],
    'Romantic': ['Suite', 'Double'],
    'Adventure': ['Single', 'Double']
};

// Get all rooms
router.get('/', async (req, res) => {
    try {
        const [rooms] = await db.query('SELECT * FROM rooms');
        res.json(rooms);
    } catch (err) {
        console.warn("DB down, using mock rooms");
        res.json(mockRooms);
    }
});

// Get available rooms
router.get('/available', async (req, res) => {
    const mood = req.query.mood;
    
    try {
        let query = 'SELECT * FROM rooms WHERE status = "Available"';
        let params = [];
        
        if (mood) {
            // Sort to bring matching rooms to the top
            query = `
                SELECT r.*, 
                (m.id IS NOT NULL) as is_recommended 
                FROM rooms r 
                LEFT JOIN mood_room_mappings m ON r.type = m.room_type AND m.mood = ?
                WHERE r.status = "Available"
                ORDER BY is_recommended DESC, r.price_per_night ASC
            `;
            params.push(mood);
        }

        const [rooms] = await db.query(query, params);
        res.json(rooms);
    } catch (err) {
        let available = mockRooms.filter(r => r.status === 'Available');
        if (mood && mockMoodMappings[mood]) {
            const mappedTypes = mockMoodMappings[mood];
            available = available.map(r => ({
                ...r,
                is_recommended: mappedTypes.includes(r.type) ? 1 : 0
            })).sort((a, b) => b.is_recommended - a.is_recommended);
        }
        res.json(available);
    }
});

// Get room details
router.get('/:id', async (req, res) => {
    try {
        const [rooms] = await db.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
        if (rooms.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        res.json(rooms[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update room status (optional helper endpoint)
router.patch('/:id/status', checkRole('admin'), async (req, res) => {
    try {
        const { status } = req.body;
        if (!['Available', 'Booked'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const [result] = await db.query(
            'UPDATE rooms SET status = ? WHERE id = ?',
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }

        res.json({ message: 'Room status updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
