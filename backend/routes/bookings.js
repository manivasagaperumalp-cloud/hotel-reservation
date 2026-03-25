const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { checkRole } = require('../middleware/auth');

// Local mock bookings
const mockBookings = [
    { id: 1, customer_id: 101, room_id: 2, customer_name: 'John Doe', room_number: '102', check_in_date: '2024-03-01', check_out_date: '2024-03-05', total_amount: 8800, status: 'Active', created_at: new Date() }
];

// Get all bookings
router.get('/', checkRole('admin'), async (req, res) => {
    try {
        const query = `
            SELECT b.*, c.name as customer_name, r.room_number 
            FROM bookings b
            JOIN customers c ON b.customer_id = c.id
            JOIN rooms r ON b.room_id = r.id
            ORDER BY b.created_at DESC
        `;
        const [bookings] = await db.query(query);
        res.json(bookings);
    } catch (err) {
        console.warn("DB down, using mock bookings");
        res.json(mockBookings);
    }
});

// Get single booking
router.get('/:id', async (req, res) => {
    try {
        const query = `
            SELECT b.*, c.name, c.email, c.phone, c.address, r.room_number, r.type as room_type, r.price_per_night
            FROM bookings b
            JOIN customers c ON b.customer_id = c.id
            JOIN rooms r ON b.room_id = r.id
            WHERE b.id = ?
        `;
        const [bookings] = await db.query(query, [req.params.id]);
        if (bookings.length === 0) return res.status(404).json({ error: 'Booking not found' });
        res.json(bookings[0]);
    } catch (err) {
        const mock = mockBookings.find(b => b.id == req.params.id);
        if (mock) return res.json({ ...mock, name: mock.customer_name, room_type: 'Double', price_per_night: 2200, total_days: 4 });
        res.status(500).json({ error: 'Server error' });
    }
});

// Book a room (Check-in)
router.post('/', async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { customer_id, room_id, check_in_date, check_out_date, total_days, total_amount } = req.body;

        // 1. Verify Room availability
        const [rooms] = await connection.query('SELECT status FROM rooms WHERE id = ?', [room_id]);
        if (rooms.length === 0 || rooms[0].status !== 'Available') {
            await connection.rollback();
            return res.status(400).json({ error: 'Room is not available' });
        }

        // 2. Create Booking
        const [bookingResult] = await connection.query(
            'INSERT INTO bookings (customer_id, room_id, check_in_date, check_out_date, total_days, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
            [customer_id, room_id, check_in_date, check_out_date, total_days, total_amount]
        );

        // 3. Update Room Status
        await connection.query('UPDATE rooms SET status = "Booked" WHERE id = ?', [room_id]);

        await connection.commit();
        res.status(201).json({
            message: 'Room booked successfully',
            booking_id: bookingResult.insertId
        });

    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: 'Server error during booking' });
    } finally {
        connection.release();
    }
});

// Checkout and Generate Bill
router.post('/:id/checkout', checkRole('admin'), async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const bookingId = req.params.id;
        const { payment_method } = req.body;

        // 1. Get booking details to find room
        const [bookings] = await connection.query('SELECT room_id, total_amount, status FROM bookings WHERE id = ?', [bookingId]);
        
        if (bookings.length === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        if (bookings[0].status === 'Completed') {
            await connection.rollback();
            return res.status(400).json({ error: 'Booking is already completed' });
        }

        const roomId = bookings[0].room_id;
        const amount = bookings[0].total_amount;

        // 2. Record Payment
        await connection.query(
            'INSERT INTO payments (booking_id, amount, payment_method) VALUES (?, ?, ?)',
            [bookingId, amount, payment_method || 'Cash']
        );

        // 3. Update Booking Status
        await connection.query('UPDATE bookings SET status = "Completed" WHERE id = ?', [bookingId]);

        // 4. Free up Room
        await connection.query('UPDATE rooms SET status = "Available" WHERE id = ?', [roomId]);

        await connection.commit();
        res.json({ message: 'Checkout completed and bill generated' });

    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: 'Server error during checkout' });
    } finally {
        connection.release();
    }
});

module.exports = router;
