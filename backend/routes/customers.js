const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Local memory storage for demo if DB is down
let mockCustomers = [
    { id: 101, name: 'Havoc Mani', email: 'v.mani@elite.com', phone: '9876543210', address: 'Penthouse 1, Aura Tower', created_at: new Date() },
    { id: 102, name: 'Vijay Kumar', email: 'vijay.k@techcorp.com', phone: '9988776655', address: 'Tech Park, Bangalore', created_at: new Date() },
    { id: 103, name: 'Rajesh Sharma', email: 'sharma.r@bizmail.in', phone: '9123456789', address: 'Malabar Hill, Mumbai', created_at: new Date() },
    { id: 104, name: 'Anjali Gupta', email: 'anjali@fashion.co', phone: '9898989898', address: 'South Ex, Delhi', created_at: new Date() },
    { id: 105, name: 'Suresh Raina', email: 'suresh@cricket.in', phone: '9000000001', address: 'Raina Mansion, Chennai', created_at: new Date() }
];

// Get all customers
router.get('/', async (req, res) => {
    try {
        const [customers] = await db.query('SELECT * FROM customers ORDER BY created_at DESC');
        res.json(customers);
    } catch (err) {
        console.warn("DB down, using mock customers");
        res.json(mockCustomers);
    }
});

// Get single customer
router.get('/:id', async (req, res) => {
    try {
        const [customer] = await db.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
        if (customer.length === 0) return res.status(404).json({ error: 'Customer not found' });
        res.json(customer[0]);
    } catch (err) {
        const mock = mockCustomers.find(c => c.id == req.params.id);
        if (mock) return res.json(mock);
        res.status(500).json({ error: 'Server error' });
    }
});

// Add a new customer
router.post('/', async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;
        if (!name || !phone) {
            return res.status(400).json({ error: 'Name and phone are required' });
        }

        const [result] = await db.query(
            'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
            [name, email, phone, address]
        );

        res.status(201).json({
            message: 'Customer added successfully',
            id: result.insertId
        });
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        res.status(500).json({ error: 'Server error' });
    }
});

// Update a customer
router.put('/:id', async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;
        
        const [result] = await db.query(
            'UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
            [name, email, phone, address, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.json({ message: 'Customer updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete a customer
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.json({ message: 'Customer deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
