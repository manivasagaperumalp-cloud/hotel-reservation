-- Database creation
CREATE DATABASE IF NOT EXISTS hotel_db;
USE hotel_db;

-- Users Table (Admin)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Default Users
INSERT INTO users (username, password, role) VALUES 
('admin', 'admin', 'admin'),
('havoc', 'havoc', 'admin'),
('user', 'user123', 'user')
ON DUPLICATE KEY UPDATE username=VALUES(username);

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    mood_preference VARCHAR(50) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms Table
CREATE TABLE IF NOT EXISTS rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(10) NOT NULL UNIQUE,
    type ENUM('Single', 'Double', 'Suite') NOT NULL,
    price_per_night DECIMAL(10, 2) NOT NULL,
    status ENUM('Available', 'Booked') DEFAULT 'Available',
    features TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Sample Rooms
INSERT IGNORE INTO rooms (room_number, type, price_per_night, features) VALUES 
('101', 'Single', 1000.00, 'Cozy budget room'),
('102', 'Double', 1500.00, 'Spacious room for two'),
('103', 'Suite', 3000.00, 'Luxury suite with living area'),
('201', 'Single', 1000.00, 'Quiet single room'),
('202', 'Double', 1500.00, 'Double room with balcony'),
('203', 'Suite', 3000.00, 'Premium suite with skyline view');

-- Mood to Room Mapping Table
CREATE TABLE IF NOT EXISTS mood_room_mappings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mood VARCHAR(50) NOT NULL,
    room_type ENUM('Single', 'Double', 'Suite') NOT NULL
);

-- Insert Mood Mappings
INSERT IGNORE INTO mood_room_mappings (mood, room_type) VALUES
('Relaxing', 'Single'),
('Relaxing', 'Double'),
('Celebratory', 'Suite'),
('Romantic', 'Suite'),
('Romantic', 'Double'),
('Adventure', 'Single'),
('Adventure', 'Double');

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    total_days INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('Active', 'Completed', 'Cancelled') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('Cash', 'Card', 'UPI') NOT NULL,
    payment_status ENUM('Pending', 'Completed') DEFAULT 'Completed',
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);
