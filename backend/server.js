const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const roomRoutes = require('./routes/rooms');
const bookingRoutes = require('./routes/bookings');
const dashboardRoutes = require('./routes/dashboard');

const { authenticateToken, checkRole } = require('./middleware/auth');

app.use('/api/auth', authRoutes);
app.use('/api/customers', authenticateToken, checkRole('admin'), customerRoutes);
app.use('/api/rooms', authenticateToken, roomRoutes);
app.use('/api/bookings', authenticateToken, bookingRoutes);
app.use('/api/dashboard', authenticateToken, dashboardRoutes);

// Serve Static Frontend files (optional, but good for single port access)
app.use(express.static(path.join(__dirname, '../frontend')));

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!', details: err.message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
